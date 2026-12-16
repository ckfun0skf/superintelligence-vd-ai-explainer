// Section 1 — One job: the next token.
import { el, set, show, move, g, txt, rect, neuron, dial, draw, pointOn, p, pl, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { tile, rowX, qSlot, scoreBars, modelBox, vecStrip, vecVals, icon, pill, TILE, SPECIAL } from './kit.js';

export function createS1(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    take: a('take in numbers'), compare: a('compare its answer'), adjust: a('slowly adjust'),
    llm: a('A large language model'), heart: a('And at its heart'), look: a('look at some text'), predict: a('predict what comes next'),
    notWhole: a('Not a whole answer'), small: a('Just the next small'), scores: a('gives possible next'), decoding: a('A decoding method'),
    added: a('It is added to'), again: a('predicts again'),
    expl: a('Explanations, poems'), built: a('all of it is built'),
    keep: a('Keep that idea'), weather: a('checks the weather'), web: a('searches the web'), still: a('it is still doing'), piece: a('predicting the next piece'),
    three: a('To see how'), q1: a('What are these'), q2: a('How does the network turn'), q3: a('And how does it learn'),
    end: cue.duration,
  };

  // ---------------- Part 02 recap network ----------------
  const NET = g(root);
  const cols = [{ x: -300, ys: [-150, 0, 150] }, { x: 0, ys: [-225, -75, 75, 225] }, { x: 300, ys: [-90, 90] }];
  const links = [];
  for (let li = 0; li < 2; li++) cols[li].ys.forEach((y1, i) => cols[li + 1].ys.forEach((y2, j) => {
    const x1 = cols[li].x + 44, x2 = cols[li + 1].x - 44;
    const path = el('path', { d: `M ${x1} ${y1} C ${x1 + 100} ${y1} ${x2 - 100} ${y2} ${x2} ${y2}`, fill: 'none', stroke: C.teal, 'stroke-width': 3, opacity: 0.4 }, NET);
    links.push({ path, k: links.length });
  }));
  const nodes = cols.flatMap((c, li) => c.ys.map(y => { const n = neuron(NET, 40, { symbol: li === 0 ? '' : 'Σ', color: li === 0 ? C.cyan : C.teal }); move(n.g, c.x, y); return n; }));
  const pulses = links.map(() => el('circle', { r: 8, fill: C.cyan, filter: 'url(#glow)' }, NET));
  const back = links.map(() => el('circle', { r: 9, fill: C.red, filter: 'url(#glow)' }, NET));
  const dials = links.filter((_, k) => k % 3 === 0).map(l => { const d = dial(NET, 16); const pt = pointOn(l.path, 0.5); move(d.g, pt.x, pt.y); return { d, k: l.k }; });
  const target = g(NET);
  rect(target, -70, -40, 140, 80, { r: 20, fill: '#0b2a22', stroke: C.green, sw: 3 });
  icon(target, 'check', 0.8, C.green);
  move(target, 470, -90);
  const llmIn = tile(NET, 'the', { size: 40, ci: 4 });
  const llmBrace = el('path', { d: 'M -500 -170 Q -470 -170 -470 -140 L -470 -20 Q -470 0 -450 0 Q -470 0 -470 20 L -470 140 Q -470 170 -500 170', fill: 'none', stroke: C.cyan, 'stroke-width': 4 }, NET);
  const llmOut = [['mat', '62%'], ['sofa', '21%']].map(([w, pc], i) => {
    const gg = g(NET); const tt = tile(gg, w, { size: 34, color: C.teal }); move(tt.g, tt.w / 2, 0);
    txt(gg, tt.w + 18, 2, pc, { size: 28, weight: 800, mono: true, fill: C.teal, anchor: 'start' });
    move(gg, 370, cols[2].ys[i]); return gg;
  });
  const llmMore = txt(NET, 300, 200, '⋮', { size: 54, weight: 800, fill: C.dim });
  const llmMoreLab = txt(NET, 370, 210, 'one output per possible next token', { size: 24, weight: 700, fill: C.dim, anchor: 'start' });
  const inNums = [0.8, 0.2, 0.6].map((v, i) => txt(NET, -420, cols[0].ys[i], v.toFixed(1), { size: 30, weight: 700, mono: true, fill: C.cyan }));

  // ---------------- model box + token row ----------------
  const MB = modelBox(root, 400, 300, { layers: 7 });
  const ROW = g(root);
  const words = ['The', 'cat', 'sat', 'on', 'the'];
  const extra = ['mat', 'and', 'purred', '.'];
  const rowTiles = words.map((w, i) => tile(ROW, w, { ci: i, size: 42 }));
  const extraTiles = extra.map((w, i) => tile(ROW, w, { ci: i + 5, size: 42 }));
  const slot = qSlot(ROW, { size: 42 });
  const feed = el('path', { d: '', fill: 'none', stroke: C.teal, 'stroke-width': 4, opacity: 0.5, 'stroke-dasharray': '6 10' }, root);
  const outArrow = el('path', { d: '', fill: 'none', stroke: C.teal, 'stroke-width': 4, opacity: 0.5, 'stroke-dasharray': '6 10' }, root);
  const ghost = g(root);
  const ghostBar = rect(ghost, 0, -34, 820, 68, { r: 26, fill: '#13202c', stroke: '#2b4559', sw: 2 });
  const ghostTx = txt(ghost, 24, 2, 'mat and then it curled up by the fire and slept…', { size: 32, weight: 600, fill: '#6f8797', anchor: 'start' });
  const ghostStrike = el('path', { d: 'M 10 0 L 810 0', stroke: C.red, 'stroke-width': 5, 'stroke-linecap': 'round' }, ghost);
  const CANDS = [{ label: 'mat', v: 0.62 }, { label: 'sofa', v: 0.21 }, { label: 'floor', v: 0.09 }, { label: 'roof', v: 0.05 }, { label: 'moon', v: 0.01 }];
  const bars = scoreBars(root, CANDS, { w: 300, h: 42, gap: 14, lw: 120, size: 30 });
  move(bars.g, 1250, 230);
  const selRing = rect(root, 0, 0, 450, 58, { r: 16, fill: 'none', stroke: C.teal, sw: 4, attrs: { filter: 'url(#glow)' } });
  const LOOPS = [{ v: [0.62, 0.21, 0.09, 0.05, 0.01] }, { v: [0.4, 0.3, 0.12, 0.1, 0.08] }, { v: [0.55, 0.2, 0.1, 0.1, 0.05] }, { v: [0.7, 0.1, 0.1, 0.05, 0.05] }];

  // ---------------- four kinds of output ----------------
  const KINDS = [
    { ic: 'book', title: 'explanation', pieces: ['Photo', 'synthesis', ' turns', ' sunlight', ' into', ' sugar', '.'] },
    { ic: 'chat', title: 'poem', pieces: ['Moon', 'light', ' spills', ' on', ' quiet', ' stones', ','] },
    { ic: 'gear', title: 'code', pieces: ['for', ' i', ' in', ' range', '(', '3', '):'] },
    { ic: 'calendar', title: 'travel plan', pieces: ['Day', ' 1', ':', ' Taipei', ' 101', ',', ' night market'] },
  ];
  const cards = KINDS.map((k, i) => {
    const gg = g(root);
    rect(gg, -400, -90, 800, 180, { r: 26, fill: '#0c1925', stroke: '#2b4559', sw: 2 });
    const ic = icon(gg, k.ic, 0.55, TILE[i * 2]); move(ic, -340, -8, 0.55);
    txt(gg, -340, 58, k.title, { size: 20, weight: 700, fill: TILE[i * 2] });
    const segs = []; let x = -270;
    k.pieces.forEach((pc, j) => {
      const w = Math.max(30, pc.length * 17 + 14);
      const bg = rect(gg, x, -30, w, 60, { r: 10, fill: mix('#0c1925', TILE[(i + j) % 8], 0.22), stroke: 'none' });
      const tx = txt(gg, x + w / 2, 2, pc.trim() || '·', { size: 30, weight: 600, mono: i === 2 });
      segs.push({ bg, tx, x, w }); x += w + 6;
    });
    const q = qSlot(gg, { size: 26 });
    return { g: gg, segs, q };
  });

  // ---------------- tools teaser ----------------
  const TOOLS = g(root);
  const cloud = icon(TOOLS, 'rain', 1.2, C.cyan); move(cloud, 1560, 330, 1.2);
  const glass = icon(TOOLS, 'search', 1.2, C.violet); move(glass, 1560, 700, 1.2);
  const stream = ['Rain', '?', '‹tool›', 'weather', '(', 'Taipei', ')', '…', '‹tool›', 'search', '(', 'news', ')'].map((w, i) =>
    tile(TOOLS, w, { size: 28, color: w === '‹tool›' ? SPECIAL : TILE[i % 8], mono: true }));
  const cmdPath1 = el('path', { d: 'M 1180 520 C 1300 520 1340 340 1430 340', fill: 'none', stroke: SPECIAL, 'stroke-width': 4, 'stroke-dasharray': '8 10' }, TOOLS);
  const cmdPath2 = el('path', { d: 'M 1180 560 C 1300 560 1340 700 1430 700', fill: 'none', stroke: SPECIAL, 'stroke-width': 4, 'stroke-dasharray': '8 10' }, TOOLS);

  // ---------------- three questions ----------------
  const QS = [
    { t: 'What are the pieces?', c: C.teal },
    { t: 'How do they become numbers?', c: C.violet },
    { t: 'How does it learn?', c: C.amber },
  ].map((q, i) => {
    const gg = g(root);
    const bg = rect(gg, -270, -230, 540, 460, { r: 30, fill: '#0c1925', stroke: q.c, sw: 3 });
    const num = txt(gg, 0, -170, String(i + 1), { size: 60, weight: 800, fill: q.c });
    const vis1 = g(gg);
    if (i === 0) ['to', 'ken', 'ize'].forEach((w, j) => { const tt = tile(vis1, w, { ci: j, size: 40 }); move(tt.g, -130 + j * 130, 0); });
    if (i === 1) { const v = vecStrip(vis1, 8, { cw: 40, ch: 40 }); v.setVals(vecVals(3, 8)); }
    if (i === 2) [-90, 0, 90].forEach((x, j) => { const d = dial(vis1, 32); move(d.g, x, 0); d.setValue(j - 1); });
    const lab = txt(gg, 0, 150, q.t, { size: 32, weight: 700, fill: C.ink });
    return { g: gg, bg, vis1, lab, c: q.c };
  });

  return function update(t) {
    // ---- recap network (0 → llm) ----
    const netO = vis(t, 0, T.look - 0.5, 0.8, 0.5);
    show(NET, netO);
    if (netO > 0) {
      const shrink = p(t, T.look - 1.6, 1.0, easeIO);
      const llmK = p(t, T.llm + 0.2, 0.8, easeOut);
      move(NET, lerp(960 + 80 * llmK, 960, shrink), lerp(540, 400, shrink), lerp(1.15 - 0.15 * llmK, 0.55, shrink));
      inNums.forEach((n, i) => show(n, vis(t, T.take - 0.2 + i * 0.15, T.look, 0.4, 0.5)));
      // the same picture, but now the input comes from a word and the outputs are words
      move(llmIn.g, -600, 0, lerp(0.6, 1, llmK)); show(llmIn.g, llmK);
      show(llmBrace, llmK); draw(llmBrace, llmK);
      llmOut.forEach((o, i) => { show(o, p(t, T.llm + 0.8 + i * 0.3, 0.5)); });
      show(llmMore, p(t, T.heart, 0.5)); show(llmMoreLab, p(t, T.heart + 0.2, 0.5));
      const fk = pl(t, T.take + 0.4, 1.6);
      links.forEach((l, k) => {
        const pt = pointOn(l.path, fk);
        set(pulses[k], { cx: pt.x, cy: pt.y });
        show(pulses[k], fk > 0 && fk < 1 ? 0.9 : 0);
        const bk = pl(t, T.adjust - 0.3, 1.4);
        const pb = pointOn(l.path, 1 - bk);
        set(back[k], { cx: pb.x, cy: pb.y });
        show(back[k], bk > 0 && bk < 1 ? 0.9 : 0);
      });
      show(target, vis(t, T.compare, T.llm, 0.4, 0.4));
      dials.forEach((d, i) => d.d.setValue(Math.sin(i * 1.7) * 1.2 + p(t, T.adjust, 2.4) * Math.cos(i * 2.3) * 0.9 + 0.08 * Math.sin(t * 1.5 + i)));
      nodes.forEach((n, i) => set(n.core, { opacity: 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + i)) * vis(t, T.take + 0.6, T.look) }));
      // a second forward pass for the language-model version
      const fk2 = pl(t, T.llm + 0.9, 1.4);
      if (fk2 > 0 && fk2 < 1) links.forEach((l, k) => { const pt = pointOn(l.path, fk2); set(pulses[k], { cx: pt.x, cy: pt.y }); show(pulses[k], 0.9); });
    }

    // ---- model box ----
    const boxIn = p(t, T.look - 0.8, 0.9, easeBack);
    const boxOut = p(t, T.expl - 0.6, 0.8);
    const boxBack = p(t, T.keep + 0.2, 0.9);
    const boxQ = p(t, T.three - 0.4, 0.8);
    const boxO = Math.max(0, Math.min(boxIn, 1 - boxOut) + Math.min(boxBack, 1 - boxQ));
    show(MB.g, boxO);
    const bx = lerp(960, 820, boxBack), by = lerp(400, 540, boxBack);
    move(MB.g, bx, by, lerp(0.6, 1, boxIn) * lerp(1, 0.9, boxBack));
    MB.think(t, boxO > 0 ? 0.4 + 0.6 * vis(t, T.predict, T.expl) + 0.6 * boxBack : 0);
    set(MB.label, { text: 'LANGUAGE MODEL' });

    // ---- token row + loop ----
    const rowO = Math.min(vis(t, T.look - 0.2, T.expl - 0.4, 0.6, 0.6), 1);
    show(ROW, rowO); show(feed, rowO * 0.6); show(outArrow, rowO * 0.6);
    if (rowO > 0) {
      // how many extra tokens have been appended so far
      const loopT = [T.added + 0.4, T.again + 0.2, T.again + 1.2, T.again + 1.9];
      const done = loopT.filter(x => t >= x + 0.7).length;
      const flying = loopT.findIndex(x => t >= x && t < x + 0.7);
      const shown = [...rowTiles, ...extraTiles.slice(0, done)];
      const allForLayout = [...shown, slot];
      const xs = rowX(allForLayout, 960, 14);
      const enter = p(t, T.look - 0.2, 1.4, easeOut);
      shown.forEach((tt, i) => { move(tt.g, xs[i] - (1 - enter) * 300, 860); show(tt.g, i < 5 ? clamp(enter * 5 - i) : 1); });
      extraTiles.forEach((tt, i) => { if (i >= done && i !== flying) show(tt.g, 0); });
      move(slot.g, xs[xs.length - 1], 860, 1 + 0.12 * vis(t, T.notWhole, T.scores) * Math.sin(t * 6));
      show(slot.g, p(t, T.predict, 0.5) * (flying >= 0 ? 0.3 : 1));
      slot.pulse(t);
      // flying token: from the top bar into the slot
      if (flying >= 0) {
        const k = p(t, loopT[flying], 0.7, easeOut);
        const tt = extraTiles[flying];
        const sx = 1250 + 60, sy = 230 + 21;
        move(tt.g, lerp(sx, xs[xs.length - 1], k), lerp(sy, 860, k), lerp(0.8, 1, k));
        show(tt.g, 1);
      }
      set(feed, { d: `M 960 800 C 960 700 ${MB.g ? 960 : 960} 640 960 ${400 + 160}` });
      set(outArrow, { d: `M 1160 400 C 1300 420 ${xs[xs.length - 1] + 120} 600 ${xs[xs.length - 1]} 800` });
    }
    // whole-answer ghost
    const gO = vis(t, T.notWhole - 0.1, T.small + 0.8, 0.4, 0.5);
    show(ghost, gO);
    move(ghost, 980, 730);
    draw(ghostStrike, p(t, T.notWhole + 0.6, 0.6));
    set(ghost, { transform: `translate(${980 - 410 * p(t, T.small, 0.8)} 730) scale(${lerp(1, 0.2, p(t, T.small, 0.8))} 1)` });
    // score bars
    const loopsAt = [T.scores, T.again + 0.2 - 0.9, T.again + 1.2 - 0.6, T.again + 1.9 - 0.5];
    let li = 0; loopsAt.forEach((x, i) => { if (t >= x) li = i; });
    const barsO = vis(t, T.scores - 0.2, T.expl - 0.4, 0.5, 0.5);
    show(bars.g, barsO);
    const growK = li === 0 ? p(t, T.scores + 0.2, 1.6) : p(t, loopsAt[li], 0.35);
    const selS = li === 0 ? p(t, T.decoding + 0.8, 0.5) : p(t, loopsAt[li] + 0.3, 0.2);
    const labels = [['mat', 'sofa', 'floor', 'roof', 'moon'], ['and', '.', 'while', 'all', 'then'], ['purred', 'slept', 'sat', 'waited', 'yawned'], ['.', 'softly', 'and', '!', 'loudly']][li];
    bars.rows.forEach((r, i) => set(r.lab, { text: labels[i] }));
    bars.set(growK, 0, selS, LOOPS[li].v);
    show(selRing, barsO * selS * (1 - (li === 0 ? p(t, T.added + 0.4, 0.4) : 0)));
    set(selRing, { x: 1250 + 120 - 140, y: 230 - 8 });
    show(MB.g, boxO);

    // ---- four kinds ----
    const cardsO = vis(t, T.expl - 0.3, T.keep, 0.6, 0.6);
    cards.forEach((c, i) => {
      show(c.g, cardsO);
      const ent = p(t, T.expl - 0.3 + i * 0.35, 0.8, easeOut);
      move(c.g, 960 + (1 - ent) * (i % 2 ? 120 : -120), 190 + i * 225);
      const grow = pl(t, T.expl + 0.2 + i * 0.25, 7.5);
      const nOn = Math.floor(grow * c.segs.length + 0.001);
      c.segs.forEach((s, j) => { const o = j < nOn ? 1 : 0; show(s.bg, o); show(s.tx, o); });
      const last = c.segs[Math.min(nOn, c.segs.length - 1)];
      const qx = nOn >= c.segs.length ? last.x + last.w + 40 : last.x + 30;
      move(c.q.g, qx, 0); c.q.pulse(t + i); show(c.q.g, nOn < c.segs.length || t < T.keep ? 1 : 0);
    });

    // ---- tools teaser ----
    const toolO = vis(t, T.keep + 0.5, T.three - 0.3, 0.6, 0.6);
    show(TOOLS, toolO);
    if (toolO > 0) {
      show(cloud, p(t, T.weather, 0.6)); show(glass, p(t, T.web, 0.6));
      const streamK = pl(t, T.keep + 1.0, (T.piece + 0.5) - (T.keep + 1.0));
      const nOn = Math.floor(streamK * stream.length + 0.001);
      const xs = rowX(stream, 960, 12);
      stream.forEach((s, i) => {
        move(s.g, xs[i], 880);
        show(s.g, i < nOn ? 1 : 0);
        set(s.glow, { opacity: s.label === '‹tool›' ? 0.35 + 0.25 * Math.sin(t * 5) : 0 });
      });
      set(cmdPath1, { d: `M ${xs[3]} 840 C ${xs[3]} 770 1260 800 1420 360` });
      set(cmdPath2, { d: `M ${xs[9]} 840 C ${xs[9]} 780 1330 760 1420 720` });
      draw(cmdPath1, p(t, Math.max(T.weather, T.keep + 1.0 + (4 / 13) * (T.piece - T.keep - 0.5)), 0.8));
      draw(cmdPath2, p(t, Math.max(T.web, T.keep + 1.0 + (10 / 13) * (T.piece - T.keep - 0.5)), 0.8));
      move(MB.g, bx, by, 0.9 * lerp(1, 1.08, vis(t, T.piece, T.three, 0.3, 0.4)));
    }

    // ---- three questions ----
    QS.forEach((q, i) => {
      const at = [T.q1, T.q2, T.q3][i];
      const o = p(t, T.three + 0.2 + i * 0.3, 0.6);
      show(q.g, o);
      const lit = p(t, at - 0.1, 0.4);
      move(q.g, 380 + i * 580, 560 + (1 - o) * 60, 0.9 + 0.1 * lit);
      set(q.bg, { 'stroke-width': 2 + 4 * lit, fill: mix('#0c1925', q.c, 0.12 * lit) });
      show(q.vis1, 0.35 + 0.65 * lit);
      show(q.lab, 0.4 + 0.6 * lit);
    });
  };
}
