// Visual parts shared by every section of the LLM deep dive: token tiles, number
// vectors, the next-token "?" slot, score bars, the model box, weight grids and
// a small 3-D point projector. Everything is deterministic (hash-based values).
import { el, set, show, move, g, txt, rect, lerp, clamp, mix, hash, p, easeOut, easeBack, C, MONO, SANS } from './engine.js';

export const TILE = ['#5eead4', '#7dd3fc', '#c084fc', '#fbbf24', '#fb7185', '#4ade80', '#60a5fa', '#fb923c'];
export const Q = '#fbbf24', K = '#38bdf8', V = '#c084fc'; // Query / Key / Value colours
export const SPECIAL = '#f59e0b';

/** Approximate rendered width of a string. */
export const textW = (s, size, mono = false) => s.length * size * (mono ? 0.6 : 0.56);

/** A token tile: rounded chip with text and an optional ID line underneath. */
export function tile(parent, label, o = {}) {
  const size = o.size || 40;
  const color = o.color || TILE[(o.ci ?? 0) % TILE.length];
  const w = o.w || Math.max(size * 1.5, textW(label, size, o.mono) + size * 0.9);
  const h = o.h || size * 1.7;
  const gg = g(parent);
  const glow = rect(gg, -w / 2 - 6, -h / 2 - 6, w + 12, h + 12, { r: h / 2.6 + 6, fill: color, stroke: 'none', attrs: { opacity: 0, filter: 'url(#glowBig)' } });
  const r = rect(gg, -w / 2, -h / 2, w, h, { r: h / 2.6, fill: mix('#0b1621', color, 0.18), stroke: color, sw: 3 });
  const tx = txt(gg, 0, 2, label, { size, weight: 700, fill: o.ink || '#f1f7fa', mono: o.mono });
  const id = txt(gg, 0, h / 2 + size * 0.55, o.id ?? '', { size: size * 0.55, weight: 700, fill: color, mono: true });
  show(id, 0);
  return { g: gg, r, tx, id, glow, w, h, color, label };
}

/** Lay out tiles in a centred row; returns x centres. */
export function rowX(tiles, cx, gap = 16) {
  const total = tiles.reduce((s, t) => s + t.w, 0) + gap * (tiles.length - 1);
  let x = cx - total / 2;
  return tiles.map(t => { const c = x + t.w / 2; x += t.w + gap; return c; });
}

/** Diverging colour for a value in −1..1 (blue ↔ dark ↔ amber). */
export function valColor(v) {
  v = clamp(v, -1, 1);
  return v < 0 ? mix('#13202c', '#3b82f6', -v) : mix('#13202c', '#f59e0b', v);
}
/** Deterministic pseudo-random vector in −1..1. */
export const vecVals = (seed, n) => Array.from({ length: n }, (_, i) => hash(seed * 97.13 + i * 7.31) * 2 - 1);

/** A vector drawn as a strip of coloured cells (horizontal or vertical). */
export function vecStrip(parent, n, o = {}) {
  const cw = o.cw || 26, ch = o.ch || 26, gap = o.gap ?? 4, vert = !!o.vert;
  const gg = g(parent);
  const L = n * (vert ? ch : cw) + (n - 1) * gap;
  const frame = rect(gg, vert ? -cw / 2 - 6 : -L / 2 - 6, vert ? -L / 2 - 6 : -ch / 2 - 6, (vert ? cw : L) + 12, (vert ? L : ch) + 12,
    { r: 10, fill: '#08121b', stroke: o.stroke || '#2b4559', sw: 2 });
  const cells = [], nums = [];
  for (let i = 0; i < n; i++) {
    const x = vert ? -cw / 2 : -L / 2 + i * (cw + gap);
    const y = vert ? -L / 2 + i * (ch + gap) : -ch / 2;
    cells.push(rect(gg, x, y, cw, ch, { r: Math.min(cw, ch) * 0.22, fill: '#13202c', stroke: 'none' }));
    if (o.numbers) nums.push(txt(gg, x + cw / 2, y + ch / 2 + 1, '', { size: o.numSize || ch * 0.42, weight: 700, mono: true, fill: '#eef5f8' }));
  }
  return {
    g: gg, cells, nums, frame, L,
    /** Colour cells from values; k (0..1) reveals cells progressively. */
    setVals(vals, k = 1) {
      cells.forEach((c, i) => {
        const on = clamp(k * n - i);
        set(c, { fill: valColor(vals[i] * on), opacity: 0.35 + 0.65 * on });
        if (nums[i]) set(nums[i], { text: on > 0.5 ? (vals[i] < 0 ? '−' : '') + Math.abs(vals[i]).toFixed(1) : '' });
      });
    },
  };
}

