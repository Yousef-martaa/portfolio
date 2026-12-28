// Capture each scene and its panel, checking the production DOM at every size.
import assert from 'node:assert/strict';
import path from 'node:path';
import { openBrowserPage, origin, output, pause, viewports } from './cdp.mjs';

const page = await openBrowserPage();
const { evaluate, waitFor, press } = page;
const capture = name => page.screenshot(path.join(output, name + '.png'), false);
const active = () => evaluate('Number(document.querySelector("#current").textContent)');
const settled = selector => waitFor(`document.querySelector(${JSON.stringify(selector)}).getAnimations({ subtree: true })
  .every(a => a.playState !== "running" || a.effect.getTiming().iterations === Infinity)`);

async function panel(selector, title, captureName) {
  const button = `document.querySelector(${JSON.stringify(selector)})`;
  await evaluate(`${button}.focus({ preventScroll: true }); ${button}.click()`);
  await waitFor('document.querySelector("#dialog").open && document.activeElement.id === "close"');
  await settled('#dialog');
  assert.equal(await evaluate('document.querySelector("#modalHeading").textContent.trim()'), title);
  assert.equal(await evaluate('getComputedStyle(document.documentElement).overflowY'), 'hidden');
  assert(await evaluate(`(() => {
    const panel = document.querySelector('#dialog .panel');
    return panel.scrollWidth <= panel.clientWidth && panel.getBoundingClientRect().right <= innerWidth + 1;
  })()`), 'No sideways scrolling in the detail panel');
  await evaluate('document.querySelector(".brand").focus()');
  assert(await evaluate('document.activeElement.closest("#dialog") !== null'), 'Background remains inert');
  await capture(captureName);
  await evaluate('document.querySelector("#dialog .panel").scrollTop = 5000');
  assert(await evaluate('document.querySelector("#close").getBoundingClientRect().top >= 0'), 'Close remains reachable');
  await press('Escape');
  await waitFor(`!document.querySelector('#dialog').open && document.activeElement === ${button}`);
  assert.notEqual(await evaluate('getComputedStyle(document.documentElement).overflowY'), 'hidden');
}

async function checkScenes(width) {
  const colours = new Set(), labels = new Set();
  const nextY = await evaluate('document.querySelector("#next").offsetTop');
  for (let i = 0; i < 6; i++) {
    if (i) {
      const selector = width > 760 ? `.chapters [data-go="${i}"]` : '#next';
      await evaluate(`document.querySelector('${selector}').click()`);
      await settled('#work');
    }
    const scene = await evaluate(`(() => {
      const copy = document.querySelector('#copy').getBoundingClientRect();
      const visual = document.querySelector('#visual').getBoundingClientRect();
      return {
        label: document.querySelector('.pick[data-pick="${i}"] strong').textContent.trim(),
        title: document.querySelector('#copy .headline').getAttribute('aria-label'),
        selected: document.querySelector('.chapters [aria-current=true]').dataset.go,
        artwork: document.querySelectorAll('#visual .scene.now svg').length,
        colour: getComputedStyle(document.querySelector('#show')).backgroundColor,
        visible: document.querySelectorAll('#visual .scene:not([aria-hidden=true])').length,
        overflow: document.documentElement.scrollWidth > innerWidth,
        noOverlap: innerWidth > 760 ? copy.right <= visual.left + 1 : visual.bottom <= copy.top + 1,
        fits: [...document.querySelectorAll('.headline .mask')].every(mask => mask.scrollWidth <= mask.clientWidth + 1),
        nextY: document.querySelector('#next').offsetTop
      };
    })()`);
    const context = `${width}px / ${scene.label}`;
    assert.equal(await active(), i + 1, context);
    assert.equal(scene.title, scene.label, context);
    assert.equal(Number(scene.selected), i, context);
    assert.equal(scene.visible, 1, context);
    assert.ok(scene.artwork > 0 && scene.label && scene.noOverlap && !scene.overflow && scene.fits, JSON.stringify(scene));
    assert(Math.abs(scene.nextY - nextY) <= 1, 'Arrows moved: ' + context);
    colours.add(scene.colour);
    labels.add(scene.label);
    await capture(`${width}-scene-${i}`);
    await panel('#copy .primary', scene.label, `${width}-details-${i}`);
  }
  assert.equal(colours.size, 6);
  assert.equal(labels.size, 6);
}

try {
  await page.send('Page.bringToFront');
  for (const [width, height] of viewports) {
    await page.size(width, height);
    await page.navigate(origin + '/?scenes=' + width);
    await waitFor('!!document.querySelector("#visual .scene.now")');
    await evaluate('document.querySelector("#replay").click()');
    assert(await evaluate('document.querySelector("#visual .now").getAnimations({subtree:true}).length > 0'));
    await capture(width + '-opening');
    await pause(650);
    await capture(width + '-route');
    await settled('#work');
    assert.equal(await active(), 1);
    assert.equal(await evaluate('document.querySelectorAll("#catalogue .pick").length'), 6);
    await checkScenes(width);

    await evaluate('document.querySelector(".indexBtn").click()');
    await waitFor(`Math.abs(document.querySelector("#catalogue").getBoundingClientRect().top -
      (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)) < 2`);
    await evaluate(`document.querySelector('[data-pick="1"]').click()`);
    await settled('#catalogue');
    assert.equal(await evaluate('document.querySelectorAll(".fold.open .ixcase").length'), 1);
    const label = await evaluate(`document.querySelector('[data-pick="1"] strong').textContent.trim()`);
    await panel('.fold.open [data-case]', label, width + '-index-details');
    await evaluate('document.querySelector(".fold.open [data-scene]").click()');
    await waitFor('scrollY === 0');
    assert.equal(await active(), 2);
    console.log(width, 'Replayed opening, six scenes and panels, index, focus and layout passed');
  }
  assert.deepEqual(page.errors, []);
  console.log('Captures:', output);
} finally { await page.close(); }
