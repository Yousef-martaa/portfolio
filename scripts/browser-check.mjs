// Start local preview and an isolated Chrome on port 9223. All fetch calls in this
// tab use fixtures, including contact success. No GitHub writes or email delivery.
import assert from 'node:assert/strict';
import path from 'node:path';
import { openBrowserPage, origin, output, viewports } from './cdp.mjs';

function fixtures() {
  const repo = (id, name, extra = {}) => ({
    id, name, full_name: 'Yousef-martaa/' + name, private: false, fork: false,
    owner: { type: 'User' }, updated_at: '2026-10-01', ...extra
  });
  const rows = [
    repo(1, 'brand-new-unlisted-tool', { updated_at: '2026-11-02' }),
    repo(2, 'literal-text', { description: '<img src=x onerror=window.INJECTED=true>', updated_at: '2026-11-01' }),
    repo(3, 'long-name-'.repeat(10)),
    ...Array.from({ length: 11 }, (_, i) => repo(10 + i, 'fixture-' + i)),
    repo(99, 'portfolio'), repo(100, 'fork', { fork: true }), repo(101, 'private', { private: true })
  ];
  window.scenario = new URLSearchParams(location.search).get('state');
  window.contactCalls = 0;
  window.fetch = async (target, options) => {
    const url = new URL(target, location.href);
    if (url.pathname === '/api/contact' && options.method === 'POST') {
      window.contactCalls++;
      await new Promise(resolve => setTimeout(resolve, 120));
      if (window.scenario === 'timeout') throw new DOMException('Mock timeout', 'AbortError');
      return Response.json({ message: 'Mock delivery' }, { status: window.scenario === 'success' ? 200 : 503 });
    }
    if (url.hostname !== 'api.github.com') throw new Error('Unexpected request in test');
    if (window.scenario === 'outage' || url.pathname === '/orgs/broken/repos') {
      return Response.json({}, { status: 503 });
    }
    if (url.pathname.endsWith('/orgs')) {
      return Response.json(window.scenario === 'partial' ? [{ login: 'broken' }] : []);
    }
    return Response.json(window.scenario === 'empty' ? [] : window.scenario === 'partial' ? rows.slice(0, 7) : rows);
  };
}

const page = await openBrowserPage();
const { evaluate, waitFor, press } = page;
const count = 'document.querySelectorAll("#projectsGrid .catalogue-project").length';
const ready = 'document.querySelector("#projectsGrid[aria-busy=false]") && document.querySelector("#projectCount").textContent === "14 public repositories"';

async function catalogue() {
  await waitFor(ready);
  assert.equal(await evaluate(count), 12);
  assert.equal(await evaluate('document.querySelector("#projectsGrid h2").textContent.trim()'), 'brand-new-unlisted-tool');
  assert.equal(await evaluate('document.querySelector("#projectsGrid .project-actions a").href'),
    'https://github.com/Yousef-martaa/brand-new-unlisted-tool');
  assert(await evaluate(`!!document.querySelector('#projectsGrid article:first-child .catalogue-toggle[aria-expanded=true]')`));
  assert.equal(await evaluate('document.querySelectorAll("#projectsGrid article:first-child .project-actions a").length'), 1);
  assert.equal(await evaluate('!!document.querySelector("#projectsGrid article:first-child :is(img, .catalogue-language)")'), false);
  assert.equal(await evaluate(`!!document.querySelector('a[href="https://github.com/Yousef-martaa/portfolio"]')`), false);
  await evaluate('document.querySelector("#showMore").click()');
  assert.equal(await evaluate(count), 14);
  assert(await evaluate('document.querySelector("#showMore").hidden'));
  assert(await evaluate('document.querySelectorAll("#projectsGrid article")[12].contains(document.activeElement)'));
  await evaluate(`document.querySelectorAll('#projectsGrid .catalogue-toggle')[1].click()`);
  await waitFor(`document.querySelectorAll('#projectsGrid .catalogue-toggle')[1].getAttribute('aria-expanded') === 'true'`);
  await evaluate(`const trigger = document.querySelectorAll('#projectsGrid .explore-project')[1]; trigger.focus(); trigger.click()`);
  await waitFor('document.querySelector("#dialog").open');
  assert.equal(await evaluate('document.querySelector("#modalHeading").textContent'), 'literal-text');
  assert(await evaluate(`document.querySelector('#dialog').textContent.includes('<img src=x onerror=window.INJECTED=true>')`));
  assert.equal(await evaluate('!!window.INJECTED || !!document.querySelector("#dialog img[src=x], #projectsGrid img[src=x]")'), false);
  await press('Escape');
  await waitFor('!document.querySelector("#dialog").open && document.activeElement === trigger');
}

