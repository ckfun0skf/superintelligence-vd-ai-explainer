// Export the sound-effect moments of Deep Dive 04 (wheel landings, clicks, snips) from the page.
// Needs the dev server (npx vite) and Playwright:
//   node scripts/export-temperature-sfx-marks.cjs [http://127.0.0.1:5173]
// Writes series/temperature-and-sampling/src/sfx-marks.json, read by scripts/build-temperature-music.py.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const base = process.argv[2] || 'http://127.0.0.1:5173';
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto(`${base}/series/temperature-and-sampling/`);
  await p.waitForFunction(() => typeof window.sfxMarks === 'function');
  const marks = await p.evaluate(() => window.sfxMarks());
  await b.close();
  const out = path.join(__dirname, '../series/temperature-and-sampling/src/sfx-marks.json');
  fs.writeFileSync(out, JSON.stringify(marks.sort((x, y) => x[1] - y[1])) + '\n');
  console.log(`wrote ${marks.length} marks to ${path.relative(process.cwd(), out)}`);
})();
