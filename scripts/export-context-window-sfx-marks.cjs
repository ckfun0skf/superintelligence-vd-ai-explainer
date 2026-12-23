// Export the sound-effect moments of Deep Dive 05 (paper, bells, thuds) from the page.
// Needs the dev server (npx vite) and Playwright:
//   node scripts/export-context-window-sfx-marks.cjs [http://127.0.0.1:5173]
// Writes series/context-window/src/sfx-marks.json, read by scripts/build-context-window-music.py.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const base = process.argv[2] || 'http://127.0.0.1:5173';
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto(`${base}/series/context-window/`);
  await p.waitForFunction(() => window.filmReady === true, null, { timeout: 90000 });
  const marks = await p.evaluate(() => window.sfxMarks());
  await b.close();
  const out = path.join(__dirname, '../series/context-window/src/sfx-marks.json');
  fs.writeFileSync(out, JSON.stringify(marks.sort((x, y) => x[1] - y[1])) + '\n');
  console.log(`wrote ${marks.length} marks to ${path.relative(process.cwd(), out)}`);
})();
