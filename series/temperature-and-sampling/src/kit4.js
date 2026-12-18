// Visual parts specific to Deep Dive 04: the prize wheel, the 100% strip, value bars,
// the temperature gauge, a generic chat window, a typing panel and the long-tail "crowd".
// Everything is deterministic (no Math.random).
import { el, set, show, move, g, txt, rect, lerp, clamp, mix, hash, easeOut, C } from './engine.js';
import { TOP, OTHER } from './model.js';

export const COLORS = [...TOP.map(t => t.color), OTHER.color];
export const LABELS = [...TOP.map(t => t.label), 'other'];
const TAU = Math.PI * 2;
const pct = v => (v >= 0.995 ? Math.round(v * 1000) / 10 : v >= 0.095 ? Math.round(v * 100) : Math.round(v * 1000) / 10);
export const fmtPct = v => `${pct(v)}%`;

/** Typed substring: reveal `str` with fraction k (0..1). */
export const typed = (str, k) => str.slice(0, Math.round(clamp(k) * str.length));

/** Arc path for a wheel slice from angle a0 to a1 (radians, 0 = top, clockwise). */
function arc(r, a0, a1, r0 = 0) {
  if (a1 - a0 >= TAU - 1e-4) a1 = a0 + TAU - 1e-4;
  const P = (rr, a) => `${(rr * Math.sin(a)).toFixed(2)} ${(-rr * Math.cos(a)).toFixed(2)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  if (r0 > 0) return `M ${P(r0, a0)} L ${P(r, a0)} A ${r} ${r} 0 ${large} 1 ${P(r, a1)} L ${P(r0, a1)} A ${r0} ${r0} 0 ${large} 0 ${P(r0, a0)} Z`;
  return `M 0 0 L ${P(r, a0)} A ${r} ${r} 0 ${large} 1 ${P(r, a1)} Z`;
}

/** Prize wheel whose slices follow a probability array [mat, sofa, floor, rug, other].
 *  The pointer sits at the top; `set(pr, angleDeg)` rotates the wheel clockwise by angleDeg. */
export function wheel(parent, r = 220, o = {}) {
  const gg = g(parent);
  const glow = el('circle', { r: r + 18, fill: C.teal, opacity: 0.08, filter: 'url(#glowBig)' }, gg);
  el('circle', { r: r + 12, fill: '#0b1520', stroke: '#35546a', 'stroke-width': 4 }, gg);
  const rot = g(gg);
  const slices = COLORS.map(c => el('path', { d: '', fill: mix('#0b1520', c, 0.75), stroke: '#07101a', 'stroke-width': 3 }, rot));
  const labs = LABELS.map((l, i) => txt(rot, 0, 0, l, { size: o.labelSize || 30, weight: 800, fill: '#04121a' }));
  const ticks = g(gg);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * TAU;
    el('line', { x1: (r + 4) * Math.sin(a), y1: -(r + 4) * Math.cos(a), x2: (r + 12) * Math.sin(a), y2: -(r + 12) * Math.cos(a), stroke: '#35546a', 'stroke-width': 2 }, ticks);
  }
  el('circle', { r: r * 0.16, fill: '#0b1520', stroke: '#8fa6b4', 'stroke-width': 4 }, gg);
  const hub = txt(gg, 0, 2, '', { size: r * 0.12, weight: 800, fill: C.ink, mono: true });
  const pointer = g(gg);
  el('path', { d: `M -22 ${-r - 40} L 22 ${-r - 40} L 0 ${-r + 6} Z`, fill: C.ink, stroke: '#07101a', 'stroke-width': 3 }, pointer);
  let cum = [];
  return {
    g: gg, rot, hub, glow, r,
    set(pr, angleDeg = 0) {
      cum = [];
      let a = 0;
      pr.forEach((v, i) => {
        const a0 = a * TAU, a1 = (a + v) * TAU;
        cum.push(a);
        set(slices[i], { d: v > 0.0005 ? arc(r, a0, a1) : 'M 0 0' });
        const mid = (a0 + a1) / 2, rr = r * (o.labelR || 0.64);
        set(labs[i], { x: rr * Math.sin(mid), y: -rr * Math.cos(mid), transform: `rotate(${(mid * 180) / Math.PI} ${rr * Math.sin(mid)} ${-rr * Math.cos(mid)})` });
        show(labs[i], clamp((v - 0.06) * 20));
        a += v;
      });
      cum.push(1);
      set(rot, { transform: `rotate(${angleDeg})` });
    },
    /** Index of the slice under the pointer for rotation angleDeg. */
    under(angleDeg) {
      const f = (((-angleDeg / 360) % 1) + 1) % 1;
      for (let i = 0; i < cum.length - 1; i++) if (f >= cum[i] && f < cum[i + 1]) return i;
      return cum.length - 2;
    },
    /** Rotation that puts fraction u (0..1) of slice i under the pointer. */
    angleFor(pr, i, u) {
      let c = 0; for (let k = 0; k < i; k++) c += pr[k];
      return -360 * (c + pr[i] * (0.15 + 0.7 * u));
    },
    hilite(i, k) { slices.forEach((s, j) => set(s, { fill: mix('#0b1520', COLORS[j], j === i ? 0.75 + 0.25 * k : 0.75 - 0.35 * k) })); },
  };
}

/** Spin angle at time t for a spin that starts at t0, lasts dur and ends on `target` degrees. */
export function spinAngle(t, t0, dur, from, target, turns = 3) {
  const k = clamp((t - t0) / dur);
  const end = target - 360 * turns;
  return lerp(from, end, 1 - Math.pow(1 - k, 3));
}

/** A horizontal 100% strip with one segment per token. */
export function probStrip(parent, w = 1400, h = 70, o = {}) {
  const gg = g(parent);
  rect(gg, -w / 2 - 6, -h / 2 - 6, w + 12, h + 12, { r: 14, fill: '#08121b', stroke: '#35546a', sw: 2 });
  const segs = COLORS.map(c => rect(gg, -w / 2, -h / 2, 0, h, { r: 8, fill: c, stroke: '#07101a', sw: 2 }));
  const labs = LABELS.map(l => txt(gg, 0, 1, '', { size: o.size || 28, weight: 800, fill: '#04121a' }));
  const ends = [txt(gg, -w / 2, h / 2 + 34, '0%', { size: 22, weight: 700, fill: C.dim, mono: true }), txt(gg, w / 2, h / 2 + 34, '100%', { size: 22, weight: 700, fill: C.dim, mono: true })];
  return {
    g: gg, segs, labs, ends, w, h,
    /** pr: probabilities; k: fill progress 0..1 (segments pour in left to right). */
    set(pr, k = 1, withLabels = true) {
      let x = -w / 2;
      pr.forEach((v, i) => {
        const sw = w * v * clamp(k * pr.length - i);
        set(segs[i], { x, width: Math.max(0, sw) });
        set(labs[i], { x: x + sw / 2, text: withLabels && sw > 120 ? `${LABELS[i]} ${fmtPct(v)}` : withLabels && sw > 60 ? fmtPct(v) : '' });
        x += sw;
      });
    },
  };
}

/** Horizontal value bars (for logits or probabilities). items: [{label, color}] */
export function valBars(parent, items, o = {}) {
  const gg = g(parent);
  const bw = o.w || 520, bh = o.h || 56, gap = o.gap ?? 18, lw = o.lw || 150;
  const rows = items.map((it, i) => {
    const y = i * (bh + gap);
    const lab = txt(gg, -20, y + bh / 2, it.label, { size: o.size || 34, weight: 800, anchor: 'end', fill: it.color || C.ink });
    const track = rect(gg, 0, y, bw, bh, { r: 10, fill: '#122230', stroke: 'none' });
    const bar = rect(gg, 0, y, 0, bh, { r: 10, fill: it.color || C.teal, stroke: 'none' });
    const val = txt(gg, 14, y + bh / 2 + 1, '', { size: (o.size || 34) * 0.8, weight: 800, anchor: 'start', mono: true, fill: '#04121a' });
    return { lab, track, bar, val, y, it };
  });
  return {
    g: gg, rows, bw, bh, gap,
    /** vals: numbers; max: value of a full bar; text(v,i): label; k: grow progress. */
    set(vals, max, text, k = 1, sel = -1, s = 0) {
      rows.forEach((r, i) => {
        const w = bw * clamp((vals[i] / max) * clamp(k * rows.length - i * 0.5));
        set(r.bar, { width: Math.max(0, w), opacity: sel < 0 ? 1 : lerp(1, i === sel ? 1 : 0.3, s) });
        const inside = w > 150;
        set(r.val, { text: k > 0.3 ? text(vals[i], i) : '', x: inside ? 14 : w + 14, fill: inside ? '#04121a' : '#cfe3ea' });
      });
    },
  };
}

/** Temperature gauge: a 240° arc from 0 (cold, blue) to 2 (hot, orange) with a needle and readout. */
export function tempGauge(parent, r = 150, o = {}) {
  const gg = g(parent);
  const A0 = -120, A1 = 120;
  const ang = T => lerp(A0, A1, clamp(T / (o.max || 2)));
  const glow = el('circle', { r: r + 20, fill: C.orange, opacity: 0.06, filter: 'url(#glowBig)' }, gg);
  el('circle', { r: r + 10, fill: '#120f0b', stroke: '#3b2f22', 'stroke-width': 3 }, gg);
  const N = 36;
  for (let i = 0; i < N; i++) {
    const a0 = (lerp(A0, A1, i / N) * Math.PI) / 180, a1 = (lerp(A0, A1, (i + 0.85) / N) * Math.PI) / 180;
    el('path', { d: arc(r, a0, a1, r * 0.84), fill: mix('#60a5fa', '#fb923c', i / (N - 1)), opacity: 0.9 }, gg);
  }
  [0, 0.5, 1, 1.5, 2].forEach(v => {
    const a = (ang(v) * Math.PI) / 180;
    txt(gg, (r * 0.68) * Math.sin(a), -(r * 0.68) * Math.cos(a), String(v), { size: r * 0.12, weight: 700, fill: C.dim, mono: true });
  });
  const needle = g(gg);
  el('path', { d: `M -7 0 L 0 ${-r * 0.92} L 7 0 Z`, fill: C.ink }, needle);
  el('circle', { r: 13, fill: C.ink }, gg);
  const read = txt(gg, 0, r * 0.66, '', { size: r * 0.2, weight: 800, fill: C.orange, mono: true });
  const name = txt(gg, 0, r + 50, 'TEMPERATURE', { size: r * 0.2, weight: 800, fill: C.orange, ls: '0.12em' });
  return {
    g: gg, needle, read, name, glow,
    set(T, label = null) {
      set(needle, { transform: `rotate(${ang(T)})` });
      set(read, { text: label ?? `T = ${T.toFixed(Math.abs(T * 10 - Math.round(T * 10)) < 0.02 ? 1 : 2)}`, fill: mix('#60a5fa', '#fb923c', clamp(T / 2)) });
      set(glow, { fill: mix('#60a5fa', '#fb923c', clamp(T / 2)), opacity: 0.06 + 0.1 * clamp(T / 2) });
    },
  };
}

/** A generic, unbranded chat window. */
export function chatWindow(parent, w = 900, h = 560, o = {}) {
  const gg = g(parent);
  rect(gg, -w / 2, -h / 2, w, h, { r: 26, fill: '#0b1520', stroke: '#35546a', sw: 3 });
  rect(gg, -w / 2, -h / 2, w, 64, { r: 26, fill: '#102030', stroke: 'none' });
  rect(gg, -w / 2, -h / 2 + 40, w, 24, { r: 0, fill: '#102030', stroke: 'none' });
  [0, 1, 2].forEach(i => el('circle', { cx: -w / 2 + 34 + i * 26, cy: -h / 2 + 32, r: 8, fill: ['#f87171', '#fbbf24', '#4ade80'][i], opacity: 0.8 }, gg));
  const title = txt(gg, 0, -h / 2 + 33, o.title || 'AI chat', { size: 24, weight: 700, fill: C.dim });
  // user bubble (right)
  const ub = g(gg);
  const ubBg = rect(ub, 0, 0, 10, 70, { r: 22, fill: '#1e3a5f', stroke: 'none' });
  const ubTx = txt(ub, 0, 36, '', { size: 28, weight: 600, anchor: 'end' });
  // assistant bubble (left)
  const ab = g(gg);
  const abBg = rect(ab, 0, 0, 10, 84, { r: 22, fill: '#12303a', stroke: C.teal, sw: 2 });
  const abTx = txt(ab, 0, 43, '', { size: 34, weight: 700, anchor: 'start', fill: C.ink });
  // regenerate button
  const rg = g(gg);
  const rgBg = el('circle', { r: 30, fill: '#102030', stroke: '#5b7a90', 'stroke-width': 3 }, rg);
  const rgIc = g(rg);
  el('path', { d: 'M 12 -10 A 15 15 0 1 0 15 6', fill: 'none', stroke: C.ink, 'stroke-width': 4, 'stroke-linecap': 'round' }, rgIc);
  el('path', { d: 'M 6 -16 L 15 -10 L 7 -2', fill: 'none', stroke: C.ink, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, rgIc);
  const rgLab = txt(rg, 44, 2, 'Regenerate', { size: 22, weight: 700, fill: C.dim, anchor: 'start' });
  return {
    g: gg, title, rg, rgBg, rgIc, ab, abBg, ub, w, h,
    user(str, k = 1, y = -h / 2 + 100) {
      const s = typed(str, k);
      const bw = Math.min(w - 120, s.length * 15.6 + 48);
      set(ubBg, { x: w / 2 - 40 - bw, y, width: bw, opacity: k > 0 ? 1 : 0 });
      set(ubTx, { x: w / 2 - 64, y: y + 36, text: s });
    },
    answer(str, k = 1, y = -h / 2 + 210) {
      const s = typed(str, k);
      const bw = Math.max(80, s.length * 19.5 + 56);
      set(abBg, { x: -w / 2 + 40, y, width: bw, opacity: k > 0 ? 1 : 0 });
      set(abTx, { x: -w / 2 + 68, y: y + 43, text: s + (k > 0 && k < 1 ? '▍' : '') });
    },
    regen(x, y, spin = 0, hot = 0) {
      move(rg, x, y);
      set(rgIc, { transform: `rotate(${spin})` });
      set(rgBg, { stroke: mix('#5b7a90', C.teal, hot), fill: mix('#102030', '#134a44', hot) });
    },
  };
}

/** The long tail as a crowd of thin low bars (n of them) laid out along a width. */
export function crowd(parent, n, w, h, o = {}) {
  const gg = g(parent);
  const bars = Array.from({ length: n }, (_, i) => {
    const hh = h * (0.15 + 0.85 * Math.pow(hash(i * 3.17 + 1), 3));
    return { el: rect(gg, -w / 2 + (i / n) * w, -hh, Math.max(1.5, (w / n) * 0.55), hh, { r: 1, fill: o.color || '#64748b', stroke: 'none' }), hh, i };
  });
  return {
    g: gg, bars,
    /** k: reveal progress (left → right); amp scales heights; tw adds a gentle twinkle. */
    set(k, amp = 1, t = 0) {
      bars.forEach(b => {
        const on = clamp(k * n - b.i * 0.9);
        const hh = b.hh * amp * (0.85 + 0.15 * Math.sin(t * 2 + b.i));
        set(b.el, { y: -hh * on, height: hh * on, opacity: 0.35 + 0.5 * on });
      });
    },
  };
}

/** Small "typing" text panel with a title and multi-line text that types out. */
export function typingPanel(parent, w, h, o = {}) {
  const gg = g(parent);
  const frame = rect(gg, -w / 2, -h / 2, w, h, { r: 22, fill: '#0b1520', stroke: o.color || '#35546a', sw: 3 });
  const head = txt(gg, -w / 2 + 28, -h / 2 + 36, o.title || '', { size: 24, weight: 800, anchor: 'start', fill: o.color || C.dim, ls: '0.06em' });
  const lines = Array.from({ length: o.lines || 4 }, (_, i) => txt(gg, -w / 2 + 28, -h / 2 + 92 + i * (o.lh || 44), '', { size: o.size || 30, weight: 600, anchor: 'start', fill: C.ink }));
  return {
    g: gg, frame, head, lines,
    /** Wrap `str` into lines of maxChars and type it with progress k. */
    text(str, k, maxChars = 34) {
      const words = str.split(' '); const out = []; let cur = '';
      for (const wd of words) { if ((cur + ' ' + wd).trim().length > maxChars) { out.push(cur.trim()); cur = wd; } else cur += ' ' + wd; }
      if (cur.trim()) out.push(cur.trim());
      let left = Math.round(clamp(k) * str.length);
      lines.forEach((ln, i) => {
        const full = out[i] || '';
        const s = full.slice(0, Math.max(0, left)); left -= full.length + 1;
        set(ln, { text: s + (k > 0 && k < 1 && left < 0 && left > -full.length - 2 && s.length < full.length ? '▍' : '') });
      });
    },
  };
}

export { easeOut };
