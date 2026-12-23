import { el, defs, Cues, W, H, set, show, txt, rect, g, p as prog, C } from './engine.js';
import { TITLES, OFFSETS as CHAPTER_OFFSETS, LENGTHS as CHAPTER_LENGTHS, FILM_DURATION } from './timing-data.js';
import { exportMp4, exportSupported } from './export.js';
import { createWorld } from './world.js';
import { createS1 } from './s1.js';
import { createS2 } from './s2.js';
import { createS3 } from './s3.js';
import { createS4 } from './s4.js';
import { createS5 } from './s5.js';
import { createS6 } from './s6.js';
import { createS7 } from './s7.js';
import { createS8 } from './s8.js';
import { createS9 } from './s9.js';
import { createS10 } from './s10.js';
import { createS11 } from './s11.js';
import { createS12 } from './s12.js';
import { createS13 } from './s13.js';
import { createS14 } from './s14.js';

const FPS = 24;
const CREATORS = [createS1, createS2, createS3, createS4, createS5, createS6, createS7, createS8, createS9, createS10, createS11, createS12, createS13, createS14];
const LABELS = CREATORS.map((_, i) => `SECTION ${String(i + 1).padStart(2, '0')}`);

const svg = document.querySelector('#stage');
const audio = document.querySelector('#narration');
const shell = document.querySelector('#player-shell');
const film = document.querySelector('#film');
const playButton = document.querySelector('#play-toggle');
const seek = document.querySelector('#seek-bar');
const timeCurrent = document.querySelector('#time-current');
const timeTotal = document.querySelector('#time-total');
const rate = document.querySelector('#playback-rate');
const audioState = document.querySelector('#audio-state');
const captionCue = document.querySelector('#caption-cue');
const captionLine = document.querySelector('#caption-line');
const railButtons = [...document.querySelectorAll('[data-chapter]')];

// ---------- the room (three.js) with a flat text layer (SVG) on top; one group of each per section ----------
await Promise.all(['600 32px Inter', '700 32px Inter', '800 32px Inter', "700 32px 'JetBrains Mono'"].map(f => document.fonts.load(f).catch(() => {})));
const canvas = document.querySelector('#webgl');
const world = createWorld(canvas);
const { renderer } = world;
defs(svg);
const chapters = CREATORS.map((create, i) => {
  const root = el('g', { 'data-ch': i + 1, display: 'none' }, svg);
  const cues = new Cues(i);
  const group = world.group();
  const update = create({ W: world, svg: root, cue: cues, group, length: CHAPTER_LENGTHS[i] });
  return { root, group, update, start: CHAPTER_OFFSETS[i], length: CHAPTER_LENGTHS[i], sentences: cues.sentences(), marks: cues.marks };
});
const veil = el('rect', { x: -5, y: -5, width: W + 10, height: H + 10, fill: '#04070d', opacity: 0 }, svg);
// Section chip: a small, quiet label in the corner while each section opens.
const chip = g(svg);
const chipBg = rect(chip, 60, 46, 10, 52, { r: 26, fill: '#0b1824cc', stroke: '#2b4559', sw: 2 });
const chipNum = txt(chip, 92, 73, '', { size: 22, weight: 800, fill: C.teal, anchor: 'start', mono: true });
const chipTx = txt(chip, 140, 73, '', { size: 24, weight: 700, fill: C.ink, anchor: 'start' });
function updateChip(i, t) {
  const o = Math.min(prog(t, 0.3, 0.6), 1 - prog(t, 5.5, 0.8));
  show(chip, o);
  if (o <= 0) return;
  set(chipNum, { text: String(i + 1).padStart(2, '0') });
  set(chipTx, { text: TITLES[i] });
  set(chipBg, { width: 110 + TITLES[i].length * 13.2 });
  set(chip, { transform: `translate(${(1 - prog(t, 0.3, 0.6)) * -30} 0)` });
}
const chapterAt = T => { let i = 0; chapters.forEach((c, k) => { if (T >= c.start - 1e-6) i = k; }); return i; };
let exporting = false;
function resizeWebGL() {
  if (exporting) return;
  const r = film.getBoundingClientRect();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(Math.max(2, r.width), Math.max(2, r.height), false);
}

