#!/usr/bin/env node
// Offline 1080×1920 render of the vertical short "Build an AI that plays Snake" (series/nn-short-snake) without keeping a
// browser tab open. It drives the page's own in-browser exporter in headless Chromium, splits the
// film into segments rendered in parallel, joins them with ffmpeg and muxes the final audio mix.
//
//   npx vite --host 127.0.0.1 --port 5173          # in another shell
//   node scripts/render-nn-short-mp4.cjs [--url http://127.0.0.1:5173] [--jobs 3] [--segments 9]
//        [--out out/nn-short-snake-1080x1920.mp4] [--crf 18]
//
// Needs: Playwright with Chromium (require('playwright')), ffmpeg with libx264 + aac.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const crypto = require('crypto');
const { chromium } = require('playwright');
// headless Chromium renders WebGL with SwiftShader here (no GPU)

const ROOT = path.resolve(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'http://127.0.0.1:5173');
const JOBS = Number(arg('jobs', 3));
const SEGMENTS = Number(arg('segments', 9));
const CRF = arg('crf', '18');
const OUT = path.resolve(ROOT, arg('out', 'out/nn-short-snake-1080x1920.mp4'));
const WORK = path.join(path.dirname(OUT), 'segments');
const FPS = 30;
const timing = fs.readFileSync(path.join(ROOT, 'series/nn-short-snake/src/timing-data.js'), 'utf8');
const DURATION = Number(timing.match(/FILM_DURATION = ([\d.]+)/)[1]);
const AUDIO = path.join(ROOT, 'public/series/nn-short-snake/audio/film-mix.mp3');
const TOTAL = Number(arg('frames', 0)) || Math.ceil(DURATION * FPS); // --frames N: render only the first N (testing)

// Segments are reused only when the film source, the audio mix and the segment range are unchanged:
// the file name carries a short hash of all of them, so a retimed or edited film never picks up stale parts.
const SRC = path.join(ROOT, 'series/nn-short-snake/src');
const stamp = crypto.createHash('sha1');
for (const f of fs.readdirSync(SRC).sort()) stamp.update(f).update(fs.readFileSync(path.join(SRC, f)));
stamp.update(fs.readFileSync(AUDIO)).update(`${TOTAL}/${SEGMENTS}/${CRF}`);
const KEY = stamp.digest('hex').slice(0, 10);
fs.mkdirSync(WORK, { recursive: true });
const per = Math.ceil(TOTAL / SEGMENTS);
const segs = Array.from({ length: SEGMENTS }, (_, i) => ({ i, start: i * per, frames: Math.min(per, TOTAL - i * per), file: path.join(WORK, `seg${String(i).padStart(2, '0')}-${KEY}.mp4`) }))
  .filter(s => s.frames > 0);
const done = new Map();
const report = () => {
  const n = [...done.values()].reduce((a, b) => a + b, 0);
  process.stdout.write(`\r${new Date().toISOString().slice(11, 19)}  ${n}/${TOTAL} frames (${((n / TOTAL) * 100).toFixed(1)}%)   `);
};

async function renderSegment(browser, s) {
  if (fs.existsSync(s.file) && fs.statSync(s.file).size > 0) { done.set(s.i, s.frames); return; } // resumable
  const page = await browser.newPage({ acceptDownloads: true, viewport: { width: 1280, height: 800 } });
  page.on('pageerror', e => console.error(`\n[seg ${s.i}] page error: ${e.message}`));
  await page.goto(`${BASE}/series/nn-short-snake/?exportStart=${s.start}&exportFrames=${s.frames}&exportBitrate=24000000`);
  await page.waitForFunction(() => window.filmReady === true, null, { timeout: 120000 });
  await page.waitForTimeout(500);
  const dl = page.waitForEvent('download', { timeout: 0 });
  await page.click('#download-mp4');
  const tick = setInterval(async () => {
    try { done.set(s.i, Math.round((await page.$eval('#download-bar', b => b.value)) * s.frames)); report(); } catch (e) { /* page busy */ }
  }, 5000);
  const d = await dl;
  clearInterval(tick);
  await d.saveAs(s.file + '.part');
  fs.renameSync(s.file + '.part', s.file);
  done.set(s.i, s.frames); report();
  await page.close();
}

(async () => {
  console.log(`Rendering ${TOTAL} frames (${DURATION}s @ ${FPS}fps) in ${segs.length} segments, ${JOBS} at a time`);
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const queue = [...segs];
  await Promise.all(Array.from({ length: JOBS }, async () => { while (queue.length) await renderSegment(browser, queue.shift()); }));
  await browser.close();
  console.log('\nJoining segments and muxing audio…');
  const list = path.join(WORK, 'list.txt');
  fs.writeFileSync(list, segs.map(s => `file '${s.file}'`).join('\n') + '\n');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', AUDIO,
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-tune', 'animation', '-pix_fmt', 'yuv420p',
    '-r', String(FPS), '-g', String(FPS * 2), '-c:a', 'aac', '-b:a', '192k', '-t', String(Math.min(DURATION, TOTAL / FPS)), '-movflags', '+faststart', OUT], { stdio: 'inherit' });
  console.log(`Done: ${OUT} (${(fs.statSync(OUT).size / 1e6).toFixed(0)} MB)`);
})().catch(e => { console.error(e); process.exit(1); });
