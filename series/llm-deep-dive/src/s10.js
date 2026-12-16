// Section 10 — The big picture, like & subscribe, and the temperature teaser.
import { el, set, show, move, g, txt, rect, draw, pointOn, dial, p, pl, vis, lerp, clamp, easeOut, easeBack, mix, hash, C } from './engine.js';
import { tile, rowX, vecStrip, vecVals, weightGrid, scoreBars, modelBox, qSlot, icon, pill, TILE, Q, K, V, SPECIAL } from './kit.js';

export function createS10(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    put: a("Let's put it all"), tokenizer: a('A tokenizer, trained'), cuts: a('cuts text into pieces'), id: a('gives each one an ID'),
    row: a('Each ID picks'), blocks: a('Transformer blocks let'), qkv: a('through Queries, Keys'), refine: a('and refine their'), scores: a('At the end, the model scores'),
    all: a('All of those numbers'), learned: a('were learned the same'), predicting: a('by predicting the next'), measuring: a('measuring the mistake'), adjusting: a('and adjusting'),
    whether: a("And whether it's writing"), poem: a('a poem'), answering: a('answering a question'), app: a('asking an app'), doing: a('the model is doing one'), next: a('predicting the next token', 45),
    like: a('If this helped you'), likeV: a('please like the video'), subscribe: a('and subscribe'),
    question: a('One question is left'), pick: a('so how does it actually'), why: a('And why can the same'), temp: a("That's where temperature"), nextEp: a("it's our next episode"),
    end: cue.duration,
  };

  // ---------- pipeline ----------
  const PIPE = g(root);
  const ST = [
    { x: 190, c: C.ink, lab: 'text' }, { x: 470, c: C.amber, lab: 'tokenizer' }, { x: 760, c: C.teal, lab: 'token IDs' },
    { x: 1030, c: C.amber, lab: 'embedding table' }, { x: 1360, c: C.violet, lab: 'Transformer blocks' }, { x: 1700, c: C.teal, lab: 'next-token scores' },
  ];
  const stages = ST.map((s, i) => {
    const gg = g(PIPE);
    const bg = rect(gg, -125, -170, 250, 340, { r: 24, fill: '#0b1520', stroke: s.c, sw: 3 });
    const lab = txt(gg, 0, 210, s.lab, { size: 26, weight: 800, fill: s.c });
    const glow = rect(gg, -125, -170, 250, 340, { r: 24, fill: s.c, stroke: 'none', attrs: { opacity: 0 } });
    move(gg, s.x, 480);
    return { g: gg, bg, lab, glow };
  });
  const links = ST.slice(0, -1).map((s0, i) => el('path', { d: `M ${s0.x + 130} 480 L ${ST[i + 1].x - 130} 480`, fill: 'none', stroke: ST[i + 1].c, 'stroke-width': 5, 'stroke-linecap': 'round' }, PIPE));
  // contents
  txt(stages[0].g, 0, -40, 'The cat', { size: 34, weight: 700 }); txt(stages[0].g, 0, 10, 'sat on', { size: 34, weight: 700 }); txt(stages[0].g, 0, 60, 'the…', { size: 34, weight: 700 });
  const tkBook = icon(stages[1].g, 'book', 1, C.amber); move(tkBook, 0, -10, 1);
  ['791', '8415', '7731', '389', '279'].forEach((id, i) => { const tt = tile(stages[2].g, id, { size: 28, ci: i, mono: true }); move(tt.g, 0, -128 + i * 64); });
  const embRows = Array.from({ length: 6 }, (_, i) => { const v = vecStrip(stages[3].g, 7, { cw: 22, ch: 22, gap: 3 }); move(v.g, 0, -125 + i * 50); v.setVals(vecVals(i + 610, 7)); return v; });
  const blkGrids = [Q, K, V].map((c, i) => { const w = weightGrid(stages[4].g, 4, 3, 300 + i, { cs: 18, stroke: c }); move(w.g, -70 + i * 70, -70); return w; });
  const blkLayers = [0, 1, 2, 3].map(i => rect(stages[4].g, -90, 30 + i * 30, 180, 18, { r: 8, fill: '#2a1d45', stroke: 'none' }));
  const pBars = scoreBars(stages[5].g, [{ label: 'mat', v: 0.62 }, { label: 'sofa', v: 0.21 }, { label: 'floor', v: 0.09 }], { w: 110, h: 34, gap: 12, lw: 80, size: 22 });
  move(pBars.g, -105, -60);
  const flowDot = el('circle', { r: 14, fill: C.teal, filter: 'url(#glowBig)' }, PIPE);
  const fwdPath = el('path', { d: 'M 190 480 L 1700 480', fill: 'none', stroke: 'none' }, PIPE);
  const backDots = Array.from({ length: 8 }, () => el('circle', { r: 16, fill: C.red, filter: 'url(#glowBig)' }, PIPE));
  const pDials = [1030, 1360, 1700].map(x => { const d = dial(PIPE, 28); move(d.g, x, 790); return d; });
  const loopLabs = ['predict', 'measure the mistake', 'adjust'].map((s, i) => pill(PIPE, s, { size: 28, color: [C.teal, C.red, C.amber][i] }));

  // ---------- three outputs ----------
  const OUT = g(root);
  const outs = [
    { ic: 'chat', c: C.violet, toks: ['Moon', 'light', ' on', ' the'] },
    { ic: 'book', c: C.teal, toks: ['Photo', 'synthesis', ' turns', ' light'] },
    { ic: 'rain', c: SPECIAL, toks: ['‹tool call›', 'weather', '(', 'Taipei'] },
  ].map((o, i) => {
    const gg = g(OUT);
    rect(gg, -560, -80, 1120, 160, { r: 26, fill: '#0c1925', stroke: o.c, sw: 3 });
    const icg = icon(gg, o.ic, 0.6, o.c); move(icg, -480, 0, 0.6);
    const tiles = o.toks.map((w, j) => tile(gg, w.trim(), { size: 34, mono: true, color: o.c }));
    const xs = rowX(tiles, -40, 12);
    tiles.forEach((tt, j) => move(tt.g, xs[j], 0));
    const slot = qSlot(gg, { size: 34 }); move(slot.g, xs[xs.length - 1] + tiles[tiles.length - 1].w / 2 + 70, 0);
    return { g: gg, tiles, slot, sx: xs[xs.length - 1] + tiles[tiles.length - 1].w / 2 + 70 };
  });

  // ---------- like & subscribe ----------
  const LIKE = g(root);
  const likeBtn = g(LIKE);
  const likeBg = rect(likeBtn, -170, -60, 340, 120, { r: 60, fill: '#0c1925', stroke: C.ink, sw: 3 });
  const likeIc = icon(likeBtn, 'like', 0.7, C.ink); move(likeIc, -90, 0, 0.7);
  txt(likeBtn, 40, 4, 'Like', { size: 40, weight: 800 });
  const subBtn = g(LIKE);
  const subBg = rect(subBtn, -220, -60, 440, 120, { r: 60, fill: '#c81e1e', stroke: 'none' });
  txt(subBtn, 0, 4, 'Subscribe', { size: 44, weight: 800, fill: '#fff' });
  move(likeBtn, 760, 540); move(subBtn, 1200, 540);

  // ---------- temperature teaser ----------
  const TEMP = g(root);
  const tBars = scoreBars(TEMP, [{ label: 'mat', v: 0.62 }, { label: 'sofa', v: 0.21 }, { label: 'floor', v: 0.09 }, { label: 'rug', v: 0.05 }], { w: 520, h: 58, gap: 20, lw: 140, size: 36 });
  move(tBars.g, 560, 340);
  const tDial = g(TEMP);
  el('circle', { r: 120, fill: '#1d1a10', stroke: C.orange, 'stroke-width': 6 }, tDial);
  const tNeedle = el('line', { x1: 0, y1: 0, x2: 0, y2: -96, stroke: C.orange, 'stroke-width': 12, 'stroke-linecap': 'round' }, tDial);
  txt(tDial, 0, 172, 'TEMPERATURE', { size: 36, weight: 800, fill: C.orange, ls: '0.12em' });
  move(tDial, 1520, 480);
  const teaserRow = ['The', 'cat', 'sat', 'on', 'the'].map((w, i) => tile(TEMP, w, { size: 40, ci: i }));
  const pickTile = tile(TEMP, 'mat', { size: 40, color: C.teal });
  const nextEp = pill(TEMP, 'NEXT EPISODE · TEMPERATURE', { size: 34, color: C.orange, weight: 800 });

  return function update(t) {
    // ---------- pipeline ----------
    const pP = vis(t, 0, T.whether - 0.3, 0.5, 0.6);
    show(PIPE, pP);
    if (pP > 0) {
      const at = [T.tokenizer - 0.4, T.tokenizer, T.id - 0.3, T.row, T.blocks, T.scores];
      stages.forEach((s, i) => {
        const on = p(t, at[i], 0.6);
        show(s.g, 0.25 + 0.75 * on);
        move(s.g, ST[i].x, 480 + (1 - on) * 30);
        const hot = vis(t, at[i], (at[i + 1] || T.all) + 0.4, 0.3, 0.6);
        set(s.glow, { opacity: 0.12 * hot });
        set(s.bg, { 'stroke-width': 3 + 3 * hot });
      });
      embRows.forEach((r, i) => r.setVals(vecVals(i + 610, 7).map((v, j) => v + 0.2 * Math.sin(t * 2 + i + j) * vis(t, T.learned, T.whether))));
      blkGrids.forEach(w => w.nudge(t, 0.1 + 0.4 * vis(t, T.qkv, T.scores)));
      blkLayers.forEach((L, i) => set(L, { fill: mix('#2a1d45', C.violet, 0.5 * vis(t, T.refine, T.scores) * (0.5 + 0.5 * Math.sin(t * 6 - i))) }));
      pBars.set(p(t, T.scores + 0.4, 1.2), 0, p(t, T.scores + 1.6, 0.4));
      const at2 = [T.tokenizer, T.id - 0.3, T.row, T.blocks, T.scores];
      links.forEach((L, i) => { draw(L, p(t, at2[i] - 0.3, 0.5)); set(L, { opacity: 0.5 + 0.5 * vis(t, at2[i] - 0.3, at2[i] + 1.5, 0.2, 0.6) }); });
      // forward dot travels the pipeline while the stages are introduced
      const fk = clamp((t - T.tokenizer) / (T.scores + 1 - T.tokenizer));
      const fp = pointOn(fwdPath, fk);
      set(flowDot, { cx: fp.x, cy: fp.y - 205 }); show(flowDot, fk > 0 && fk < 1 ? 1 : 0);
      // backward wave (learning)
      const bk = pl(t, T.learned, 3.0);
      const bk2 = pl(t, T.adjusting, 2.4);
      backDots.forEach((d, i) => {
        const f = clamp((t < T.adjusting ? bk : bk2) * 1.25 - i * 0.04);
        const pt = pointOn(fwdPath, 1 - f);
        set(d, { cx: pt.x, cy: pt.y + 250 }); show(d, f > 0 && f < 1 ? 0.9 - i * 0.08 : 0);
      });
      pDials.forEach((d, i) => { show(d.g, p(t, T.all, 0.5)); d.setValue(Math.sin(i * 2) + 0.6 * Math.sin(t * 1.5 + i) * vis(t, T.adjusting, T.whether)); });
      loopLabs.forEach((l, i) => { move(l.g, 640 + i * 340, 900); show(l.g, p(t, [T.predicting, T.measuring, T.adjusting][i], 0.4)); });
    }

    // ---------- three outputs ----------
    const pO = vis(t, T.whether - 0.3, T.like - 0.2, 0.6, 0.6);
    show(OUT, pO);
    if (pO > 0) {
      const at = [T.poem, T.answering, T.app];
      outs.forEach((o, i) => {
        const on = p(t, at[i] - 0.2, 0.5, easeOut);
        move(o.g, 960 + (1 - on) * 80, 300 + i * 220); show(o.g, on);
        o.tiles.forEach((tt, j) => show(tt.g, p(t, at[i] + j * 0.15, 0.3)));
        o.slot.pulse(t + i);
        move(o.slot.g, o.sx, 0, 1 + 0.25 * vis(t, T.next - 0.1, T.next + 1, 0.2, 0.5));
      });
    }

    // ---------- like & subscribe ----------
    const pL = vis(t, T.like - 0.2, T.question - 0.2, 0.5, 0.6);
    show(LIKE, pL);
    if (pL > 0) {
      const lk = p(t, T.likeV + 0.3, 0.4, easeBack);
      set(likeBg, { fill: mix('#0c1925', '#1d4ed8', lk), stroke: mix(C.ink, '#93c5fd', lk) });
      move(likeBtn, 740, 540, 1 + 0.12 * vis(t, T.likeV + 0.3, T.likeV + 1.2, 0.2, 0.4));
      const sk = p(t, T.subscribe, 0.4, easeBack);
      set(subBg, { fill: mix('#c81e1e', '#3f3f46', sk) });
      move(subBtn, 1200, 540, 1 + 0.12 * vis(t, T.subscribe, T.subscribe + 1, 0.2, 0.4));
    }

    // ---------- temperature teaser ----------
    const pT = p(t, T.question - 0.2, 0.6);
    show(TEMP, pT);
    if (pT > 0) {
      const xs = rowX([...teaserRow, pickTile], 760, 12);
      teaserRow.forEach((tt, i) => move(tt.g, xs[i], 820));
      const temp = 0.5 + 0.5 * Math.sin((t - T.why) * 1.3);
      const tempOn = p(t, T.why - 0.6, 0.6);
      set(tNeedle, { transform: `rotate(${lerp(-120, 120, tempOn * temp + (1 - tempOn) * 0.35)})` });
      show(tDial, p(t, T.why - 0.8, 0.6, easeBack));
      // the chosen token flickers between candidates
      const picks = ['mat', 'sofa', 'mat', 'floor', 'mat', 'rug'];
      const flick = t > T.why ? picks[Math.floor((t - T.why) * 2.2) % picks.length] : 'mat';
      set(pickTile.tx, { text: flick });
      move(pickTile.g, xs[5], 820); show(pickTile.g, p(t, T.pick, 0.4));
      const sel = ['mat', 'sofa', 'floor', 'rug'].indexOf(flick);
      tBars.set(p(t, T.question + 0.4, 1.2), t > T.why ? sel : 0, p(t, T.pick, 0.4));
      show(nextEp.g, p(t, T.temp + 0.6, 0.5)); move(nextEp.g, 960, 160, lerp(1.2, 1, p(t, T.temp + 0.6, 0.5)));
    }
  };
}
