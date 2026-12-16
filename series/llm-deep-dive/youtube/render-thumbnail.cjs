// Renders thumbnail.html to thumbnail.png (1280×720) with Playwright: node render-thumbnail.cjs
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(__dirname, 'thumbnail.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await (await p.$('#thumb')).screenshot({ path: path.join(__dirname, 'thumbnail.png') });
  await b.close();
})();
