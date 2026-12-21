// Export the sound-effect moments of the vertical short (landings, clicks, wins, crashes…) from the page.
// Needs the dev server (npx vite) and Playwright:
//   node scripts/export-llm-short-sfx-marks.cjs [http://127.0.0.1:5173]
// Writes series/llm-short/src/sfx-marks.json, read by scripts/build-llm-short-music.py.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const base = process.argv[2] || 'http://127.0.0.1:5173';
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto(`${base}/series/llm-short/`);
  await p.waitForFunction(() => window.filmReady === true, null, { timeout: 60000 });
  const marks = await p.evaluate(() => window.sfxMarks());
  await b.close();
  const out = path.join(__dirname, '../series/llm-short/src/sfx-marks.json');
  fs.writeFileSync(out, JSON.stringify(marks) + '\n');
  console.log(`wrote ${marks.length} marks to ${path.relative(process.cwd(), out)}`);
})();