// ---------- rendering on the film timeline ----------
let active = -1;
let lastFrame = -1;
function renderFilm(T, force = false) {
  T = Math.max(0, Math.min(FILM_DURATION, T));
  const frame = Math.round(T * FPS);
  if (!force && frame === lastFrame) return;
  lastFrame = frame;
  const t = frame / FPS;
  const ch = chapterAt(t);
  if (ch !== active) {
    chapters.forEach((c, i) => { c.root.setAttribute('display', i === ch ? 'inline' : 'none'); c.group.visible = i === ch; });
    active = ch;
    captionIndex = -1;
    railButtons.forEach((b, j) => { b.classList.toggle('active', j === ch); b.toggleAttribute('aria-current', j === ch); });
  }
  const c = chapters[ch], lt = t - c.start;
  world.begin();
  world.pinned = false;
  c.update(lt);
  // labels pinned to the room need this frame's camera, which the section sets last: run it once more
  if (world.pinned) { world.begin(); c.update(lt); }
  world.finish();
  // short dip to black between sections
  show(veil, 1 - Math.min(prog(lt, 0, ch === 0 ? 1.0 : 0.5), ch === chapters.length - 1 ? 1 - prog(lt, c.length - 1.6, 1.4) : 1 - prog(lt, c.length - 0.45, 0.42)));
  updateChip(ch, lt);
  renderer.render(world.scene, world.camera);
  if (!exporting) updateUI(t);
}

const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let captionIndex = -1;
function updateUI(T) {
  const ch = chapters[active];
  const t = T - ch.start;
  timeCurrent.textContent = fmt(T);
  timeTotal.textContent = fmt(FILM_DURATION);
  if (document.activeElement !== seek) seek.value = String(Math.round((T / FILM_DURATION) * 1000));
  captionCue.textContent = `${LABELS[active]} · ${fmt(T)}`;
  let idx = ch.sentences.findIndex(s => t < s.end + 0.35);
  if (idx < 0) idx = ch.sentences.length - 1;
  if (idx !== captionIndex) {
    captionIndex = idx;
    captionLine.innerHTML = '';
    ch.sentences[idx].words.forEach(([w, s, e]) => {
      const span = document.createElement('span');
      span.className = 'w'; span.dataset.s = s; span.dataset.e = e; span.textContent = w + ' ';
      captionLine.appendChild(span);
    });
  }
  for (const span of captionLine.children) {
    const s = +span.dataset.s, e = +span.dataset.e;
    span.classList.toggle('on', t >= s);
    span.classList.toggle('now', t >= s && t <= e + 0.05);
  }
}

function seekTo(T) {
  T = Math.max(0, Math.min(FILM_DURATION, T));
  try { audio.currentTime = T; } catch (e) { /* metadata not loaded yet */ }
  renderFilm(T, true);
}

