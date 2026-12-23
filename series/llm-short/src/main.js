// Vertical short: "Build a machine that thinks like a human" (how an LLM is built).
// Every frame is a pure function of film time, so seeking and frame-by-frame export are exact.
import { el, clamp, easeIO, easeOut, lerp, set, show, hash, W, H } from '../../nn-short-snake/src/engine.js';
import { FILM_DURATION, SCENE_STARTS } from './timing-data.js';
import { createWorld, confetti, dust, THREE } from '../../nn-short-snake/src/world.js';
import { exportMp4, exportSupported } from '../../nn-short-snake/src/export.js';
import { WORDS } from './cues.js';
import { createLook } from './look.js';

const FPS = 30;
const qs = new URLSearchParams(location.search);
const svg = document.querySelector('#stage');
const canvas = document.querySelector('#webgl');
const film = document.querySelector('#film');
const audio = document.querySelector('#narration');

// ---------------------------------------------------------------- 3D world
const world = createWorld(canvas);
const { renderer, scene, camera } = world;
const look = createLook(world);
const marks = [];
const shots = [];
const ctx = {
  scene, world, camera,
  fx: { confetti: confetti(scene), dust: dust(scene) },
  mark: (kind, t) => { marks.push([kind, Math.round(t * 1000) / 1000]); return t; },
  /** camera move: from time t, ease over `dur` seconds to pos/look */
  shot: (t, dur, pos, look, fov = 42) => shots.push({ t, dur, pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look), fov }),
  focus: [],
};
await document.fonts.load('800 40px "JetBrains Mono"').catch(() => {});
await document.fonts.load('900 40px Inter').catch(() => {});
await document.fonts.load('800 40px Inter').catch(() => {});
ctx.thumb = await new THREE.TextureLoader().loadAsync('./thumbnail.jpg');
ctx.thumb.colorSpace = THREE.SRGBColorSpace; ctx.thumb.anisotropy = 8;
const { createScenes, mood, CUTS } = await import('./scenes.js');
const updaters = [createScenes(ctx)];
const thuds = marks.filter(m => m[0] === 'drop' || m[0] === 'stamp').map(m => m[1]);

// camera track: precompute each shot's starting pose so moves chain smoothly
shots.sort((a, b) => a.t - b.t);
let cur = { pos: shots[0].pos.clone(), look: shots[0].look.clone(), fov: shots[0].fov };
shots.forEach((s, i) => {
  const q = shots[i - 1];
  if (q) { const k = easeIO(clamp((s.t - q.t) / q.dur)); cur = { pos: q.from.pos.clone().lerp(q.pos, k), look: q.from.look.clone().lerp(q.look, k), fov: q.fov }; }
  s.from = cur;
});
const tmpLook = new THREE.Vector3();
function placeCamera(t) {
  let s = shots[0];
  for (const q of shots) if (t >= q.t) s = q;
  const k = easeIO(clamp((t - s.t) / s.dur));
  camera.position.lerpVectors(s.from.pos, s.pos, k);
  tmpLook.lerpVectors(s.from.look, s.look, k);
  camera.fov = lerp(s.from.fov, s.fov, k) * 1.06;   // tall phones crop about 3% off each side
  // slow drift so no frame is ever frozen
  camera.position.x += Math.sin(t * 0.31) * 0.12;
  camera.position.y += Math.sin(t * 0.23 + 1) * 0.06;
  // a small knock when something heavy lands
  for (const h of thuds) if (t >= h && t < h + 0.4) camera.position.y += Math.sin((t - h) * 60) * 0.05 * (1 - (t - h) / 0.4) ** 2;
  camera.lookAt(tmpLook);
  camera.updateProjectionMatrix();
  world.focus(tmpLook.x, tmpLook.y, tmpLook.z, Math.max(7, camera.position.distanceTo(tmpLook) * 0.75));
}

