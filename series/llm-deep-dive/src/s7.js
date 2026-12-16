// Section 7 — Why one model can do so many things (and its limit).
import { el, set, show, move, g, txt, rect, draw, dial, p, pl, vis, lerp, clamp, easeOut, easeBack, mix, hash, C } from './engine.js';
import { tile, rowX, modelBox, qSlot, icon, pill, TILE, lockBadge } from './kit.js';

/** A card holding a line of text that types out, with an optional predicted continuation. */
function card(parent, w, h, color) {
  const gg = g(parent);
  const bg = rect(gg, -w / 2, -h / 2, w, h, { r: 22, fill: '#0c1925', stroke: color || '#2b4559', sw: 3 });
  return { g: gg, bg };
}

export function createS7(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    why: a('Why would predicting'), summ: a('to summarize, translate'), because: a('Because to predict text well'), patterns: a('the patterns inside it'),
    recipe: a('To predict the end of a recipe'), proof: a('To predict the next line'), logic: a('follow the logic'),
    same: a("That's why the same"), translate: a('"Translate this into French"'), summarize: a('"Summarize this in three'), different: a('Different words in the prompt'),
    teach: a('You can even teach'), write: a('Write "sea otter'), cheese: a('cheese becomes'), pepper: a('then "peppermint'), likely: a('will likely continue'),
    notRe: a("But it hasn't been retrained"), only: a('The examples only change'), weights: a('Its weights stay'), newConv: a('in a new conversation'),
    limit: a('This is also its limit'), produces: a('The model produces what'), notTrue: a('Likely is not the same'), smooth: a('A smooth, confident'),
    end: cue.duration,
  };

  // ---------- A. tasks + recipe + proof ----------
  const A = g(root);
  const tasks = [['summarize', 'book'], ['translate', 'globe'], ['explain', 'chat']].map(([n, ic], i) => {
    const gg = g(A);
    rect(gg, -150, -110, 300, 220, { r: 26, fill: '#0c1925', stroke: TILE[i * 2], sw: 3 });
    const icg = icon(gg, ic, 1, TILE[i * 2]); move(icg, 0, -20, 0.9);
    txt(gg, 0, 70, n, { size: 30, weight: 800, fill: TILE[i * 2] });
    return gg;
  });
  const mid = modelBox(A, 260, 200, { layers: 5, label: 'NEXT-TOKEN PREDICTOR' });
  const EXS = [
    { text: ['Mix', ' flour', ',', ' eggs', ',', ' then', ' bake', ' for', ' 20'], ans: 'minutes', icon: 'gear', c: C.amber },
    { text: ['x', ' +', ' 2', ' =', ' 5', ',', ' so', ' x', ' ='], ans: '3', icon: 'check', c: C.violet },
  ].map((ex, i) => {
    const c = card(A, 1300, 140, ex.c);
    const tiles = ex.text.map((w, j) => tile(c.g, w.trim(), { ci: j + i * 3, size: 34 }));
    const xs = rowX(tiles, -110, 10);
    tiles.forEach((tt, j) => move(tt.g, xs[j], 0));
    const slot = qSlot(c.g, { size: 34 });
    const ans = tile(c.g, ex.ans, { size: 34, color: C.green });
    const sx = xs[xs.length - 1] + tiles[tiles.length - 1].w / 2 + 70;
    move(slot.g, sx, 0); move(ans.g, sx + 10, 0);
    const ic = icon(c.g, ex.icon, 0.6, ex.c); move(ic, -580, 0, 0.6);
    return { ...c, tiles, slot, ans };
  });

  // ---------- B. instruction steers the same model ----------
  const B = g(root);
  const model = modelBox(B, 300, 240, { layers: 6, label: 'SAME MODEL' });
  move(model.g, 960, 560);
  const inCard = card(B, 620, 230, C.cyan);
  const inTx = [txt(inCard.g, -280, -60, '', { size: 32, weight: 800, fill: C.cyan, anchor: 'start' }), txt(inCard.g, -280, 0, '', { size: 30, weight: 600, anchor: 'start' }), txt(inCard.g, -280, 50, '', { size: 30, weight: 600, anchor: 'start' })];
  move(inCard.g, 400, 560);
  const outCard = card(B, 560, 260, C.green);
  const outTx = [0, 1, 2].map(i => txt(outCard.g, -250, -70 + i * 60, '', { size: 30, weight: 600, anchor: 'start' }));
  move(outCard.g, 1530, 560);
  const arrows = [el('path', { d: 'M 720 560 L 790 560', stroke: C.dim, 'stroke-width': 6 }, B), el('path', { d: 'M 1130 560 L 1230 560', stroke: C.dim, 'stroke-width': 6 }, B)];

  // ---------- C. in-context examples ----------
  const Cg = g(root);
  const ctx = card(Cg, 900, 520, C.violet);
  move(ctx.g, 640, 520);
  txt(ctx.g, -410, -220, 'prompt (the text the model is reading)', { size: 26, weight: 700, fill: C.violet, anchor: 'start' });
  const lines = [['sea otter', 'loutre de mer'], ['cheese', 'fromage'], ['peppermint', 'menthe poivrée']].map(([en, fr], i) => {
    const gg = g(ctx.g);
    const e = tile(gg, en, { size: 36, color: C.cyan }); move(e.g, -250, 0);
    const ar = txt(gg, -60, 2, '→', { size: 44, weight: 800, fill: C.dim });
    const f = tile(gg, fr, { size: 36, color: i === 2 ? C.green : C.amber }); move(f.g, 160, 0);
    move(gg, 0, -110 + i * 120);
    return { g: gg, e, ar, f };
  });
  const slot3 = qSlot(ctx.g, { size: 36 }); move(slot3.g, 120, 130);
  const cModel = modelBox(Cg, 280, 240, { layers: 6, label: 'WEIGHTS' });
  move(cModel.g, 1460, 420);
  const lockC = lockBadge(Cg, { r: 40 });
  const frozenTx = pill(Cg, 'weights unchanged', { size: 28, color: C.amber });
  move(frozenTx.g, 1460, 630);
  const newChat = g(Cg);
  rect(newChat, -300, -170, 600, 340, { r: 24, fill: '#0c1925', stroke: '#35546a', sw: 3 });
  txt(newChat, 0, -120, 'new conversation', { size: 30, weight: 800, fill: C.dim });
  const ncCursor = rect(newChat, -240, -20, 6, 48, { r: 2, fill: C.ink, stroke: 'none' });
  move(newChat, 1440, 880);

  // ---------- D. likely ≠ true ----------
  const D = g(root);
  const ansCard = card(D, 1300, 300, '#35546a');
  move(ansCard.g, 960, 480);
  const ansWords = 'The Eiffel Tower was completed in 1899 , for the World’s Fair in Paris .'.split(' ');
  const ansTiles = ansWords.map((w, i) => tile(ansCard.g, w, { size: 34, ci: i, color: w === '1899' ? C.red : '#5b7486' }));
  const row1 = ansTiles.slice(0, 8), row2 = ansTiles.slice(8);
  const x1 = rowX(row1, 0, 10), x2 = rowX(row2, 0, 10);
  row1.forEach((tt, i) => move(tt.g, x1[i], -50)); row2.forEach((tt, i) => move(tt.g, x2[i], 50));
  const notVer = pill(D, 'not verified · it was 1889', { size: 30, color: C.red });
  const limitTag = pill(D, '⚠  the limit', { size: 40, color: C.amber, weight: 800 });
  const scale = g(D);
  const likelyBar = rect(scale, -400, -20, 0, 40, { r: 12, fill: C.teal, stroke: 'none' });
  txt(scale, -420, 0, 'likely', { size: 30, weight: 800, fill: C.teal, anchor: 'end' });
  const trueMark = g(scale);
  txt(trueMark, 0, 0, '≠ true', { size: 44, weight: 800, fill: C.red });
  move(scale, 1000, 820);

  return function update(t) {
    // ---------- A ----------
    const pA = vis(t, 0, T.same - 0.2, 0.5, 0.6);
    show(A, pA);
    if (pA > 0) {
      const toEx = p(t, T.recipe - 0.6, 0.8);
      tasks.forEach((tk, i) => {
        const k = p(t, Math.min(T.summ, T.why + 0.3) + i * 0.45, 0.55, easeBack);
        show(tk, clamp(k * 2) * (1 - toEx));
        move(tk, 480 + i * 480, lerp(380, 300, k), lerp(0.5, 1, k));
      });
      move(mid.g, 960, 690); show(mid.g, p(t, T.because - 0.2, 0.5) * (1 - toEx)); mid.think(t, 0.4 + 0.6 * vis(t, T.because, T.recipe));
      EXS.forEach((ex, i) => {
        const at = i ? T.proof : T.recipe;
        const o = p(t, at - 0.3, 0.6);
        show(ex.g, o * toEx);
        move(ex.g, 960, 380 + i * 300);
        ex.tiles.forEach((tt, j) => show(tt.g, p(t, at + j * 0.12, 0.3)));
        ex.slot.pulse(t); show(ex.slot.g, 1 - p(t, at + 2.6, 0.3));
        show(ex.ans.g, p(t, at + 2.6, 0.4)); move(ex.ans.g, ex.slot.g ? 0 : 0, 0);
        set(ex.ans.g, { transform: `translate(${(ex.tiles.reduce((s, tt) => s, 0))} 0)` });
      });
      // keep the answers where the slots are
      EXS.forEach(ex => { const m = /translate\(([-\d.]+) /.exec(ex.slot.g.getAttribute('transform') || ''); if (m) move(ex.ans.g, +m[1] + (ex.ans.w - ex.slot.w) / 2 + 6, 0); });
    }
    // ---------- B ----------
    const pB = vis(t, T.same - 0.2, T.teach - 0.2, 0.6, 0.6);
    show(B, pB);
    if (pB > 0) {
      model.think(t, 0.9);
      const second = t >= T.summarize - 0.3;
      const k = second ? p(t, T.summarize - 0.3, 0.6) : p(t, T.translate - 0.4, 0.6);
      const ins = second ? ['Summarize this', 'in three points:', '“Tokenizers cut text…”'] : ['Translate this', 'into French:', '“Good morning!”'];
      const outs = second ? ['• text → tokens', '• tokens → numbers', '• predict the next'] : ['« Bonjour ! »', '', ''];
      inTx.forEach((e, i) => set(e, { text: ins[i] }));
      show(inCard.g, k); move(inCard.g, 400 - (1 - k) * 60, 560);
      set(inCard.bg, { stroke: second ? C.violet : C.cyan });
      const ok = p(t, (second ? T.summarize : T.translate) + 1.2, 0.8);
      outTx.forEach((e, i) => { set(e, { text: outs[i] }); show(e, clamp(ok * 3 - i)); });
      show(outCard.g, ok);
      arrows.forEach(ar => draw(ar, k));
      set(model.glow, { opacity: 0.1 + 0.3 * vis(t, T.different, T.teach) });
    }
    // ---------- C ----------
    const pC = vis(t, T.teach - 0.2, T.limit - 0.2, 0.6, 0.6);
    show(Cg, pC);
    if (pC > 0) {
      const lt = [T.write, T.cheese, T.pepper];
      lines.forEach((l, i) => {
        show(l.e.g, p(t, lt[i], 0.4)); show(l.ar, p(t, lt[i] + 0.6, 0.3));
        show(l.f.g, i < 2 ? p(t, lt[i] + 1.4, 0.4) : p(t, T.likely + 0.6, 0.5));
        if (i === 2) set(l.f.glow, { opacity: 0.4 * vis(t, T.likely + 0.6, T.notRe + 1) });
      });
      slot3.pulse(t); show(slot3.g, vis(t, T.pepper + 0.8, T.likely + 0.6, 0.3, 0.2));
      cModel.think(t, 0.6 * (1 - p(t, T.notRe, 0.5)));
      show(frozenTx.g, p(t, T.weights, 0.5));
      const nc = p(t, T.newConv, 0.6);
      show(newChat, nc);
      set(ncCursor, { opacity: Math.sin(t * 6) > 0 ? 1 : 0 });
      // examples fade from the prompt when the new conversation starts
      show(ctx.g, 1 - 0.75 * nc);
      move(cModel.g, 1460, 400); lockC.update(t, T.notRe + 0.2, 1460 + 140, 400 - 120, 1);
    }
    // ---------- D ----------
    const pD = p(t, T.limit - 0.2, 0.6);
    show(D, pD);
    if (pD > 0) {
      ansTiles.forEach((tt, i) => show(tt.g, p(t, T.produces + i * 0.18, 0.3)));
      { const k = p(t, T.limit - 0.1, 0.6, easeBack); show(limitTag.g, clamp(k * 2) * (1 - p(t, T.produces + 0.8, 0.5))); move(limitTag.g, 960, 540, lerp(0.5, 1, k) * (1 + 0.04 * Math.sin(t * 6))); }
      set(ansTiles[6].glow, { opacity: 0.5 * p(t, T.smooth, 0.4) });
      set(ansTiles[6].r, { stroke: mix('#5b7486', C.red, p(t, T.smooth, 0.4)) });
      show(notVer.g, p(t, T.smooth + 0.4, 0.4)); move(notVer.g, 960, 700);
      set(likelyBar, { width: 600 * p(t, T.produces + 1, 1.5) });
      show(scale, p(t, T.produces + 0.6, 0.5));
      show(trueMark, p(t, T.notTrue + 0.6, 0.4)); move(trueMark, 330, 0);
    }
  };
}
