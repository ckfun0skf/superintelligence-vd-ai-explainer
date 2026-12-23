// Flat overlay parts for Deep Dive 05: word-measured text, a generic chat window, a phone, counters and bars.
import { el, set, show, move, g, txt, rect, lerp, clamp, mix, p, easeOut, easeBack, C, SANS, MONO } from './engine.js';

export const AMBER = '#ffb52e';
const ctx = document.createElement('canvas').getContext('2d');
export const measure = (s, size, weight = 600, mono = false) => { ctx.font = `${weight} ${size}px ${mono ? MONO : SANS}`; return ctx.measureText(s).width; };
/** Word positions for wrapped text: [{w, x, y, width}], plus the block size. */
export function layout(str, size, maxW, weight = 600, lh = 1.32) {
  const sp = measure(' ', size, weight), out = []; let x = 0, line = 0, W = 0;
  for (const w of str.split(' ')) { const ww = measure(w, size, weight); if (x > 0 && x + ww > maxW) { x = 0; line++; } out.push({ w, x, y: line * size * lh, width: ww }); x += ww + sp; W = Math.max(W, x - sp); }
  return { words: out, w: W, h: (line + 1) * size * lh, lines: line + 1 };
}
export const comma = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

let clipN = 0;
export function clip(parent, x, y, w, h, r = 0) {
  const id = `cw-clip-${clipN++}`, cp = el('clipPath', { id }, parent);
  el('rect', { x, y, width: w, height: h, rx: r }, cp);
  return el('g', { 'clip-path': `url(#${id})` }, parent);
}

/** Generic, unbranded chat. msgs: [{me, t, hl:[words]}]. Origin = window centre.
 *  frame({pop:i=>0..1, type:i=>0..1, scroll, hl:0..1}) */
export function chat(parent, w, h, msgs, o = {}) {
  const gg = g(parent), size = o.size || 32, top = o.phone ? 86 : 70, pad = 30;
  rect(gg, -w / 2, -h / 2, w, h, { r: o.phone ? 54 : 28, fill: '#0b1522', stroke: o.stroke || '#3b5a72', sw: 3, attrs: { filter: 'url(#shadow)' } });
  const body = clip(gg, -w / 2 + 3, -h / 2 + top, w - 6, h - top - (o.phone ? 40 : 14), 18), sc = g(body);
  el('path', { d: `M ${-w / 2 + 2} ${-h / 2 + top} L ${w / 2 - 2} ${-h / 2 + top}`, stroke: '#22384a', 'stroke-width': 2 }, gg);
  if (o.phone) rect(gg, -46, -h / 2 + 18, 92, 20, { r: 10, fill: '#1b2b3a', stroke: 'none' });
  else [0, 1, 2].forEach(i => el('circle', { cx: -w / 2 + 34 + i * 26, cy: -h / 2 + 35, r: 8, fill: '#33495c' }, gg));
  const title = txt(gg, 0, -h / 2 + (o.phone ? 62 : 37), o.title || 'AI chat', { size: 24, weight: 700, fill: '#8fa6b4' });
  let y = -h / 2 + top + 26;
  const M = msgs.map(m => {
    const lay = layout(m.t, size, w * 0.68, 600), bw = lay.w + 52, bh = lay.h + 30, bx = m.me ? w / 2 - pad - bw : -w / 2 + pad;
    const a = g(sc), bub = rect(a, bx, y, bw, bh, { r: 26, fill: m.me ? '#1d3c62' : '#16282f', stroke: m.me ? 'none' : '#2f6f6a', sw: 2 });
    const words = lay.words.map(d => { const n = txt(a, bx + 26 + d.x, y + 15 + d.y + size * 0.66, d.w, { size, weight: 600, anchor: 'start' }); const hot = (m.hl || []).some(q => d.w.toLowerCase().startsWith(q.toLowerCase())); return { n, hot, x: bx + 26 + d.x + d.width / 2, y: y + 15 + d.y + size * 0.66, w: d.width }; });
    const dots = m.me ? null : [0, 1, 2].map(i => el('circle', { cx: bx + 34 + i * 24, cy: y + bh / 2, r: 7, fill: C.teal }, a));
    const r = { a, bub, words, bx, y, bw, bh, me: m.me, dots }; y += bh + 22; return r;
  });
  const viewH = h - top - (o.phone ? 40 : 14) - 40;
  return {
    g: gg, M, title, w, h, sc,
    /** Scroll that puts message i at the bottom of the view (never scrolls past the first). */
    to: i => Math.max(0, M[i].y + M[i].bh - (-h / 2 + top + 26) - viewH),
    frame(f) {
      const s = f.scroll || 0; move(sc, 0, -s);
      M.forEach((m, i) => {
        const k = f.pop ? f.pop(i) : 1, vy = m.y - s; const on = k > 0.002 && vy < h / 2 && vy + m.bh > -h / 2; set(m.a, { display: on ? 'inline' : 'none' }); if (!on) return;
        show(m.a, clamp(k * 1.4)); set(m.a, { transform: `translate(0 ${(1 - clamp(k)) * 34})` });
        const ty = f.type ? f.type(i) : 1, n = Math.ceil(ty * m.words.length - 0.001);
        m.words.forEach((q, j) => { show(q.n, j < n ? 1 : 0); set(q.n, { fill: q.hot ? mix('#eef5f8', AMBER, f.hl ?? 0) : '#eef5f8' }); });
        if (m.dots) m.dots.forEach((d, j) => show(d, ty <= 0 ? 0.35 + 0.65 * Math.max(0, Math.sin((f.t || 0) * 7 - j * 0.9)) : 0));
      });
    },
    /** Centre of word j of message i in the chat's own coordinates. */
    at(i, j, s = 0) { const q = M[i].words[j]; return { x: q.x, y: q.y - s }; },
    word(i, w0) { return M[i].words.findIndex(q => q.n.textContent.toLowerCase().startsWith(w0.toLowerCase())); },
  };
}