/** The glowing next-token slot: dashed rounded box with a pulsing "?". */
export function qSlot(parent, o = {}) {
  const size = o.size || 40;
  const w = o.w || size * 2.2, h = size * 1.7;
  const gg = g(parent);
  const halo = rect(gg, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, { r: h / 2.6 + 8, fill: C.teal, stroke: 'none', attrs: { opacity: 0.15, filter: 'url(#glowBig)' } });
  const box = rect(gg, -w / 2, -h / 2, w, h, { r: h / 2.6, fill: '#0a1f22', stroke: C.teal, sw: 3, attrs: { 'stroke-dasharray': '10 8' } });
  const q = txt(gg, 0, 3, '?', { size: size * 1.05, weight: 800, fill: C.teal });
  return {
    g: gg, w, h,
    pulse(t) {
      const k = 0.5 + 0.5 * Math.sin(t * 3.2);
      set(halo, { opacity: 0.1 + 0.25 * k });
      set(box, { 'stroke-dashoffset': -t * 30 });
      set(q, { opacity: 0.65 + 0.35 * k });
    },
  };
}

/** Candidate score bars: [{label, v}] stacked vertically. */
export function scoreBars(parent, items, o = {}) {
  const gg = g(parent);
  const bw = o.w || 360, bh = o.h || 46, gap = o.gap || 16, lw = o.lw || 150;
  const rows = items.map((it, i) => {
    const y = i * (bh + gap);
    const lab = txt(gg, lw - 20, y + bh / 2, it.label, { size: o.size || 32, weight: 700, anchor: 'end', mono: o.mono });
    rect(gg, lw, y, bw, bh, { r: 10, fill: '#122230', stroke: 'none' });
    const bar = rect(gg, lw, y, 0, bh, { r: 10, fill: it.color || C.teal, stroke: 'none' });
    const pct = txt(gg, lw + 14, y + bh / 2 + 1, '', { size: (o.size || 32) * 0.8, weight: 800, anchor: 'start', mono: true, fill: '#04121a' });
    return { lab, bar, pct, it, y };
  });
  return {
    g: gg, rows,
    /** k grows the bars; sel highlights one row (index) with strength s. */
    set(k, sel = -1, s = 0, vals = null) {
      rows.forEach((r, i) => {
        const v = vals ? vals[i] : r.it.v;
        const w = bw * v * clamp(k);
        set(r.bar, { width: Math.max(0, w), opacity: sel < 0 ? 1 : lerp(1, i === sel ? 1 : 0.3, s) });
        set(r.pct, { text: k > 0.6 ? `${Math.round(v * 100)}%` : '', x: lw + Math.max(14, Math.min(w - 90, w + 14)), fill: w > 110 ? '#04121a' : '#cfe3ea' });
        set(r.lab, { fill: i === sel && s > 0.5 ? C.teal : C.ink });
      });
    },
  };
}

/** The language-model box: a rounded case with a small live neural network inside
 *  (columns of nodes, every node wired to the next column), so every "model" on screen
 *  reads as the same kind of network as Part 02. */