// ---------- playback: the audio clock drives every frame ----------
function tick() {
  if (!audio.paused && !exporting) renderFilm(audio.currentTime);
  requestAnimationFrame(tick);
}
playButton.addEventListener('click', () => {
  if (exporting) return;
  if (audio.paused) {
    if (audio.currentTime >= FILM_DURATION - 0.05) audio.currentTime = 0;
    audio.play().catch(() => { audioState.textContent = 'Playback was blocked — tap play again.'; });
  } else audio.pause();
});
audio.addEventListener('play', () => { playButton.textContent = '❚❚'; audioState.textContent = 'Playing'; });
audio.addEventListener('pause', () => { playButton.textContent = '▶'; audioState.textContent = 'Paused'; });
audio.addEventListener('ended', () => renderFilm(FILM_DURATION, true));
audio.addEventListener('loadedmetadata', () => { audioState.textContent = 'Narration ready'; });
seek.addEventListener('input', () => seekTo((seek.value / 1000) * FILM_DURATION));
rate.addEventListener('change', () => { audio.playbackRate = Number(rate.value); });
// background music on/off: swap between the mixed soundtrack and the voice-only one, keeping position
const musicBtn = document.querySelector('#music-toggle');
if (musicBtn) musicBtn.addEventListener('click', () => {
  const on = musicBtn.getAttribute('aria-pressed') !== 'true';
  const at = audio.currentTime, playing = !audio.paused;
  musicBtn.setAttribute('aria-pressed', String(on));
  musicBtn.style.opacity = on ? '1' : '0.45';
  audio.src = on ? './audio/film-mix.mp3' : './audio/film.mp3';
  audio.playbackRate = Number(rate.value);
  audio.addEventListener('loadedmetadata', () => { audio.currentTime = at; if (playing) audio.play().catch(() => {}); }, { once: true });
});
railButtons.forEach((b, i) => b.addEventListener('click', () => seekTo(chapters[i].start)));

// ---------- fullscreen with auto-hiding controls ----------
let controlsTimer = 0;
function showControls() {
  window.clearTimeout(controlsTimer);
  shell.classList.remove('controls-hidden');
  if (document.fullscreenElement) controlsTimer = window.setTimeout(() => shell.classList.add('controls-hidden'), 3000);
}
document.querySelector('#fullscreen-toggle').addEventListener('click', async () => {
  if (!document.fullscreenElement) {
    try { await shell.requestFullscreen(); await screen.orientation?.lock?.('landscape').catch(() => {}); } catch (e) { audioState.textContent = 'Fullscreen is not available in this browser.'; }
  } else await document.exitFullscreen();
});
document.addEventListener('fullscreenchange', () => {
  shell.classList.toggle('fullscreen', Boolean(document.fullscreenElement));
  showControls();
  setTimeout(() => { resizeWebGL(); renderFilm(audio.currentTime, true); }, 60);
});
// Taps on the picture: single tap toggles controls (fullscreen); double tap on the left/right
// third seeks −5 s / +5 s, like common video players.
const seekFlash = document.querySelector('#seek-flash');
let tapTimer = 0, lastTap = 0, flashTimer = 0;
function flash(text, side) {
  seekFlash.textContent = text;
  seekFlash.dataset.side = side;
  seekFlash.classList.remove('show'); void seekFlash.offsetWidth; seekFlash.classList.add('show');
  clearTimeout(flashTimer); flashTimer = setTimeout(() => seekFlash.classList.remove('show'), 650);
}
shell.addEventListener('pointerup', e => {
  if (e.target.closest('.player-controls,.chapter-rail,.external-captions')) return showControls();
  const r = film.getBoundingClientRect();
  if (e.clientY < r.top || e.clientY > r.bottom) return;
  const x = (e.clientX - r.left) / r.width;
  const now = performance.now();
  if (now - lastTap < 320) {
    clearTimeout(tapTimer);
    lastTap = now; // allow repeated double taps (+5 s each)
    if (x < 0.4) { seekTo(audio.currentTime - 5); flash('« 5 s', 'left'); }
    else if (x > 0.6) { seekTo(audio.currentTime + 5); flash('5 s »', 'right'); }
    return;
  }
  lastTap = now;
  tapTimer = setTimeout(() => {
    if (document.fullscreenElement) shell.classList.contains('controls-hidden') ? showControls() : (clearTimeout(controlsTimer), shell.classList.add('controls-hidden'));
  }, 320);
});
shell.addEventListener('dblclick', e => e.preventDefault());
shell.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && document.fullscreenElement) showControls(); });
window.addEventListener('keydown', e => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
  if (e.code === 'Space') { e.preventDefault(); playButton.click(); }
  if (e.key === 'f' || e.key === 'F') document.querySelector('#fullscreen-toggle').click();
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') seekTo(audio.currentTime + (e.key === 'ArrowRight' ? 5 : -5));
});
if ('ResizeObserver' in window) new ResizeObserver(() => { resizeWebGL(); renderFilm(audio.currentTime, true); }).observe(film);
resizeWebGL();