// soft vignette, and the iris that carries us in and out of the machine
const vg = el('radialGradient', { id: 'vig', cx: '50%', cy: '45%', r: '75%' }, el('defs', {}, svg));
el('stop', { offset: '60%', 'stop-color': '#04101c', 'stop-opacity': 0 }, vg); el('stop', { offset: '100%', 'stop-color': '#04101c', 'stop-opacity': 0.3 }, vg);
el('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#vig)' }, svg);
const iris = el('path', { fill: '#0b1d29', 'fill-rule': 'evenodd' }, svg), irisRing = el('circle', { cx: W / 2, cy: 860, fill: 'none', stroke: '#5eead4', 'stroke-width': 14 }, svg);
const CL = 0.2, OP = 0.34;
function updateIris(t) {
  const c = CUTS.find(q => t > q - CL && t < q + OP);
  show(iris, c === undefined ? 0 : 1); show(irisRing, c === undefined ? 0 : 1);
  if (c === undefined) return;
  const r = Math.max(0.1, 1260 * (t < c ? 1 - easeIO((t - c + CL) / CL) : easeIO((t - c) / OP)));
  set(iris, { d: `M0 0H${W}V${H}H0Z M${W / 2 - r} 860a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z` }); set(irisRing, { r });
}

// ---------------------------------------------------------------- captions (burned in, reference style)
const CAP_Y = 1500;
// Phones crop the sides and the Shorts buttons cover x > 930, so captions stay inside CAP_MAX around the centre.
const CAP_MAX = 750, chunks = [];
{
  const m = document.createElement('canvas').getContext('2d'); m.font = '900 74px Inter, "Segoe UI", Arial, sans-serif';
  const wide = ws => { const q = ws.join(' ').toUpperCase(); return m.measureText(q).width + q.length + 13; };
  let curC = null;
  WORDS.forEach(([w, s, e]) => {
    if (!curC || curC.words.length >= 3 || wide([...curC.words, w]) > CAP_MAX) { curC = { words: [], s }; chunks.push(curC); }
    curC.words.push(w); curC.e = e;
    if (/[.,?!:;…]$/.test(w)) curC = null;
  });
  chunks.forEach((c, i) => { c.until = Math.min(chunks[i + 1] ? chunks[i + 1].s : c.e + 0.6, c.e + 0.6); });
}
const capG = el('g', {}, svg);
const capText = el('text', {
  x: W / 2, y: CAP_Y, 'text-anchor': 'middle', 'dominant-baseline': 'middle',
  'font-family': "Inter, 'Segoe UI', Arial, sans-serif", 'font-weight': 900, 'font-size': 74,
  fill: '#ffc629', stroke: '#1d1304', 'stroke-width': 13, 'stroke-linejoin': 'round', 'paint-order': 'stroke',
  'letter-spacing': 1,
}, capG);
function updateCaptions(t) {
  const c = chunks.find(q => t >= q.s - 0.04 && t < q.until);
  if (!c) return show(capG, 0);
  show(capG, 1);
  const str = c.words.join(' ').toUpperCase().replace(/\.\.\.$/, '…');
  if (capText.textContent !== str) {
    set(capText, { text: str, 'font-size': 74 });
    const w = capText.getComputedTextLength();
    if (w > CAP_MAX) set(capText, { 'font-size': Math.floor(74 * CAP_MAX / w) });
  }
  const k = clamp((t - c.s + 0.04) / 0.12);
  const sc = 1.12 - 0.12 * easeIO(k);
  set(capG, { transform: `translate(${W / 2} ${CAP_Y}) scale(${sc}) translate(${-W / 2} ${-CAP_Y})` });
}

// ---------------------------------------------------------------- render
let lastFrame = -1;
let exporting = false;
function renderFilm(T, force = false) {
  T = Math.max(0, Math.min(FILM_DURATION, T));
  const frame = Math.round(T * FPS);
  if (!force && frame === lastFrame) return;
  lastFrame = frame;
  const t = frame / FPS;
  placeCamera(t);
  for (const u of updaters) u(t);
  ctx.fx.confetti.update(t);
  ctx.fx.dust.update(t);
  look.set(t, mood(t), tmpLook);
  look.render(camera);
  updateIris(t);
  updateCaptions(t);
  if (!exporting) updateUI(t);
}
function resize() {
  if (exporting) return;
  const r = film.getBoundingClientRect();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(Math.max(2, r.width), Math.max(2, r.height), false);
  renderFilm(audio.currentTime, true);
}