export function modelBox(parent, w = 360, h = 300, o = {}) {
  const gg = g(parent);
  const col = o.color || C.teal;
  const glow = rect(gg, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, { r: 34, fill: col, stroke: 'none', attrs: { opacity: 0.12, filter: 'url(#glowBig)' } });
  rect(gg, -w / 2, -h / 2, w, h, { r: Math.min(28, h / 4), fill: '#0b1a26', stroke: col, sw: 4 });
  const nc = Math.max(3, Math.min(5, Math.round(w / 85)));
  const nr = Math.max(2, Math.min(5, Math.round(h / 58)));
  const padX = w * 0.16, padY = h * 0.17;
  const nodeR = Math.max(4, Math.min(w, h) / 24);
  const cx = c => -w / 2 + padX + c * (w - 2 * padX) / (nc - 1);
  const cy = (c, r) => { const n = c === 0 || c === nc - 1 ? Math.max(2, nr - 1) : nr; return { n, y: n === 1 ? 0 : -h / 2 + padY + (r + (nr - n) / 2) * (h - 2 * padY) / (nr - 1) }; };
  const cols = Array.from({ length: nc }, (_, c) => { const n = cy(c, 0).n; return Array.from({ length: n }, (_, r) => ({ x: cx(c), y: cy(c, r).y })); });
  const edges = [];
  const eg = g(gg);
  for (let c = 0; c < nc - 1; c++) cols[c].forEach((a1, i) => cols[c + 1].forEach((b1, j) => {
    edges.push({ el: el('line', { x1: a1.x, y1: a1.y, x2: b1.x, y2: b1.y, stroke: col, 'stroke-width': Math.max(1, nodeR / 4), opacity: 0.22 }, eg), c, a: a1, b: b1, k: edges.length });
  }));
  const pulses = edges.filter((_, k) => k % 3 === 1).map(e => ({ e, d: el('circle', { r: Math.max(2, nodeR * 0.45), fill: '#e6fffb', opacity: 0 }, gg) }));
  const nodes = [];
  cols.forEach((cl, c) => cl.forEach(n => {
    const ring = el('circle', { cx: n.x, cy: n.y, r: nodeR, fill: '#0c1f2a', stroke: col, 'stroke-width': Math.max(1.5, nodeR / 3.5) }, gg);
    const core = el('circle', { cx: n.x, cy: n.y, r: nodeR * 0.6, fill: col, opacity: 0.2 }, gg);
    nodes.push({ ring, core, c });
  }));
  const label = txt(gg, 0, h / 2 + 44, o.label || '', { size: 30, weight: 800, fill: col, ls: '0.12em' });
  return {
    g: gg, layers: nodes.map(n => n.core), glow, label, w, h,
    /** Activity wave travelling through the network (left→right when dir>0). */
    think(t, amt = 1, dir = 1) {
      nodes.forEach((n, i) => {
        const ph = dir > 0 ? n.c : nc - 1 - n.c;
        const k = 0.5 + 0.5 * Math.sin(t * 5 - ph * 1.1 + i * 0.37);
        set(n.core, { opacity: 0.15 + 0.85 * k * amt });
      });
      edges.forEach(e => {
        const ph = dir > 0 ? e.c : nc - 2 - e.c;
        const k = 0.5 + 0.5 * Math.sin(t * 5 - ph * 1.1 - 0.5 + e.k * 0.21);
        set(e.el, { opacity: 0.12 + 0.4 * k * amt });
      });
      pulses.forEach(({ e, d }, i) => {
        const f = ((t * 0.9 + hash(i * 1.7)) % 1);
        const ff = dir > 0 ? f : 1 - f;
        set(d, { cx: lerp(e.a.x, e.b.x, ff), cy: lerp(e.a.y, e.b.y, ff), opacity: amt * Math.sin(Math.PI * f) * 0.9 });
      });
      set(glow, { opacity: 0.1 + 0.18 * amt * (0.5 + 0.5 * Math.sin(t * 3)) });
    },
  };
}

/** Weight grid (rows × cols of small cells) — a learned matrix. */
export function weightGrid(parent, rows, cols, seed, o = {}) {
  const cs = o.cs || 22, gap = o.gap ?? 3;
  const gg = g(parent);
  const W2 = cols * cs + (cols - 1) * gap, H2 = rows * cs + (rows - 1) * gap;
  rect(gg, -W2 / 2 - 8, -H2 / 2 - 8, W2 + 16, H2 + 16, { r: 10, fill: '#0a141d', stroke: o.stroke || '#3b5568', sw: 2 });
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const v = hash(seed * 31.7 + r * 5.1 + c * 1.9) * 2 - 1;
    cells.push({ el: rect(gg, -W2 / 2 + c * (cs + gap), -H2 / 2 + r * (cs + gap), cs, cs, { r: 4, fill: valColor(v), stroke: 'none' }), v, r, c });
  }
  return {
    g: gg, cells, W: W2, H: H2,
    /** Nudge every cell a little (training): amount and time give a deterministic shimmer. */
    nudge(t, amt) {
      cells.forEach((cc, i) => set(cc.el, { fill: valColor(cc.v + amt * 0.35 * Math.sin(t * 2.3 + i * 1.7)) }));
    },
  };
}

