// Section 6 — The temperature dial: divide the scores by T, then softmax.
// Three linked readouts move on their own cues: the dial, the adjusted scores, the wheel.
import { el, set, show, move, g, txt, rect, draw, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, C } from './engine.js';
import { pill } from './kit.js';
import { TOP, probs } from './model.js';
import { wheel, tempGauge, COLORS, LABELS, fmtPct } from './kit4.js';

/** Piecewise track: keys [[start, value, duration], ...] eased one after another. */
const track = keys => t => {
  let v = keys[0][1];
  for (const [at, val, d] of keys) { if (t < at) break; v = lerp(v, val, easeIO(clamp((t - at) / d))); }
  return v;
};

export function createS6(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    sofar: a('So far'), dial: a('But there\'s a dial'), reshapes: a('reshapes them'), called: a("It's called temperature"),
    every: a("Here's everything"), before: a('Before softmax'), divided: a('is divided by'),
    atOne: a('At a temperature of one'), nothing: a('changes nothing'), exactly: a('exactly what we just'),
    n62: a('sixty-two'), n21: a('twenty-one'), n9: a('nine', a('twenty-one')), n5: a('five', a('twenty-one')),
    half: a('Now turn it down'), doubles: a('Dividing by a half'), mat: a('"Mat" goes'), sofa: a('"sofa" from'),
    gap: a('The gap between'), remember: a('and remember'), big: a('big differences'),
    jumps: a('jumps to about'), crowd: a('the crowd at the bottom'),
    further: a('Turn it further'), takes: a('takes almost everything'), greedy: a('basically greedy'),
    up: a('Now turn it up'), shrinks: a('Dividing by a bigger'), spread: a('The gaps shrink'), slices: a('"Sofa", "floor"'),
    noNew: a("doesn't add anything"), same: a('It takes the same'), dominant: a('more dominant'), less: a('or less'),
    formulas: a('If you like formulas'), first: a('First, divide'), then: a('Then apply softmax'), into: a('into chances'),
    end: cue.duration,
  };
  const HOT = 1.3, COLD = 0.2;
  const dialT = track([[0, 1, 1], [T.half + 0.3, 0.5, 1.4], [T.further + 0.2, COLD, 1.6], [T.up + 0.3, HOT, 1.6],
    [T.noNew, 0.35, 2.4], [T.same + 0.2, 1.7, 2.6], [T.less + 0.3, 1.0, 1.6]]);
  const scoreT = track([[0, 1, 1], [T.doubles, 0.5, 1.4], [T.further + 0.5, COLD, 1.6], [T.shrinks, HOT, 1.8],
    [T.noNew + 0.2, 0.35, 2.4], [T.same + 0.4, 1.7, 2.6], [T.less + 0.5, 1.0, 1.6]]);
  const probT = track([[0, 1, 1], [T.jumps - 0.6, 0.5, 1.4], [T.further + 0.8, COLD, 1.8], [T.spread - 0.2, HOT, 1.8],
    [T.noNew + 0.4, 0.35, 2.4], [T.same + 0.6, 1.7, 2.6], [T.less + 0.7, 1.0, 1.6]]);

  // ---------- dial ----------
  const GX = 290, GY = 420;
  const gauge = tempGauge(root, 150);
  const dialHalo = el('circle', { r: 200, fill: 'none', stroke: C.orange, 'stroke-width': 4 }, gauge.g);

  // ---------- adjusted scores ----------
  const SB = g(root);
  const ZERO = 720, CAP = 440, BX = [680, 820, 960, 1100];
  const head = txt(SB, 890, 190, 'SCORES', { size: 28, weight: 800, fill: C.dim, ls: '0.12em' });
  const axis = el('line', { x1: 600, y1: ZERO, x2: 1170, y2: ZERO, stroke: '#4b6578', 'stroke-width': 3 }, SB);
  const bars = TOP.map((tk, i) => {
    const gg = g(SB);
    const bar = rect(gg, -55, 0, 110, 0, { r: 10, fill: tk.color, stroke: 'none' });
    const val = txt(gg, 0, 0, '', { size: 34, weight: 800, fill: tk.color, mono: true });
    txt(gg, 0, 40, tk.label, { size: 30, weight: 800 });
    const div = pill(gg, '÷ 1', { size: 24, color: C.orange, mono: true, w: 100 });
    move(gg, BX[i], ZERO);
    return { g: gg, bar, val, div };
  });
  const gapG = g(SB);
  const gapPath = el('path', { d: '', fill: 'none', stroke: C.amber, 'stroke-width': 4 }, gapG);
  const gapTx = txt(gapG, 0, 0, '', { size: 28, weight: 800, fill: C.amber, anchor: 'end', mono: true });
  const zoom = txt(SB, 890, 900, 'scale zoomed out to fit', { size: 22, weight: 600, fill: C.dim });
  // softmax arrow
  const sm = g(root);
  const smA = el('path', { d: 'M 1180 520 L 1310 520', fill: 'none', stroke: C.amber, 'stroke-width': 6, 'stroke-linecap': 'round' }, sm);
  el('path', { d: 'M 1302 506 L 1324 520 L 1302 534 Z', fill: C.amber }, sm);
  txt(sm, 1245, 480, 'softmax', { size: 26, weight: 800, fill: C.amber, mono: true });
  const smDots = [0, 1, 2].map(() => el('circle', { r: 6, fill: '#fff4d6' }, sm));

  // ---------- the wheel + legend ----------
  const WG = g(root);
  const WX = 1570, WY = 470;
  const wh = wheel(WG, 210, { labelSize: 28 });
  move(wh.g, WX, WY);
  const leg = LABELS.map((l, i) => {
    const gg = g(WG);
    txt(gg, 0, -24, i === 4 ? 'else' : l, { size: 22, weight: 800, fill: COLORS[i] });
    const n = txt(gg, 0, 14, '', { size: 34, weight: 800, fill: C.ink, mono: true });
    const ring = rect(gg, -62, -50, 124, 92, { r: 16, fill: 'none', stroke: COLORS[i], sw: 3 });
    move(gg, WX + (i - 2) * 134, 790);
    return { g: gg, n, ring };
  });
  const greedyP = pill(WG, '≈ greedy decoding', { size: 30, color: C.cyan, weight: 800 });
  // compared-with-mat panel (shows why "sofa, floor, rug get bigger slices" relative to mat)
  const CMP = g(root);
  rect(CMP, -290, -92, 600, 196, { r: 20, fill: '#0b1520', stroke: '#35546a', sw: 2 });
  txt(CMP, 0, -62, 'each slice, compared with mat', { size: 24, weight: 800, fill: C.dim });
  const cmp = [1, 2, 3].map((i, j) => {
    const y = -20 + j * 44;
    txt(CMP, -170, y, LABELS[i], { size: 24, weight: 800, anchor: 'end', fill: COLORS[i] });
    rect(CMP, -150, y - 14, 360, 28, { r: 8, fill: '#122230', stroke: 'none' });
    const b = rect(CMP, -150, y - 14, 0, 28, { r: 8, fill: COLORS[i], stroke: 'none' });
    const v = txt(CMP, 230, y + 1, '', { size: 22, weight: 800, anchor: 'start', mono: true, fill: C.ink });
    return { b, v, i };
  });
  txt(CMP, 210, 82, '= mat', { size: 20, weight: 700, fill: C.teal, anchor: 'end' });
  el('line', { x1: 210, y1: -40, x2: 210, y2: 70, stroke: C.teal, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, CMP);

  // ---------- callouts ----------
  const CB = g(root);
  const cbBox = rect(CB, -230, -46, 460, 92, { r: 20, fill: '#120f0b', stroke: C.orange, sw: 3 });
  const cbL = [0, 1].map(i => txt(CB, -200, 0, '', { size: 32, weight: 800, anchor: 'start', mono: true }));
  const verdict = g(root);
  const vtx = pill(verdict, 'nothing new added', { size: 30, color: C.teal, weight: 800 });
  const vtx2 = pill(verdict, 'favourites: more dominant, or less', { size: 26, color: C.teal, weight: 800 });
  // formula
  const F = g(root);
  const fParts = [['chances = ', C.ink], ['softmax', C.amber], ['( ', C.ink], ['scores ', C.ink], ['÷ T', C.orange], [' )', C.ink]];
  const fT = fParts.map(([s, c]) => el('tspan', { text: s, fill: c }, null));
  const fTx = txt(F, 0, 0, '', { size: 56, weight: 800, mono: true });
  fT.forEach(sp => fTx.appendChild(sp));
  const fBox = rect(F, -600, -64, 1200, 128, { r: 28, fill: 'none', stroke: '#35546a', sw: 3 });
  move(F, 960, 975);

  return function update(t) {
    const Td = dialT(t), Ts = scoreT(t), Tp = probT(t);
    // dial
    const kD = p(t, T.dial, 0.9, easeBack);
    move(gauge.g, lerp(-200, GX, clamp(kD)), GY, Math.max(0.01, lerp(0.7, 1, kD)), lerp(-40, 0, clamp(kD)));
    show(gauge.g, clamp(kD * 2));
    gauge.set(Td);
    set(gauge.needle, { transform: `rotate(${lerp(-120, 120, clamp(Td / 2)) + 0.9 * Math.sin(t * 5.3) + 0.5 * Math.sin(t * 8.1)})` });
    set(gauge.name, { fill: mix(C.orange, '#ffe6c7', vis(t, T.called, T.called + 1.2, 0.2, 0.5)) });
    const hk = vis(t, T.called, T.called + 1.4, 0.2, 0.6);
    set(dialHalo, { r: 170 + 50 * p(t, T.called, 1.2, easeOut), opacity: hk * 0.8 });

    // scores
    const kS = p(t, T.sofar, 0.7);
    show(SB, kS); show(head, kS);
    set(head, { text: t > T.before ? 'SCORES ÷ TEMPERATURE' : 'SCORES' });
    draw(axis, kS);
    const SC = Math.min(40, CAP / (5 / Ts));
    const lift = 18 * vis(t, T.divided - 0.2, T.divided + 1.4, 0.4, 0.6);
    bars.forEach((b, i) => {
      const v = TOP[i].s / Ts;
      const h = v * SC * p(t, T.sofar + i * 0.12, 0.6, easeOut);
      set(b.bar, { y: -h - lift, height: h });
      set(b.val, { y: -h - lift - 28, text: v >= 9.95 ? v.toFixed(0) : v.toFixed(1) });
      const dk = p(t, T.divided + i * 0.15, 0.45, easeBack);
      move(b.div.g, 0, 92 + (1 - dk) * 30); show(b.div.g, clamp(dk * 2));
      set(b.div.tx, { text: `÷ ${Td.toFixed(1)}` });
      // highlight mat & sofa while their arithmetic is spoken
      const hl = i === 0 ? vis(t, T.mat, T.gap + 0.3, 0.3, 0.4) : i === 1 ? vis(t, T.sofa, T.gap + 0.3, 0.3, 0.4) : 0;
      set(b.bar, { opacity: 1 - 0.45 * vis(t, T.mat, T.gap + 0.3, 0.3, 0.4) * (i > 1 ? 1 : 0) });
      set(b.val, { 'font-size': 34 + 10 * hl });
    });
    show(zoom, SC < 39.5 ? 0.8 * p(t, T.further + 1, 0.5) : 0);
    // the mat–sofa gap bracket
    const gk = vis(t, T.gap - 0.1, T.jumps + 1, 0.4, 0.5) + vis(t, T.shrinks + 1.6, T.slices, 0.4, 0.5);
    show(gapG, gk);
    if (gk > 0) {
      const yM = ZERO - 5 / Ts * SC, yS = ZERO - 3.9 / Ts * SC;
      set(gapPath, { d: `M 612 ${yM} L 600 ${yM} L 600 ${yS} L 612 ${yS}` });
      set(gapTx, { x: 588, y: (yM + yS) / 2, text: `gap ${(1.1 / Ts).toFixed(1)}` });
    }

    // softmax arrow + wheel
    show(sm, p(t, T.sofar + 0.8, 0.5));
    // scores keep flowing through softmax into the wheel
    smDots.forEach((d, k) => { const u = (t * 0.9 + k / 3) % 1; set(d, { cx: 1180 + u * 125, cy: 520, opacity: Math.sin(u * Math.PI) }); });
    const kW = p(t, T.sofar + 1.2, 0.8, easeBack);
    move(wh.g, WX, WY, Math.max(0.01, lerp(0.6, 1, kW)));
    show(WG, clamp(kW * 2));
    const pr = probs(Tp);
    wh.set(pr, 0);
    const pulse = [T.n62, T.n21, T.n9, T.n5];
    leg.forEach((l, i) => {
      set(l.n, { text: fmtPct(pr[i]).replace('100%', '≈100%') });
      const hi = i < 4 ? vis(t, pulse[i] - 0.1, pulse[i] + 0.9, 0.2, 0.4)
        : vis(t, T.crowd, T.crowd + 2.5, 0.3, 0.5);
      const hm = i === 0 ? vis(t, T.jumps, T.jumps + 2.2, 0.3, 0.5) + vis(t, T.takes, T.takes + 2, 0.3, 0.5) : 0;
      show(l.ring, Math.max(hi, hm));
      move(l.g, WX + (i - 2) * 134, 790, 1 + 0.12 * Math.max(hi, hm));
      show(l.g, p(t, T.sofar + 1.6 + i * 0.1, 0.4) * (1 - 0.6 * vis(t, T.slices - 0.4, T.same, 0.4, 0.5) * (i === 0 || i === 4 ? 1 : 0)));
    });
    wh.hilite(-1, 0);
    const kG = vis(t, T.greedy - 0.1, T.up, 0.4, 0.4);
    move(greedyP.g, WX, WY - 280, Math.max(0.01, p(t, T.greedy - 0.1, 0.4, easeBack))); show(greedyP.g, kG);

    // compared-with-mat panel
    const kC = vis(t, T.slices - 0.4, T.formulas - 0.2, 0.5, 0.5);
    show(CMP, kC);
    if (kC > 0) {
      move(CMP, WX, 950, Math.max(0.01, p(t, T.slices - 0.4, 0.5, easeBack)));
      cmp.forEach(c => {
        const r = pr[c.i] / pr[0];
        set(c.b, { width: 360 * clamp(r) });
        set(c.v, { text: `${Math.round(r * 100)}%` });
      });
    }

    // arithmetic callout (left, under the dial)
    const kB = vis(t, T.atOne, T.half, 0.4, 0.4) + vis(t, T.mat - 0.1, T.jumps, 0.4, 0.4) + vis(t, T.shrinks, T.spread + 1.5, 0.4, 0.4);
    show(CB, kB);
    if (kB > 0) {
      move(CB, 300, 830);
      let l0 = '', l1 = '';
      if (t < T.half) { l0 = 'mat  5.0 ÷ 1 = 5.0'; l1 = t > T.nothing ? 'no change' : ''; }
      else if (t < T.jumps) { l0 = 'mat  5.0 ÷ 0.5 = 10'; l1 = t > T.sofa ? 'sofa 3.9 ÷ 0.5 = 7.8' : ''; }
      else { l0 = 'mat  5.0 ÷ 1.3 = 3.8'; l1 = t > T.shrinks + 1.2 ? 'sofa 3.9 ÷ 1.3 = 3.0' : ''; }
      set(cbL[0], { text: l0, fill: C.teal }); set(cbL[1], { text: l1, fill: l1 === 'no change' ? C.dim : C.cyan });
      // the box grows to fit the second line
      const on2 = t < T.half ? T.nothing : t < T.jumps ? T.sofa : T.shrinks + 1.2;
      const k2 = p(t, on2, 0.35, easeOut);
      const h = lerp(92, 156, k2);
      set(cbBox, { y: -h / 2, height: h });
      set(cbL[0], { y: lerp(2, -28, k2) }); set(cbL[1], { y: 32, opacity: k2 });
    }

    // verdict, then formula
    const kV = vis(t, T.noNew, T.formulas, 0.4, 0.4);
    move(verdict, 330, 830, Math.max(0.01, p(t, T.noNew, 0.4, easeBack))); show(verdict, kV);
    const sw2 = p(t, T.dominant - 0.1, 0.4);
    show(vtx.g, 1 - sw2); show(vtx2.g, sw2); move(vtx2.g, 0, 0, lerp(0.85, 1, sw2));
    const kF = p(t, T.formulas, 0.6);
    show(F, kF);
    if (kF > 0) {
      const on = [T.formulas + 0.3, T.then + 0.3, T.then + 0.3, T.first + 0.6, T.first + 0.9, T.then + 0.3];
      fT.forEach((sp, i) => set(sp, { 'fill-opacity': 0.12 + 0.88 * p(t, on[i], 0.4) }));
      draw(fBox, p(t, T.formulas, 1));
      // link: ÷T lights the dial, softmax lights the arrow
      set(dialHalo, { r: 190, opacity: Math.max(hk * 0.8, 0.7 * vis(t, T.first + 0.9, T.then, 0.3, 0.4)) });
      set(smA, { 'stroke-width': 6 + 6 * vis(t, T.then + 0.3, T.into + 1, 0.3, 0.4) });
    }
  };
}
