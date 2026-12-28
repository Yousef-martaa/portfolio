// Optional side-by-side captures of the approved standalone V3 HTML and the local page.
// REFERENCE_HTML must point to a trusted local copy of the user's design.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBrowserPage, origin, output, viewports } from './cdp.mjs';

const sources = [['implementation', origin + '/']];
if (process.env.REFERENCE_HTML) {
  const reference = path.resolve(process.env.REFERENCE_HTML);
  await fs.access(reference);
  sources.unshift(['reference', pathToFileURL(reference).href]);
}

const page = await openBrowserPage();
try {
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const [width, height] of viewports) {
    await page.size(width, height);
    for (const [source, url] of sources) {
      await page.navigate(url + '?size=' + width);
      await page.waitFor('!!document.querySelector("#visual .scene.now")');
      await page.screenshot(path.join(output, `${width}-${source}-opening.png`), false);
      await page.evaluate('document.querySelector("#catalogue").scrollIntoView({ behavior: "instant" })');
      await page.screenshot(path.join(output, `${width}-${source}-index.png`), false);
    }
  }
  console.log('Captured', sources.map(([label]) => label).join(' and '), 'in', output);
} finally { await page.close(); }