/** Project a 3-D point with a yaw/pitch camera into screen space. */
export function proj(x, y, z, yaw, pitch, s = 1, cx = 960, cy = 540, dist = 1800) {
  const cy1 = Math.cos(yaw), sy1 = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = x * cy1 + z * sy1, z1 = -x * sy1 + z * cy1;
  const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
  const f = dist / (dist + z2);
  return { x: cx + x1 * f * s, y: cy - y2 * f * s, f, z: z2 };
}

/** A soft label pill (small caption on screen). */
export function pill(parent, label, o = {}) {
  const size = o.size || 26;
  const w = o.w || textW(label, size) + size * 1.4;
  const h = size * 1.75;
  const gg = g(parent);
  const r = rect(gg, -w / 2, -h / 2, w, h, { r: h / 2, fill: o.fill || '#0c1b27', stroke: o.color || '#35546a', sw: 2 });
  const tx = txt(gg, 0, 2, label, { size, weight: o.weight || 700, fill: o.ink || o.color || C.ink, mono: o.mono });
  return { g: gg, r, tx, w, h };
}

/** Big icon glyphs drawn with paths (no emoji fonts needed). */
export function icon(parent, kind, s = 1, color = C.ink) {
  const gg = g(parent);
  const sw = 6 / s;
  const P = (d, extra = {}) => el('path', { d, fill: 'none', stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra }, gg);
  if (kind === 'cloud') {
    P('M -46 20 Q -70 20 -66 -2 Q -62 -22 -40 -18 Q -32 -46 -2 -44 Q 28 -42 32 -16 Q 62 -18 62 6 Q 62 22 40 22 Z');
  } else if (kind === 'rain') {
    P('M -46 4 Q -70 4 -66 -18 Q -62 -38 -40 -34 Q -32 -62 -2 -60 Q 28 -58 32 -32 Q 62 -34 62 -10 Q 62 6 40 6 Z');
    for (let i = 0; i < 4; i++) P(`M ${-34 + i * 22} 22 L ${-42 + i * 22} 44`);
  } else if (kind === 'search') {
    el('circle', { cx: -8, cy: -8, r: 30, fill: 'none', stroke: color, 'stroke-width': sw }, gg);
    P('M 14 14 L 44 44');
  } else if (kind === 'calendar') {
    P('M -40 -30 L 40 -30 L 40 40 L -40 40 Z'); P('M -40 -10 L 40 -10'); P('M -20 -44 L -20 -22'); P('M 20 -44 L 20 -22');
  } else if (kind === 'globe') {
    el('circle', { r: 42, fill: 'none', stroke: color, 'stroke-width': sw }, gg);
    P('M -42 0 L 42 0'); P('M 0 -42 Q -30 0 0 42'); P('M 0 -42 Q 30 0 0 42');
  } else if (kind === 'lock') {
    P('M -30 -6 L 30 -6 L 30 40 L -30 40 Z'); P('M -18 -6 L -18 -24 Q -18 -42 0 -42 Q 18 -42 18 -24 L 18 -6');
  } else if (kind === 'book') {
    P('M 0 -34 Q -24 -44 -50 -36 L -50 36 Q -24 28 0 38 Q 24 28 50 36 L 50 -36 Q 24 -44 0 -34 Z'); P('M 0 -34 L 0 38');
  } else if (kind === 'check') {
    P('M -30 0 L -8 22 L 32 -22');
  } else if (kind === 'cross') {
    P('M -26 -26 L 26 26'); P('M 26 -26 L -26 26');
  } else if (kind === 'thumb') {
    P('M -34 0 L -34 40 L -14 40 L -14 0 Z'); P('M -14 2 L 2 -30 Q 12 -40 18 -26 L 12 -6 L 36 -6 Q 46 -4 42 8 L 34 34 Q 30 40 22 40 L -14 40');
  } else if (kind === 'wifiOff') {
    P('M -44 -10 Q 0 -46 44 -10'); P('M -28 6 Q 0 -18 28 6'); P('M -12 22 Q 0 12 12 22'); el('circle', { cy: 36, r: 5, fill: color }, gg);
    P('M -40 -40 L 40 44', { stroke: C.red });
  } else if (kind === 'gear') {
    el('circle', { r: 18, fill: 'none', stroke: color, 'stroke-width': sw }, gg);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P(`M ${Math.cos(a) * 30} ${Math.sin(a) * 30} L ${Math.cos(a) * 44} ${Math.sin(a) * 44}`); }
    el('circle', { r: 32, fill: 'none', stroke: color, 'stroke-width': sw }, gg);
  } else if (kind === 'chat') {
    P('M -48 -32 L 48 -32 L 48 22 L -6 22 L -26 42 L -24 22 L -48 22 Z');
  } else if (kind === 'doc') {
    P('M -32 -44 L 18 -44 L 36 -26 L 36 44 L -32 44 Z'); P('M 18 -44 L 18 -26 L 36 -26');
    for (let i = 0; i < 4; i++) P(`M -20 ${-14 + i * 16} L ${i === 3 ? 6 : 24} ${-14 + i * 16}`);
  } else if (kind === 'code') {
    P('M -18 -30 L -46 0 L -18 30'); P('M 18 -30 L 46 0 L 18 30'); P('M 8 -40 L -8 40');
  } else if (kind === 'like') {
    P('M -34 0 L -34 40 L -14 40 L -14 0 Z'); P('M -14 2 L 2 -30 Q 12 -40 18 -26 L 12 -6 L 36 -6 Q 46 -4 42 8 L 34 34 Q 30 40 22 40 L -14 40');
  }
  return gg;
}