/** A thread of amber light in the overlay. */
export function thread(parent, color = AMBER, w = 5) {
  const h = el('path', { fill: 'none', stroke: color, 'stroke-width': w * 3.4, 'stroke-linecap': 'round', opacity: 0.2 }, parent), a = el('path', { fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, parent), tip = el('circle', { r: w * 2, fill: '#fff3d6', filter: 'url(#glow)' }, parent);
  return { set(pts, k0, k1, op = 1) {
    // pts: cubic bezier [p0,p1,p2,p3]; the part k0..k1 is drawn
    const B = u => { const q = 1 - u; return [0, 1].map(i => q * q * q * pts[0][i] + 3 * q * q * u * pts[1][i] + 3 * q * u * u * pts[2][i] + u * u * u * pts[3][i]); };
    const on = op > 0.004 && k1 - k0 > 0.003; for (const n of [h, a, tip]) set(n, { visibility: on ? 'visible' : 'hidden' }); if (!on) return;
    let d = ''; for (let i = 0; i <= 36; i++) { const [x, y] = B(lerp(k0, k1, i / 36)); d += `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)} `; }
    set(h, { d, opacity: 0.2 * op }); set(a, { d, opacity: op }); const e = B(k1); set(tip, { cx: e[0], cy: e[1], opacity: op * (k1 < 0.999 ? 1 : 0.6) });
  } };
}

/** Big number with a small label under it. */
export function counter(parent, x, y, o = {}) {
  const gg = g(parent), n = txt(gg, 0, 0, '', { size: o.size || 92, weight: 800, mono: true, fill: o.color || C.ink, anchor: o.anchor || 'middle' }), l = txt(gg, 0, (o.size || 92) * 0.78, o.label || '', { size: (o.size || 92) * 0.3, weight: 700, fill: C.dim, anchor: o.anchor || 'middle' });
  n.setAttribute('stroke', '#04070d'); n.setAttribute('stroke-width', 8); n.setAttribute('paint-order', 'stroke'); l.setAttribute('stroke', '#04070d'); l.setAttribute('stroke-width', 6); l.setAttribute('paint-order', 'stroke');
  return { g: gg, n, l, set(v, k = 1, s = 1, X = x, Y = y) { set(n, { text: typeof v === 'number' ? comma(v) : v }); move(gg, X, Y, s); show(gg, k); } };
}
/** Plain label with a dark outline, readable over the 3-D picture. */
export function tag(parent, str, size = 34, color = C.ink, o = {}) {
  const n = txt(parent, 0, 0, str, { size, weight: o.weight || 700, fill: color, mono: o.mono, anchor: o.anchor, ls: o.ls });
  n.setAttribute('stroke', '#04070d'); n.setAttribute('stroke-width', o.sw ?? size * 0.2); n.setAttribute('paint-order', 'stroke'); n.setAttribute('stroke-linejoin', 'round');
  return { n, set(x, y, k = 1, s = 1, text) { move(n, x, y, s); show(n, k); if (text !== undefined) set(n, { text }); }, color(c) { set(n, { fill: c }); } };
}
/** Vertical odds bars: items [{label,color}] ; set(vals 0..1, k) */
export function odds(parent, items, o = {}) {
  const gg = g(parent), bw = o.bw || 150, gap = o.gap || 70, H = o.H || 420, tot = items.length * bw + (items.length - 1) * gap;
  const B = items.map((it, i) => { const x = -tot / 2 + i * (bw + gap); rect(gg, x, -H, bw, H, { r: 16, fill: '#0d1a27', stroke: '#24384a', sw: 2 }); const b = rect(gg, x, 0, bw, 0, { r: 14, fill: it.color, stroke: 'none' }); const v = txt(gg, x + bw / 2, 0, '', { size: o.size || 46, weight: 800, mono: true }); const l = txt(gg, x + bw / 2, 44, it.label, { size: (o.size || 46) * 0.8, weight: 700, fill: it.color }); return { b, v, l }; });
  return { g: gg, B, H, set(vals, k = 1, lab) { vals.forEach((q, i) => { const h = Math.max(4, H * q * k / (o.max || 0.7)); set(B[i].b, { y: -h, height: h }); set(B[i].v, { y: -h - 34, text: lab ? lab(q, i) : `${Math.round(q * 100)}%` }); }); } };
}
export function wipe(n, k) { show(n, k); }
export { easeOut, easeBack, p };
