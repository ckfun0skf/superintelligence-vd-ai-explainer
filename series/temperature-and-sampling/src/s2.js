// Section 2 — Scores, not answers: one logit for every token in the vocabulary.
import { el, set, show, move, g, txt, rect, draw, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { tile, rowX, qSlot, modelBox, pill, icon } from './kit.js';
import { TOP, TAIL } from './model.js';

export function createS2(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    surprise: a('Here is the surprise'), never: a('The neural network never'), says: a('says "the next word'), gives: a('What it gives back'), every: a('a score for every'),
    many: a('How many tokens'), gpt: a('For an open model'), exact: a('to be exact'), everyOne: a('Every one of them'), everyTime: a('every single time'),
    forCat: a('For "The cat sat'), top: a('the top scores'), mat: a('"Mat" scores'), sofa: a('"Sofa"'), floor: a('"Floor"'), rug: a('"Rug"'),
    far: a('And far below'), crowd: a('a huge crowd'), hundreds: a('hundreds of thousands'), banana: a('like "banana"'), seventeen: a('"seventeen"'), half: a('or half a word'),
    raw: a('These raw scores'), logits: a('called logits'), notYet: a('They are not chances'), negative: a('They can even be negative'), compared: a('A score only means'), others: a('compared with the others'),
    end: cue.duration,
  };

  // ---------- phase A: the model sprays scores ----------
  const A = g(root);
  const model = modelBox(A, 380, 300, { label: 'NEURAL NETWORK' });
  move(model.g, 470, 540);
  const bub = g(A);
  rect(bub, -230, -50, 460, 100, { r: 30, fill: '#0f2530', stroke: C.ink, sw: 3 });
  el('path', { d: 'M -40 48 L -70 90 L 10 48 Z', fill: '#0f2530', stroke: C.ink, 'stroke-width': 3 }, bub);
  rect(bub, -42, 44, 56, 8, { r: 0, fill: '#0f2530', stroke: 'none' });
  txt(bub, 0, 2, '"the next word is mat"', { size: 32, weight: 700 });
  const bubX = icon(bub, 'cross', 1.6, C.red);
  const FAN = g(A);
  const NF = 70;
  const fan = Array.from({ length: NF }, (_, i) => {
    const h = 30 + 220 * Math.pow(hash(i * 2.3 + 4), 4);
    return { el: rect(FAN, -3, -h, 6, h, { r: 2, fill: i < 4 ? TOP[i].color : mix('#64748b', '#94a3b8', hash(i)), stroke: 'none' }), h, i };
  });
  const counter = g(A);
  txt(counter, 0, -66, 'scores produced', { size: 28, weight: 700, fill: C.dim });
  const cnt = txt(counter, 0, 20, '0', { size: 84, weight: 800, fill: C.teal, mono: true });
  const gptTag = pill(counter, 'gpt-oss · vocabulary', { size: 24, color: C.cyan });
  const everyRing = el('rect', { x: 0, y: 0, width: 10, height: 10, rx: 20, fill: 'none', stroke: C.teal, 'stroke-width': 4 }, A);

  // ---------- phase B: the score chart ----------
  const B = g(root);
  const ZERO = 590, SC = 36; // y of zero line, px per point
  const words = ['The', 'cat', 'sat', 'on', 'the'].map((w, i) => tile(B, w, { size: 34, ci: i }));
  const slot = qSlot(B, { size: 34 });
  const axis = el('line', { x1: 200, y1: ZERO, x2: 1840, y2: ZERO, stroke: '#4b6578', 'stroke-width': 3 }, B);
  const zeroLab = txt(B, 180, ZERO, '0', { size: 26, weight: 700, fill: C.dim, anchor: 'end', mono: true });
  const yAx = el('line', { x1: 200, y1: ZERO - 230, x2: 200, y2: ZERO + 440, stroke: '#4b6578', 'stroke-width': 2, 'stroke-dasharray': '6 8' }, B);
  const yLab = txt(B, 200, ZERO - 262, 'score', { size: 26, weight: 800, fill: C.dim });
  const BX = [380, 560, 740, 920];
  const bars = TOP.map((tk, i) => {
    const gg = g(B);
    const bar = rect(gg, -62, 0, 124, 0, { r: 10, fill: tk.color, stroke: 'none' });
    const val = txt(gg, 0, 0, tk.s.toFixed(1), { size: 36, weight: 800, fill: tk.color, mono: true });
    const lab = txt(gg, 0, ZERO + 40, tk.label, { size: 34, weight: 800, fill: C.ink });
    move(gg, BX[i], 0);
    return { g: gg, bar, val, lab };
  });
  // the crowd: three tiers of very negative scores
  const CR = g(B);
  const NC = 150;
  const crowdBars = Array.from({ length: NC }, (_, i) => {
    const tier = i < 8 ? 0 : i < 34 ? 1 : 2;
    const s = TAIL[tier][1] + (hash(i * 1.37) - 0.5) * (tier === 2 ? 1.6 : 1.0);
    const x = 1060 + (i / NC) * 760;
    return { el: rect(CR, x, ZERO, 3.2, 0, { r: 1, fill: mix('#475569', '#94a3b8', hash(i * 7.7)), stroke: 'none' }), h: -s * SC, i };
  });
  const crowdLab = txt(B, 1440, ZERO - 40, '201,084 other tokens', { size: 30, weight: 800, fill: '#94a3b8' });
  // a real fragment: "ござ", the first half of ございます — a token can be half a word
  const odd = [['banana', 1180, 800], ['seventeen', 1430, 930], ['ござ', 1680, 1000]].map(([s, x, y]) => {
    const cjk = /[\u3040-\u30ff\u4e00-\u9fff]/.test(s);
    const pl = pill(B, s, cjk ? { size: 34, color: '#cbd5e1', w: s.length * 34 + 40 } : { size: 26, color: '#94a3b8' });
    return { pl, x, y };
  });
  const logitTag = pill(B, 'logits = raw scores', { size: 34, color: C.amber, weight: 800 });
  const notPct = g(B);
  txt(notPct, 0, 0, '%', { size: 90, weight: 800, fill: C.dim });
  const notPctX = icon(notPct, 'cross', 1.2, C.red);
  const negRing = el('rect', { x: 1040, y: ZERO + 8, width: 800, height: 470, rx: 24, fill: 'none', stroke: C.red, 'stroke-width': 4, 'stroke-dasharray': '12 10' }, B);
  const negLab = txt(B, 1440, ZERO + 490, 'below zero', { size: 30, weight: 800, fill: C.red });
  const gapG = g(B);
  const gapLine = el('path', { d: '', fill: 'none', stroke: C.ink, 'stroke-width': 3 }, gapG);
  const gapTx = txt(gapG, 0, 0, '1.1 apart', { size: 30, weight: 800, fill: C.ink });

  return function update(t) {
    const pA = vis(t, 0, T.forCat - 0.2, 0.6, 0.6);
    show(A, pA);
    if (pA > 0) {
      // the network starts centre stage, then steps left to make room for its scores
      const mx = lerp(960, 470, p(t, T.gives - 0.4, 1.1, easeIO));
      move(model.g, mx, 540);
      model.think(t, 0.4 + 0.6 * vis(t, T.gives - 0.3, T.forCat, 0.4, 0.5), 1);
      const bk = vis(t, T.never - 0.3, T.gives + 0.3, 0.5, 0.4);
      move(bub, mx + 50, 250 - (1 - p(t, T.never - 0.3, 0.6, easeBack)) * 30); show(bub, bk);
      show(bubX, p(t, T.says + 1.4, 0.3)); move(bubX, 0, 0, 1.6 * p(t, T.says + 1.4, 0.4, easeBack) + 0.01);
      // fan of score bars flies out of the model and lines up into a ribbon
      const fk0 = T.every;
      fan.forEach(f => {
        const k = p(t, fk0 + f.i * 0.025, 1.2, easeOut);
        const ang = ((f.i / NF) - 0.5) * 1.6;
        const fx = mx + 190 + Math.cos(ang) * 260 * k, fy = 540 + Math.sin(ang) * 260 * k;
        const line = p(t, T.many - 0.5, 1.4, easeIO);
        const rx = 780 + f.i * 15.5;
        const x = lerp(fx, rx, line), y = lerp(fy, 760, line);
        const hh = lerp(30 + f.h * 0.3, f.h * 0.8, line) * (1 + 0.25 * vis(t, T.everyTime - 0.2, T.everyTime + 0.8, 0.15, 0.4) * Math.sin(f.i));
        set(f.el, { transform: `translate(${x} ${y}) rotate(${lerp((ang * 180) / Math.PI + 90, 0, line)})`, height: hh, y: -hh });
        // a soft scan of light sweeps the ribbon (no sideways jitter)
        const ph = ((t - T.many) * 0.45) % 1.3 - 0.15, d = f.i / NF - ph;
        const scan = (t > T.many ? Math.exp(-(d * d) / 0.004) : 0) * line;
        show(f.el, k * (f.i < 4 ? 1 : lerp(0.85, 0.6, line) + 0.4 * scan));
      });
      // counter
      move(counter, 1300, 300); show(counter, p(t, T.many - 0.2, 0.5));
      const ck = p(t, T.gpt + 0.8, T.exact + 0.6 - T.gpt - 0.8, easeOut);
      set(cnt, { text: Math.round(201088 * ck).toLocaleString('en-US') });
      move(gptTag.g, 0, 100); show(gptTag.g, p(t, T.gpt, 0.4));
      // "every one of them ... every single time": a ring sweeps the ribbon
      const rk = vis(t, T.everyOne, T.forCat - 0.3, 0.3, 0.4);
      set(everyRing, { x: 760, y: 500, width: 1110, height: 290, opacity: rk * (0.5 + 0.5 * Math.sin(t * 6)) });
    }

    const pB = p(t, T.forCat - 0.3, 0.7);
    show(B, pB);
    if (pB > 0) {
      const xs = rowX([...words, slot], 960, 12);
      words.forEach((w, i) => { move(w.g, xs[i], 150 + (1 - p(t, T.forCat + i * 0.12, 0.4)) * 20); show(w.g, p(t, T.forCat + i * 0.12, 0.4)); });
      slot.pulse(t); move(slot.g, xs[5], 150); show(slot.g, p(t, T.forCat + 0.7, 0.4));
      const ax = p(t, T.top - 0.2, 0.6);
      draw(axis, ax); show(zeroLab, ax); draw(yAx, ax); show(yLab, ax);
      const at = [T.mat, T.sofa, T.floor, T.rug];
      bars.forEach((b, i) => {
        const k = p(t, at[i] - 0.1, 0.7, easeBack);
        const h = TOP[i].s * SC * k;
        set(b.bar, { y: ZERO - h, height: Math.max(0, h) });
        set(b.val, { y: ZERO - h - 30, opacity: i === 1 ? 1 - p(t, T.compared + 0.4, 0.4) : 1 });
        show(b.g, clamp(k * 3));
        set(b.bar, { opacity: 1 - 0.0 * k });
      });
      // the crowd hangs below zero
      const ck = p(t, T.far - 0.2, 2.2, easeOut);
      crowdBars.forEach(c => {
        const k = clamp(ck * 1.6 - (c.i / NC) * 0.6);
        const h = c.h * k * (1 + 0.04 * Math.sin(t * 2 + c.i));
        set(c.el, { height: Math.max(0, h) });
      });
      show(CR, ck > 0 ? 1 : 0);
      show(crowdLab, p(t, T.hundreds, 0.5));
      odd.forEach((o, i) => {
        const k = p(t, [T.banana + 0.3, T.seventeen, T.half + 0.3][i], 0.45, easeBack);
        move(o.pl.g, o.x, o.y, Math.max(0.01, k)); show(o.pl.g, clamp(k * 2) * (1 - p(t, T.raw, 0.4)));
      });
      // logits, not chances, can be negative, only relative
      move(logitTag.g, 560, 900, 1 + 0.05 * Math.sin(t * 3)); show(logitTag.g, p(t, T.logits, 0.5, easeBack));
      move(notPct, 880, 890); show(notPct, vis(t, T.notYet, T.negative + 0.2, 0.3, 0.4)); show(notPctX, p(t, T.notYet + 0.6, 0.3));
      const nk = vis(t, T.negative, T.compared + 0.3, 0.3, 0.4);
      show(negRing, nk); show(negLab, 0);
      set(crowdLab, { text: nk > 0.5 ? 'all below zero' : '201,084 other tokens', fill: mix('#94a3b8', C.red, nk) });
      const gk = p(t, T.compared + 0.4, 0.8);
      const y1 = ZERO - 5.0 * SC, y2 = ZERO - 3.9 * SC;
      set(gapLine, { d: `M ${BX[0] + 64} ${y1} L ${BX[1] + 74} ${y1} M ${BX[1] + 64} ${y2} L ${BX[1] + 74} ${y2} M ${BX[1] + 70} ${y1} L ${BX[1] + 70} ${y2}`, 'stroke-dasharray': '6 5' });
      move(gapTx, BX[1] - 10, y1 - 48); show(gapG, gk);
      bars.forEach((b, i) => set(b.bar, { opacity: i < 2 ? 1 : 1 - 0.5 * gk }));
    }
  };
}