export { SANS, MONO };

/** A lock badge that snaps shut: round badge, shackle drops closed, a ripple ring on the click.
 *  update(t, t0): animate relative to the lock moment t0 (badge pops in at t0-0.3, clicks at t0+0.25). */
export function lockBadge(parent, o = {}) {
  const color = o.color || C.amber, r = o.r || 34;
  const gg = g(parent);
  const ripple = el('circle', { r, fill: 'none', stroke: color, 'stroke-width': 4 }, gg);
  const halo = el('circle', { r: r + 8, fill: color, opacity: 0.18, filter: 'url(#glowBig)' }, gg);
  el('circle', { r, fill: '#141008', stroke: color, 'stroke-width': 3 }, gg);
  const s = r / 34;
  const shackle = el('path', { d: `M ${-9 * s} ${-2 * s} L ${-9 * s} ${-11 * s} Q ${-9 * s} ${-21 * s} 0 ${-21 * s} Q ${9 * s} ${-21 * s} ${9 * s} ${-11 * s} L ${9 * s} ${-2 * s}`, fill: 'none', stroke: color, 'stroke-width': 4 * s, 'stroke-linecap': 'round' }, gg);
  rect(gg, -14 * s, -4 * s, 28 * s, 22 * s, { r: 4 * s, fill: color, stroke: 'none' });
  el('circle', { cy: 6 * s, r: 3 * s, fill: '#141008' }, gg);
  show(gg, 0);
  return {
    g: gg,
    update(t, t0, x, y, sc = 1) {
      const pop = p(t, t0 - 0.3, 0.5, easeBack);
      const click = p(t, t0 + 0.1, 0.25);
      set(shackle, { transform: `translate(0 ${(1 - click) * -9 * s})` });
      const rk = p(t, t0 + 0.3, 0.8, easeOut);
      set(ripple, { r: r + rk * r * 1.6, opacity: (1 - rk) * (rk > 0 ? 0.9 : 0) });
      set(halo, { opacity: 0.12 + 0.2 * (1 - rk) * (rk > 0 ? 1 : 0) });
      set(gg, { transform: `translate(${x} ${y}) scale(${Math.max(0.01, pop * sc * (1 + 0.12 * Math.sin(Math.PI * clamp(rk))))})` });
      show(gg, clamp(pop * 1.5));
    },
  };
}