// ---------------------------------------------------------------- player UI
const playButton = document.querySelector('#play-toggle');
const seek = document.querySelector('#seek-bar');
const timeCurrent = document.querySelector('#time-current');
const timeTotal = document.querySelector('#time-total');
const audioState = document.querySelector('#audio-state');
const railButtons = [...document.querySelectorAll('[data-scene]')];
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function updateUI(t) {
  timeCurrent.textContent = fmt(t);
  timeTotal.textContent = fmt(FILM_DURATION);
  if (document.activeElement !== seek) seek.value = String(Math.round((t / FILM_DURATION) * 1000));
  let active = 0;
  railButtons.forEach((b, i) => { if (t >= SCENE_STARTS[+b.dataset.scene] - 0.01) active = i; });
  railButtons.forEach((b, i) => b.classList.toggle('active', i === active));
}
function seekTo(T) {
  T = Math.max(0, Math.min(FILM_DURATION, T));
  try { audio.currentTime = T; } catch (e) { /* not loaded yet */ }
  renderFilm(T, true);
}
function tick() { if (!audio.paused && !exporting) renderFilm(audio.currentTime); requestAnimationFrame(tick); }
playButton.addEventListener('click', () => {
  if (exporting) return;
  if (audio.paused) { if (audio.currentTime >= FILM_DURATION - 0.05) audio.currentTime = 0; audio.play().catch(() => { audioState.textContent = 'Playback was blocked — tap play again.'; }); }
  else audio.pause();
});
audio.addEventListener('play', () => { playButton.textContent = '❚❚'; audioState.textContent = 'Playing'; });
audio.addEventListener('pause', () => { playButton.textContent = '▶'; audioState.textContent = 'Paused'; });
audio.addEventListener('loadedmetadata', () => { audioState.textContent = 'Narration ready'; });
seek.addEventListener('input', () => seekTo((seek.value / 1000) * FILM_DURATION));
railButtons.forEach(b => b.addEventListener('click', () => seekTo(SCENE_STARTS[+b.dataset.scene])));
film.addEventListener('click', () => playButton.click());
window.addEventListener('keydown', e => {
  if (e.target instanceof HTMLInputElement) return;
  if (e.code === 'Space') { e.preventDefault(); playButton.click(); }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') seekTo(audio.currentTime + (e.key === 'ArrowRight' ? 5 : -5));
});
if ('ResizeObserver' in window) new ResizeObserver(resize).observe(film);

// ---------------------------------------------------------------- MP4 download (same exporter as the other series)
const dlButton = document.querySelector('#download-mp4');
const dlStatus = document.querySelector('#download-status');
const dlBar = document.querySelector('#download-bar');
const segStart = Number(qs.get('exportStart')) || 0;
const segFrames = Number(qs.get('exportFrames')) || 0;
const segBitrate = Number(qs.get('exportBitrate')) || 0;
if (!exportSupported()) { dlButton.disabled = true; dlStatus.textContent = 'MP4 export needs a browser with WebCodecs (recent Chrome or Edge).'; }
dlButton.addEventListener('click', async () => {
  if (exporting) return;
  audio.pause();
  const resumeAt = audio.currentTime;
  exporting = true; dlButton.disabled = true; dlBar.hidden = false;
  try {
    const res = await exportMp4({
      width: 1080, height: 1920, fps: FPS, duration: FILM_DURATION,
      audioUrl: './audio/film-mix.mp3', svg, glCanvas: canvas,
      fileName: 'how-an-llm-is-built-1080x1920.mp4', preferDisk: !segFrames,
      ...(segFrames ? { startFrame: segStart, frameCount: segFrames, bitrate: segBitrate || undefined, noAudio: true } : {}),
      prepare: (w, h) => { renderer.setPixelRatio(1); renderer.setSize(w, h, false); },
      restore: () => { exporting = false; resize(); },
      renderFrame: f => renderFilm(f / FPS, true),
      onProgress: (done, total, eta) => { dlBar.value = done / total; dlStatus.textContent = `Rendering frame ${done} / ${total} · about ${Math.ceil(eta / 60)} min left`; },
      shouldCancel: () => false,
    });
    dlStatus.textContent = res.savedToDisk ? 'Done — MP4 saved.' : `Done — downloading MP4 (${(res.size / 1e6).toFixed(0)} MB).`;
  } catch (e) {
    dlStatus.textContent = `Export failed: ${e.message || e}`;
  } finally {
    exporting = false; dlButton.disabled = false; dlBar.hidden = true; seekTo(resumeAt);
  }
});

// ---------------------------------------------------------------- QA / export API
window.renderAt = s => renderFilm(s, true);
window.filmDuration = FILM_DURATION;
window.sfxMarks = () => marks.slice().sort((a, b) => a[1] - b[1]);
window.captionChunks = chunks.map(c => c.words.join(' '));
window.filmReady = true;
resize();
renderFilm(Number(qs.get('t')) || 0, true);
requestAnimationFrame(tick);