async function recovery() {
  for (const [mode, amount, message] of [
    ['partial', 7, 'Some sources did not respond'], ['empty', 0, 'No public projects'], ['outage', 0, 'GitHub is unavailable']
  ]) {
    await page.navigate(origin + '/projects.html?state=' + mode);
    await waitFor(`document.querySelector('#projectsStatus').textContent.includes(${JSON.stringify(message)})`);
    assert.equal(await evaluate(count), amount);
    assert.equal(await evaluate('document.querySelector("#projectsRetry").hidden'), mode === 'empty');
    assert(await evaluate('document.querySelectorAll("#caseStudies article").length > 0'));
    if (mode === 'empty') continue;
    await evaluate('window.scenario = null; document.querySelector("#projectsRetry").click()');
    await waitFor(ready);
    assert.equal(await evaluate(count), 12);
    assert.equal(await evaluate('document.activeElement.id'), 'projectsStatus');
    assert(await evaluate('document.querySelector("#projectsRetry").hidden'));
  }
}

async function contact() {
  await page.navigate(origin + '/contact.html');
  await evaluate(`const testForm = document.querySelector('#contactForm'); testForm.requestSubmit()`);
  assert.equal(await evaluate('window.contactCalls'), 0);
  assert(await evaluate('document.activeElement === testForm.elements.name'));
  assert.equal(await evaluate('testForm.querySelectorAll("[aria-invalid=true]").length'), 3);
  await evaluate(`testForm.elements.name.value = 'Preview Visitor';
    testForm.elements.email.value = 'visitor@example.org';
    testForm.elements.message.value = 'Draft to preserve';
    testForm.requestSubmit(); testForm.requestSubmit()`);
  await waitFor('!testForm.querySelector("button").disabled && document.querySelector("#formMessage").classList.contains("error")');
  assert.equal(await evaluate('window.contactCalls'), 1);
  assert.equal(await evaluate('testForm.elements.message.value'), 'Draft to preserve');
  await evaluate('window.scenario = "timeout"; testForm.requestSubmit()');
  await waitFor('!testForm.querySelector("button").disabled && /timed out|unconfirmed/i.test(document.querySelector("#formMessage").textContent)');
  assert.equal(await evaluate('testForm.elements.message.value'), 'Draft to preserve');
  await evaluate('window.scenario = "success"; testForm.requestSubmit()');
  await waitFor('testForm.hidden && document.activeElement.id === "formMessage"');
  assert.equal(await evaluate('window.contactCalls'), 3);
  assert.equal(await evaluate('testForm.elements.name.value'), '');
}

try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: '(' + fixtures.toString() + ')()' });
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const [width, height] of [...viewports, [768, 1024], [1024, 768], [1366, 768]]) {
    await page.size(width, height);
    for (const route of ['/', '/projects.html', '/skills.html', '/contact.html']) {
      await page.navigate(origin + route);
      if (route === '/') await waitFor('!!document.querySelector("#visual .scene.now")');
      if (route === '/projects.html') await waitFor(ready);
      assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'), `${route} overflow at ${width}px`);
      assert(await evaluate('!!document.querySelector(".mast [aria-current=page]")'), route);
      await page.screenshot(path.join(output, width + '-' + (route.slice(1, -5) || 'home') + '.png'));
      if (width <= 900 && route === '/') {
        await evaluate('document.querySelector(".menu").focus(); document.querySelector(".menu").click()');
        await waitFor('document.querySelector("#menuDialog").open');
        assert(await evaluate(`!!document.querySelector('#menuDialog a[href="projects.html"]')`));
        await press('Escape');
        await waitFor('!document.querySelector("#menuDialog").open && document.activeElement.matches(".menu")');
      }
      if (route === '/projects.html' && [1440, 390, 320].includes(width)) await catalogue();
    }
    console.log(`Four local routes passed at ${width} × ${height}`);
  }
  await page.size(390, 844);
  await recovery();
  await contact();
  assert.deepEqual(page.errors, []);
  console.log('Catalogue, retries, menu and mock contact passed. Captures:', output);
} finally { await page.close(); }
