// Section 6 — How the whole thing is trained.
import { el, set, show, move, g, txt, rect, draw, pointOn, dial, p, pl, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { tile, rowX, vecStrip, vecVals, valColor, weightGrid, scoreBars, icon, pill, TILE, Q, K, V, lockBadge } from './kit.js';

export function createS6(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    soFar: a('So far'), who: a('But who decided'), emb: a('the embedding numbers'), qkv: a('or the Query, Key'), noOne: a('No one did'),
    learned: a('They are all learned'), predict: a('predict the next token'),
    take: a('Take a sentence'), sent: a('"The cat sat on the mat."'), hide: a('Hide the last'), reads: a('The model reads'), early: a('Early in training'), tiny: a('only a tiny chance'),
    just: a('Just like in the last'), loss: a('the loss'), sends: a('and sends a correction'), everything: a('But this time the correction'),
    finalS: a('the final scores'), block: a('every Transformer block'), qkvW: a('every Query, Key and Value weight'), rows: a('all the way back to the embedding'),
    batch: a('In practice, the model learns'), nudged: a('the weights are nudged'), including: a('including making "mat"'),
    remark: a('Here is the remarkable'), nobody: a('Nobody tells a Query'), noun: a('"I am a noun"'), ifA: a('If a certain way'), gradients: a('the gradients gradually'), useful: a('Useful patterns emerge'),
    answers: a('And the training text supplies'), every: a('Every position in every'), given: a('given everything before'), oneSent: a('So one sentence holds'), sameTime: a('all of them at the same'),
    multiply: a('Now multiply that'), trillions: a('trained on trillions'), makes: a('The model makes predictions'), batchB: a('batch after batch'), pre: a('This stage is called'),
    notice: a('Notice what changes'), during: a('During pretraining, the embedding'), tokRules: a("The tokenizer's rules"), fixed: a('they were fixed'),
    end: cue.duration,
  };

  // ---------- the pipeline ----------
  const PIPE = g(root);
  const embG = g(PIPE);
  rect(embG, -150, -230, 300, 460, { r: 24, fill: '#0b1722', stroke: C.amber, sw: 3 });
  txt(embG, 0, -264, 'embedding table', { size: 28, weight: 800, fill: C.amber });
  const embRows = Array.from({ length: 9 }, (_, i) => { const v = vecStrip(embG, 8, { cw: 24, ch: 24, gap: 3 }); move(v.g, 0, -190 + i * 48); v.setVals(vecVals(i + 900, 8).map(x => x * 0.6)); return v; });
  const embHL = [1, 2, 3, 4].map(i => rect(embG, -134, -190 + i * 48 - 20, 268, 40, { r: 10, fill: 'none', stroke: C.red, sw: 4 }));
  move(embG, 300, 520);
  const blocks = [0, 1, 2].map(i => {
    const gg = g(PIPE);
    rect(gg, -120, -230, 240, 460, { r: 24, fill: '#140e22', stroke: C.violet, sw: 3 });
    txt(gg, 0, -264, i === 1 ? 'Transformer blocks' : '', { size: 28, weight: 800, fill: C.violet });
    const grids = [Q, K, V].map((c, k) => { const wg = weightGrid(gg, 4, 4, 40 + i * 3 + k, { cs: 16, stroke: c }); move(wg.g, -60 + k * 60, -120); return wg; });
    const qkvLab = txt(gg, 0, -40, 'Q  K  V', { size: 24, weight: 800, fill: C.dim, mono: true });
    const ff = weightGrid(gg, 5, 6, 60 + i, { cs: 18, stroke: C.amber }); move(ff.g, 0, 90);
    const glow = rect(gg, -120, -230, 240, 460, { r: 24, fill: C.red, stroke: 'none', attrs: { opacity: 0 } });
    move(gg, 720 + i * 290, 520);
    return { g: gg, grids, ff, glow };
  });
  const outG = g(PIPE);
  const bars = scoreBars(outG, [{ label: 'mat', v: 0.02 }, { label: 'sofa', v: 0.3 }, { label: 'floor', v: 0.25 }, { label: 'dog', v: 0.2 }], { w: 230, h: 40, gap: 14, lw: 100, size: 28 });
  move(bars.g, -170, -100);
  txt(outG, -40, -150, 'next-token scores', { size: 26, weight: 800, fill: C.teal });
  move(outG, 1640, 470);
  const target = pill(PIPE, 'answer: mat', { size: 28, color: C.green });
  const lossG = g(PIPE);
  rect(lossG, -150, -40, 300, 80, { r: 20, fill: '#2a1418', stroke: C.red, sw: 3 });
  const lossBar = rect(lossG, -130, -12, 0, 24, { r: 8, fill: C.red, stroke: 'none' });
  txt(lossG, 0, -64, 'loss', { size: 28, weight: 800, fill: C.red });
  const dials = [];
  [[300, 790], [720, 790], [1010, 790], [1300, 790], [1640, 790]].forEach(([x, y], i) => { const d = dial(PIPE, 26); move(d.g, x, y); dials.push(d); });
  const wavePath = el('path', { d: 'M 1640 420 C 1500 300 1450 520 1300 520 L 1010 520 L 720 520 C 600 520 500 520 300 520', fill: 'none', stroke: C.red, 'stroke-width': 10, opacity: 0.0, 'stroke-linecap': 'round', filter: 'url(#glow)' }, PIPE);
  const waveDots = Array.from({ length: 7 }, () => el('circle', { r: 16, fill: C.red, filter: 'url(#glowBig)' }, PIPE));
  const SENT = ['The', 'cat', 'sat', 'on', 'the', 'mat', '.'];
  // "when the model runs": numbers flow forward through the pipeline
  const runDots = Array.from({ length: 8 }, (_, i) => el('circle', { r: 10, fill: TILE[i % 8], filter: 'url(#glow)' }, PIPE));
  // "who decided?": question marks pop over every learned part
  const qMarks = [[300, 520], [720, 520], [1010, 520], [1300, 520]].map(([x, y], i) => {
    const gg = g(PIPE);
    el('circle', { r: 46, fill: '#1a1206', stroke: C.amber, 'stroke-width': 4 }, gg);
    txt(gg, 0, 4, '?', { size: 60, weight: 800, fill: C.amber });
    return { g: gg, x, y, i };
  });
  const nobodyTag = pill(PIPE, 'no human sets these numbers', { size: 28, color: C.red, weight: 800 });
  const sTiles = SENT.map((w, i) => tile(PIPE, w, { ci: i, size: 36 }));
  const hideBox = rect(PIPE, 0, 0, 10, 10, { r: 14, fill: '#05090f', stroke: C.teal, sw: 3, attrs: { 'stroke-dasharray': '8 8' } });
  const hideQ = txt(PIPE, 0, 0, '?', { size: 40, weight: 800, fill: C.teal });
  const readPath = el('path', { d: 'M 640 960 C 400 960 300 860 300 760', fill: 'none', stroke: C.teal, 'stroke-width': 4, 'stroke-dasharray': '6 10' }, PIPE);
  const batchCards = Array.from({ length: 5 }, (_, i) => {
    const gg = g(PIPE);
    rect(gg, -250, -34, 500, 68, { r: 16, fill: '#0c1925', stroke: '#2b4559', sw: 2 });
    txt(gg, 0, 2, ['The cat sat on the mat.', 'Taipei is a city in Taiwan.', 'def add(a, b): return a + b', 'Rain is likely after 3 pm.', 'Water boils at 100 °C.'][i], { size: 26, weight: 600, mono: true, fill: C.dim });
    return gg;
  });

  // ---------- E. beams sharpen ----------
  const EMG = g(root);
  const eRow = ['The', 'cat', 'was', 'tired', ',', 'so', 'it'].map((w, i) => tile(EMG, w, { ci: i, size: 40 }));
  const eBeams = eRow.map(() => el('path', { d: '', fill: 'none', stroke: C.teal, 'stroke-linecap': 'round' }, EMG));
  const progG = g(EMG);
  txt(progG, 0, -40, 'training steps', { size: 26, weight: 700, fill: C.dim });
  rect(progG, -400, -12, 800, 24, { r: 12, fill: '#122230', stroke: 'none' });
  const progBar = rect(progG, -400, -12, 0, 24, { r: 12, fill: C.teal, stroke: 'none' });
  const noTell = [pill(EMG, 'Query: “find the subject”', { size: 28, color: Q }), pill(EMG, 'Key: “I am a noun”', { size: 28, color: K })];
  const noTellX = noTell.map(() => el('path', { d: '', stroke: C.red, 'stroke-width': 7, 'stroke-linecap': 'round' }, EMG));
  const lossMini = g(EMG);
  const lossCurve = el('path', { d: '', fill: 'none', stroke: C.red, 'stroke-width': 5 }, lossMini);
  el('line', { x1: 0, y1: 0, x2: 360, y2: 0, stroke: '#35546a', 'stroke-width': 3 }, lossMini);
  el('line', { x1: 0, y1: 0, x2: 0, y2: -200, stroke: '#35546a', 'stroke-width': 3 }, lossMini);
  txt(lossMini, 180, 34, 'loss over training', { size: 22, weight: 700, fill: C.red });

  // ---------- F. many exercises in one sentence ----------
  const EX = g(root);
  const exRows = [1, 2, 3, 4, 5].map(n => {
    const gg = g(EX);
    const tiles = SENT.slice(0, 6).map((w, i) => tile(gg, w, { ci: i, size: 34 }));
    const xs = rowX(tiles, 0, 12);
    tiles.forEach((tt, i) => { move(tt.g, xs[i], 0); show(tt.g, i < n ? 1 : i === n ? 1 : 0.12); if (i === n) set(tt.r, { 'stroke-dasharray': '8 6' }); });
    const tgt = tiles[n];
    return { g: gg, tiles, n, tgt };
  });

  const keyRow = SENT.slice(0, 6).map((w, i) => tile(EX, w, { ci: i, size: 40 }));
  const keyTag = pill(EX, 'the text is its own answer key', { size: 26, color: C.green, weight: 800 });
  const keyTicks = SENT.slice(1, 6).map(() => txt(EX, 0, 0, '✓', { size: 30, weight: 800, fill: C.green }));

  // ---------- G. ocean of text ----------
  const OC = g(root);
  const ocLines = Array.from({ length: 34 }, (_, i) => {
    const gg = g(OC);
    const n = 6 + Math.floor(hash(i) * 8);
    let x = 0;
    for (let k = 0; k < n; k++) { const w = 30 + hash(i * 17 + k) * 70; rect(gg, x, -10, w, 20, { r: 6, fill: mix('#13202c', TILE[(i + k) % 8], 0.4), stroke: 'none' }); x += w + 8; }
    return { g: gg, w: x };
  });
  const ocCounter = txt(OC, 960, 500, '', { size: 96, weight: 800, fill: C.amber, mono: true });
  const ocSub = txt(OC, 960, 580, 'tokens seen during training', { size: 30, weight: 700, fill: C.dim });
  const ocStamp = pill(OC, 'PRETRAINING', { size: 54, color: C.teal, weight: 800 });
  const ocDials = Array.from({ length: 12 }, (_, i) => { const d = dial(OC, 22); move(d.g, 480 + i * 87, 760); return d; });

  // ---------- H. what changes ----------
  const CH = g(root);
  const chBook = g(CH);
  rect(chBook, -220, -180, 440, 360, { r: 26, fill: '#18140b', stroke: C.amber, sw: 3 });
  txt(chBook, 0, -130, 'tokenizer rules', { size: 30, weight: 800, fill: C.amber });
  icon(chBook, 'book', 1, C.amber);
  const chLock = lockBadge(CH, { r: 40 });
  move(chBook, 480, 540);
  const chModel = g(CH);
  rect(chModel, -330, -220, 660, 440, { r: 26, fill: '#0b1a26', stroke: C.teal, sw: 3 });
  txt(chModel, 0, -170, 'embedding table + Transformer weights', { size: 28, weight: 800, fill: C.teal });
  const chDials = Array.from({ length: 12 }, (_, i) => { const d = dial(chModel, 30); move(d.g, -240 + (i % 6) * 96, -40 + Math.floor(i / 6) * 120); return d; });
  move(chModel, 1300, 540);

  return function update(t) {
    // ================= pipeline =================
    const pP = vis(t, 0, T.remark - 0.2, 0.6, 0.6);
    show(PIPE, pP);
    if (pP > 0) {
      const embHi = vis(t, T.emb - 0.2, T.noOne + 0.4, 0.3, 0.5);
      const qkvHi = vis(t, T.qkv - 0.2, T.noOne + 0.4, 0.3, 0.5);
      blocks.forEach((b, i) => {
        b.grids.forEach(gr => { gr.nudge(t, 0.05 + 0.4 * qkvHi); set(gr.g, { opacity: 0.5 + 0.5 * Math.max(qkvHi, 1 - embHi) }); });
        b.ff.nudge(t + i, 0.05);
        set(b.glow, { opacity: 0 });
      });
      embRows.forEach((r, i) => r.setVals(vecVals(i + 900, 8).map(x => x * (0.6 + 0.4 * embHi) + 0.2 * embHi * Math.sin(t * 3 + i))));
      runDots.forEach((dd, i) => {
        const f = ((t * 0.22 + i / runDots.length) % 1);
        set(dd, { cx: lerp(160, 1660, f), cy: 520 + Math.sin(f * 12 + i) * 30 });
        show(dd, vis(t, 0.3, T.who + 0.3, 0.5, 0.5) * Math.min(1, f * 8, (1 - f) * 8));
      });
      qMarks.forEach(q => {
        const k = p(t, (q.i === 0 ? T.emb : T.qkv) - 0.1 + q.i * 0.12, 0.5, easeBack);
        const out = p(t, T.noOne + 0.3, 0.4);
        move(q.g, q.x, q.y - 10 * Math.sin(t * 3 + q.i), lerp(0.3, 1, k) * (1 - out * 0.5));
        show(q.g, clamp(k * 2) * (1 - out));
      });
      { const k = p(t, T.noOne - 0.1, 0.5, easeBack); show(nobodyTag.g, clamp(k * 2) * (1 - p(t, T.learned, 0.5))); move(nobodyTag.g, 960, 980, lerp(0.6, 1, k)); }
      // dials appear on every part when "no one did"
      const dOn = p(t, T.noOne, 0.6, easeBack);
      dials.forEach((d, i) => {
        show(d.g, dOn);
        const spin = t < T.learned ? 0 : Math.sin(t * 1.3 + i) * 0.6;
        const nudge = (p(t, T.nudged, 4) + p(t, T.gradients, 4)) * 0.3;
        d.setValue(Math.sin(i * 1.9) + spin * (1 - p(t, T.take, 1)) + nudge * Math.cos(i));
      });
      // sentence and hidden answer
      const sO = p(t, T.sent - 0.2, 0.5);
      const xs = rowX(sTiles, 960, 14);
      sTiles.forEach((tt, i) => { move(tt.g, xs[i], 960); show(tt.g, sO * (i === 5 ? 1 - p(t, T.hide, 0.4) : 1) * (i === 6 ? 1 - p(t, T.hide, 0.4) : 1)); });
      set(hideBox, { x: xs[5] - 50, y: 926, width: 100, height: 68 }); show(hideBox, p(t, T.hide, 0.4)); move(hideQ, xs[5], 962); show(hideQ, p(t, T.hide, 0.4));
      set(readPath, { d: `M ${xs[2]} 914 C ${xs[2]} 830 300 860 300 770` }); draw(readPath, p(t, T.reads, 0.8)); show(readPath, vis(t, T.reads, T.just, 0.2, 0.5));
      // forward activity
      const fwd = vis(t, T.reads + 0.4, T.just, 0.4, 0.4);
      blocks.forEach((b, i) => set(b.glow, { fill: C.teal, opacity: 0.18 * fwd * (0.5 + 0.5 * Math.sin(t * 6 - i)) }));
      show(outG, p(t, T.early - 0.6, 0.5));
      const mk = p(t, T.including - 0.2, 1.4);
      bars.set(p(t, T.early - 0.4, 1.2), 0, vis(t, T.tiny, T.just, 0.3, 0.3) + mk, [lerp(0.02, 0.03, mk), 0.3, 0.25, 0.2]);
      bars.rows[0].pct && set(bars.rows[0].pct, { text: p(t, T.early, 1) > 0.6 ? `${Math.round(lerp(2, 3, mk))}%` : '' });
      move(target.g, 1640, 690); show(target.g, vis(t, T.early, T.batch, 0.4, 0.5));
      // loss + backward wave
      show(lossG, vis(t, T.loss - 0.3, T.batch, 0.4, 0.5)); move(lossG, 1640, 210);
      set(lossBar, { width: 260 * p(t, T.loss, 0.8) * lerp(1, 0.85, mk) });
      const wk = pl(t, T.sends, 1.6);
      const wk2 = pl(t, T.finalS, (T.rows + 2.5) - T.finalS);
      const wave = t < T.everything ? wk : wk2;
      set(wavePath, { opacity: 0.25 * vis(t, T.sends, T.batch, 0.3, 0.6) });
      waveDots.forEach((d, i) => {
        const f = clamp(wave * 1.2 - i * 0.03);
        const pt = pointOn(wavePath, f);
        set(d, { cx: pt.x, cy: pt.y });
        show(d, f > 0 && f < 1 && t < T.batch ? 0.9 - i * 0.1 : 0);
      });
      // light up parts as the wave passes them
      blocks.forEach((b, i) => {
        const at = [T.block + 0.9, T.block + 0.5, T.block][i];
        const hit = vis(t, at, T.batch - 0.5, 0.2, 0.6);
        if (hit > 0) set(b.glow, { fill: C.red, opacity: 0.22 * hit });
        b.grids.forEach(gr => gr.nudge(t, 0.05 + 0.6 * vis(t, T.qkvW, T.batch, 0.3, 0.6)));
      });
      embHL.forEach((h, i) => show(h, vis(t, T.rows + 1 + i * 0.2, T.batch, 0.3, 0.5)));
      // batch of sentences
      const bO = vis(t, T.batch - 0.2, T.remark - 0.2, 0.5, 0.5);
      batchCards.forEach((c, i) => { const k = p(t, T.batch + 0.2 + i * 0.25, 0.5, easeOut); show(c, bO * k); move(c, 960 + (i - 2) * 46, 1000 - (4 - i) * 22 + (1 - k) * 60); });
      if (bO > 0) sTiles.forEach(tt => show(tt.g, 1 - bO));
      show(hideBox, p(t, T.hide, 0.4) * (1 - bO)); show(hideQ, p(t, T.hide, 0.4) * (1 - bO));
      if (bO > 0) dials.forEach((d, i) => d.setValue(Math.sin(i * 1.9) + 0.25 * p(t, T.nudged, 3) * Math.cos(i)));
    }

    // ================= E. emergent patterns =================
    const pE = vis(t, T.remark - 0.2, T.answers - 0.2, 0.6, 0.6);
    show(EMG, pE);
    if (pE > 0) {
      const xs = rowX(eRow, 960, 18);
      eRow.forEach((tt, i) => move(tt.g, xs[i], 560));
      const train = p(t, T.ifA, (T.useful + 1.5) - T.ifA, easeIO);
      set(progBar, { width: 800 * train }); move(progG, 960, 860);
      eBeams.forEach((b, j) => {
        if (j >= 6) { show(b, 0); return; }
        const rnd = 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.3 + j * 2.1));
        const target = j === 1 ? 1 : j === 3 ? 0.35 : 0.05;
        const w = lerp(rnd, target, train);
        const x1 = xs[6], x2 = xs[j];
        set(b, { d: `M ${x1} 516 Q ${(x1 + x2) / 2} ${400 - (x1 - x2) * 0.35} ${x2} 516`, 'stroke-width': 2 + 16 * w, opacity: 0.2 + 0.8 * w });
        show(b, p(t, T.remark + 0.3, 0.5));
      });
      noTell.forEach((n, i) => {
        move(n.g, 960 + (i ? 330 : -330), 250); show(n.g, p(t, i ? T.noun - 0.6 : T.nobody, 0.4) * (1 - p(t, T.ifA + 0.5, 0.5)));
        set(noTellX[i], { d: `M ${960 + (i ? 330 : -330) - n.w / 2} 230 L ${960 + (i ? 330 : -330) + n.w / 2} 270` }); draw(noTellX[i], p(t, i ? T.noun + 0.6 : T.nobody + 1.6, 0.4));
        show(noTellX[i], 1 - p(t, T.ifA + 0.5, 0.5));
      });
      show(lossMini, p(t, T.gradients, 0.6)); move(lossMini, 1460, 380);
      const N = 40; let d = '';
      for (let i = 0; i <= N * train; i++) { const x = i / N * 360, y = -180 * (0.15 + 0.85 * Math.exp(-i / N * 3.2)) + 6 * Math.sin(i * 1.7); d += (i ? ' L ' : 'M ') + x + ' ' + y; }
      set(lossCurve, { d: d || 'M 0 0' });
    }

    // ================= F. exercises =================
    const pF = vis(t, T.answers - 0.2, T.multiply - 0.2, 0.6, 0.6);
    show(EX, pF);
    if (pF > 0) {
      // the sentence itself: every next word is already there as the answer
      const kxs = rowX(keyRow, 960, 14);
      const up = p(t, T.every - 0.3, 0.8, easeIO);
      keyRow.forEach((tt, i) => {
        const k = p(t, T.answers - 0.1 + i * 0.12, 0.45, easeBack);
        move(tt.g, kxs[i], lerp(lerp(380, 520, k), 130, up), lerp(1, 0.85, up));
        show(tt.g, clamp(k * 2));
        const sweep = i > 0 ? vis(t, T.answers + 0.8 + i * 0.25, T.every + 0.4, 0.2, 0.4) : 0;
        set(tt.glow, { opacity: 0.45 * sweep, fill: C.green });
        if (i > 0) { const tk = keyTicks[i - 1]; set(tk, { x: kxs[i], y: lerp(600, 190, up) }); show(tk, sweep); }
      });
      { const k = p(t, T.answers + 1.0, 0.5, easeBack); show(keyTag.g, clamp(k * 2) * (1 - up)); move(keyTag.g, 960, 700, lerp(0.6, 1, k)); }
      exRows.forEach((r, i) => {
        const on = p(t, T.every + i * 0.5, 0.5, easeBack);
        show(r.g, clamp(on * 2));
        move(r.g, lerp(1300, 960, on), 260 + i * 140, 1);
        set(r.tgt.glow, { opacity: 0.4 * on * (0.6 + 0.4 * Math.sin(t * 4 + i)) });
        const all = p(t, T.sameTime - 0.4, 0.5);
        r.tiles.forEach((tt, k) => set(tt.r, { 'stroke-width': k === r.n ? 3 + 3 * all : 3 }));
      });
    }

    // ================= G. ocean =================
    const pG = vis(t, T.multiply - 0.2, T.notice - 0.2, 0.6, 0.6);
    show(OC, pG);
    if (pG > 0) {
      ocLines.forEach((l, i) => {
        const sp = 40 + hash(i * 3) * 80;
        const x = ((hash(i * 5) * 2400 + (t - T.multiply) * sp * (1 + 4 * p(t, T.trillions, 3))) % (2400 + l.w)) - l.w;
        move(l.g, x, 60 + i * 30);
        show(l.g, 0.35);
      });
      const tok = Math.pow(10, lerp(3, 12.7, p(t, T.multiply + 1, (T.trillions + 2) - (T.multiply + 1), x => x)));
      const fmtBig = v => v >= 1e12 ? `${(v / 1e12).toFixed(1)} trillion` : v >= 1e9 ? `${(v / 1e9).toFixed(1)} billion` : v >= 1e6 ? `${(v / 1e6).toFixed(1)} million` : Math.round(v).toLocaleString('en-US');
      set(ocCounter, { text: fmtBig(tok) });
      ocDials.forEach((d, i) => { d.setValue(Math.sin(i * 2.3) + 0.4 * Math.sin(t * 2 + i) * p(t, T.makes, 1)); show(d.g, p(t, T.makes - 0.2, 0.5)); });
      show(ocStamp.g, p(t, T.pre, 0.4, easeBack)); move(ocStamp.g, 960, 300, lerp(1.4, 1, p(t, T.pre, 0.4)));
    }

    // ================= H. what changes =================
    const pH = p(t, T.notice - 0.2, 0.6);
    show(CH, pH);
    if (pH > 0) {
      chDials.forEach((d, i) => d.setValue(Math.sin(i * 1.4) + 0.7 * Math.sin(t * 2.4 + i) * p(t, T.during, 0.6)));
      show(chModel, 0.4 + 0.6 * p(t, T.during - 0.2, 0.5));
      show(chBook, 0.4 + 0.6 * p(t, T.tokRules - 0.2, 0.5));
      chLock.update(t, T.tokRules + 0.3, 480 + 220, 540 - 180, 1 + 0.15 * vis(t, T.fixed - 0.2, T.fixed + 0.8, 0.2, 0.3));
    }
  };
}
