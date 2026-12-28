import assert from 'node:assert/strict';
import { openBrowserPage, origin, pause, viewports } from './cdp.mjs';

const page = await openBrowserPage();
const { send, evaluate, waitFor, press } = page;
const active = () => evaluate('Number(document.querySelector("#current").textContent)');
const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, ...extra });
const touch = enabled => send('Emulation.setTouchEmulationEnabled', { enabled });
const reduce = enabled => send('Emulation.setEmulatedMedia', {
  features: enabled ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : []
});

async function artworkPoint() {
  await evaluate('window.scrollTo({ top: 0, behavior: "instant" })');
  await pause(80);
  return evaluate(`(() => {
    const r = document.querySelector('#visual').getBoundingClientRect();
    return { x: Math.round(r.left + r.width * .72), y: Math.round(r.top + r.height * .6) };
  })()`);
}

async function swipe(dx, dy) {
  const { x, y } = await artworkPoint();
  const finger = (type, progress) => send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + dx * progress, y: y + dy * progress, id: 1 }]
  });
  await finger('touchStart', 0);
  for (let n = 1; n <= 6; n++) {
    await finger('touchMove', n / 6);
    await pause(40);
  }
  await finger('touchEnd');
  await pause(450);
}

async function mouseDrag() {
  const { x, y } = await artworkPoint();
  await mouse('mouseMoved', x, y);
  await waitFor('!!document.querySelector(".dragHint.flash")');
  for (const distance of [0, 5, 30, 115]) {
    const button = { button: 'left', clickCount: 1 };
    await mouse('mousePressed', x, y, button);
    await mouse('mouseMoved', x - distance, y, { button: 'left', buttons: 1 });
    if (distance === 115) {
      assert(await evaluate('document.querySelector("#visual .now").getBoundingClientRect().left < document.querySelector("#visual").getBoundingClientRect().left'));
    }
    await mouse('mouseReleased', x - distance, y, button);
    assert.equal(await active(), distance === 115 ? 2 : 1);
    await pause(400);
  }
  await mouse('mouseMoved', x + 1, y);
  assert.equal(await evaluate('!!document.querySelector(".dragHint.flash")'), false);
}

async function wheel() {
  for (const chapter of [1, 3, 6]) {
    await evaluate(`for (let i = Number(document.querySelector('#current').textContent); i < ${chapter}; i++) document.querySelector('#next').click()`);
    assert.equal(await active(), chapter);
    const { x, y } = await artworkPoint();
    await mouse('mouseWheel', x, y, { deltaX: 0, deltaY: 165 });
    await waitFor('scrollY > 0');
    await mouse('mouseWheel', x, y, { deltaX: 0, deltaY: -300 });
    await waitFor('scrollY === 0');
    await mouse('mouseWheel', x, y, { deltaX: 120, deltaY: 0 });
    await pause(120);
    assert.equal(await active(), chapter, 'Wheel input must not switch projects');
  }
}

try {
  await send('Page.bringToFront');
  for (const [width, height] of viewports) {
    await page.size(width, height);
    await page.navigate(origin + '/?interaction=' + width);
    await waitFor('!!document.querySelector("#visual .scene.now")');
    if (width === 1440) {
      await mouseDrag();
      await evaluate('document.querySelector("#prev").click()');
    }
    await evaluate('document.querySelector(".brand").focus()');
    await press('ArrowRight');
    assert.equal(await active(), 1, 'Outside the reel, arrow keys belong to the browser');
    await evaluate('document.querySelector("#next").focus({preventScroll: true})');
    await press('ArrowRight');
    assert.equal(await active(), 2);
    await press('ArrowLeft');
    assert.equal(await active(), 1);
    await wheel();
    await touch(true);
    await swipe(110, 0);
    assert.equal(await active(), 5);
    for (const dx of [0, -55]) {
      await swipe(dx, -128);
      assert(await evaluate('scrollY > 0'), 'A vertical or diagonal swipe scrolls the page');
      assert.equal(await active(), 5);
    }
    await touch(false);
    await reduce(true);
    await evaluate('document.querySelector("#next").click(); document.querySelector("#replay").click()');
    assert.equal(await active(), 6);
    assert.equal(await evaluate('document.querySelector("#visual .now").getAnimations({subtree:true}).length'), 0);
    await evaluate('document.querySelector("#copy .primary").focus(); document.querySelector("#copy .primary").click()');
    await waitFor('document.querySelector("#dialog").open && document.activeElement.id === "close"');
    await press('Escape');
    await waitFor('!document.querySelector("#dialog").open && document.activeElement.matches("#copy .primary")');
    await reduce(false);
    console.log(width, 'Keyboard, wheel, touch, reduced motion and focus passed');
  }
  assert.deepEqual(page.errors, []);
} finally { await page.close(); }