// ---------- MP4 download ----------
const dlButton = document.querySelector('#download-mp4');
const dlQuality = document.querySelector('#download-quality');
const dlStatus = document.querySelector('#download-status');
const dlBar = document.querySelector('#download-bar');
const dlCancel = document.querySelector('#download-cancel');
let cancelExport = false;
const qs = new URLSearchParams(location.search);
const testSeconds = Number(qs.get('exportSeconds')) || 0; // QA: export a short clip
// Offline segmented render (scripts/render-context-window-mp4.cjs): ?exportStart=<frame>&exportFrames=<n>&exportBitrate=<bps>
const segStart = Number(qs.get('exportStart')) || 0;
const segFrames = Number(qs.get('exportFrames')) || 0;
const segBitrate = Number(qs.get('exportBitrate')) || 0;
if (!exportSupported()) {
  dlButton.disabled = true;
  dlStatus.textContent = 'MP4 export needs a browser with WebCodecs (recent Chrome or Edge on desktop or Android).';
}
dlCancel.addEventListener('click', () => { cancelExport = true; });
dlButton.addEventListener('click', async () => {
  if (exporting) return;
  const [w, h] = dlQuality.value.split('x').map(Number);
  audio.pause();
  const resumeAt = audio.currentTime;
  exporting = true; cancelExport = false;
  dlButton.disabled = true; dlCancel.hidden = false; dlBar.hidden = false;
  dlStatus.textContent = 'Preparing fonts, images and audio…';
  try {
    const res = await exportMp4({
      width: w, height: h, fps: FPS, duration: testSeconds || FILM_DURATION,
      audioUrl: audio.currentSrc || audio.src, svg, glCanvas: canvas,
      fileName: `context-window-${h}p.mp4`, preferDisk: !testSeconds && !segFrames,
      ...(segFrames ? { startFrame: segStart, frameCount: segFrames, bitrate: segBitrate || undefined, noAudio: true } : {}),
      prepare: (W2, H2) => { renderer.setPixelRatio(1); renderer.setSize(W2, H2, false); },
      restore: () => { exporting = false; resizeWebGL(); },
      renderFrame: f => renderFilm(f / FPS, true),
      onProgress: (done, total, eta) => {
        dlBar.value = done / total;
        dlStatus.textContent = `Rendering frame ${done} / ${total} (${Math.round((done / total) * 100)}%) · about ${Math.ceil(eta / 60)} min left — keep this tab open and visible`;
      },
      shouldCancel: () => cancelExport,
    });
    dlStatus.textContent = res.savedToDisk ? 'Done — MP4 saved.' : `Done — downloading MP4 (${(res.size / 1e6).toFixed(0)} MB).`;
    if (!res.audio) dlStatus.textContent += ' Note: this browser could not encode audio, so the file is silent.';
  } catch (e) {
    dlStatus.textContent = e.message === 'cancelled' ? 'Export cancelled.' : `Export failed: ${e.message || e}`;
  } finally {
    exporting = false;
    dlButton.disabled = false; dlCancel.hidden = true; dlBar.hidden = true;
    seekTo(resumeAt);
  }
});

// ---------- QA / export API ----------
// Sound-effect moments (paper, clicks, chimes) in film seconds — read by scripts/build-context-window-music.py.
window.sfxMarks = () => chapters.flatMap(c => c.marks.map(([k, t]) => [k, Math.round((c.start + t) * 1000) / 1000]));
window.renderAt = (seconds, chapter) => renderFilm(chapter === undefined ? seconds : chapters[chapter].start + seconds, true);
window.renderFrame = frame => renderFilm(frame / FPS, true);
window.filmDuration = FILM_DURATION;
window.chapterDurations = chapters.map(c => c.length);

renderFilm(0, true);
requestAnimationFrame(tick);
window.filmReady = true;
