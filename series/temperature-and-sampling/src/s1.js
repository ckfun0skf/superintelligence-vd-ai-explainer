// Section 1 — Same question, different answers; the next-token loop in 30 seconds.
import { el, set, show, move, g, txt, rect, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { tile, rowX, qSlot, modelBox, pill, icon } from './kit.js';
import { chatWindow, typed } from './kit4.js';

export function createS1(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const e = (s, after) => cue.end(s, after);
  const T = {
    ask: a('Ask an AI chatbot'), name: a('a name for a cat'), says: a('It says'), whiskers: a('Whiskers and Oolong'),
    press: a('Now press the regenerate'), sameConv: a('Same conversation'), thisTime: a('This time'), nine: a('Nine Lives'),
    once: a('Once more'), sleepy: a('The Sleepy Tabby'), sameMsg: a('Same message', a('Once more')), sameModel: a('Same model', a('Once more')), three: a('Three different answers'),
    broken: a('Is something broken'), notAll: a('Not at all'), somewhere: a('Somewhere inside'), choice: a('moment of choice'),
    watch: a("And today we're going"), step: a('step by step'),
    first: a('First, a thirty-second'), whole: a("doesn't produce a whole"), reads: a('It reads the text'), predicts: a('predicts the next small'),
    token: a('called a token'), adds: a('adds it to the text'), repeats: a('and repeats'),
    every: a('So every answer'), choices: a('many small choices'), oneAt: a('one token at a time'), question: a('The question is'), how: a('how is each one'),
    end: cue.duration,
  };
  const REGEN = [T.press + 0.9, T.once - 0.3].map(x => cue.mark('click', x));
  const ANS = ['Whiskers & Oolong', 'Nine Lives Tea House', 'The Sleepy Tabby'];
  const USER = 'Suggest a name for a cat café in Taipei';

  // ---------- chat ----------
  const CHAT = g(root);
  const chat = chatWindow(CHAT, 980, 520);
  const sameTags = ['same message', 'same model'].map(s => pill(CHAT, '✓ ' + s, { size: 26, color: C.teal }));
  // "AI is typing…" bubble while each answer is on its way
  const dots = g(chat.g);
  rect(dots, 0, 0, 118, 70, { r: 22, fill: '#12303a', stroke: '#2b5560', sw: 2 });
  const dotC = [0, 1, 2].map(i => el('circle', { cx: 32 + i * 27, cy: 35, r: 8, fill: C.teal }, dots));
  // the pointer that presses Regenerate
  const cursor = g(CHAT);
  el('path', { d: 'M 0 0 L 0 46 L 12 35 L 21 56 L 30 52 L 21 32 L 38 32 Z', fill: '#fff', stroke: '#0b1218', 'stroke-width': 3, 'stroke-linejoin': 'round' }, cursor);
  const clickRing = el('circle', { r: 10, fill: 'none', stroke: C.teal, 'stroke-width': 4 }, CHAT);
  // stacked answer cards (right)
  const CARDS = g(root);
  const cards = ANS.map((s, i) => {
    const gg = g(CARDS);
    const bg = rect(gg, -250, -46, 500, 92, { r: 22, fill: '#0f2530', stroke: [C.teal, C.cyan, C.violet][i], sw: 3 });
    txt(gg, -220, 2, `#${i + 1}`, { size: 24, weight: 800, fill: [C.teal, C.cyan, C.violet][i], anchor: 'start', mono: true });
    txt(gg, 20, 2, s, { size: 32, weight: 700 });
    return { g: gg, bg };
  });
  const broke = g(root);
  const brokeQ = txt(broke, 0, 0, '?', { size: 120, weight: 800, fill: C.red });
  const brokeOk = icon(broke, 'check', 1.6, C.green);
  // the glowing point of choice
  const PT = g(root);
  const ptGlow = el('circle', { r: 60, fill: C.teal, opacity: 0.35, filter: 'url(#glowBig)' }, PT);
  const ptCore = el('circle', { r: 16, fill: '#e6fffb' }, PT);
  const ptRing = el('circle', { r: 40, fill: 'none', stroke: C.teal, 'stroke-width': 4 }, PT);
  const ptLab = txt(PT, 0, 96, 'the choice', { size: 34, weight: 800, fill: C.teal, ls: '0.08em' });

  // ---------- next-token loop ----------
  const LOOP = g(root);
  const model = modelBox(LOOP, 420, 300, { label: 'LANGUAGE MODEL' });
  move(model.g, 960, 360);
  const wholeG = g(LOOP);
  const whole = rect(wholeG, -330, -60, 660, 120, { r: 22, fill: '#0f2530', stroke: '#35546a', sw: 3 });
  txt(wholeG, 0, 2, 'a whole answer at once', { size: 34, weight: 700, fill: C.dim });
  const wholeX = el('line', { x1: -232, y1: 2, x2: -232, y2: 2, stroke: C.red, 'stroke-width': 6, 'stroke-linecap': 'round' }, wholeG);
  // reads ↑ / predicts ↓ — the text and the model, connected
  const flow = [C.cyan, C.amber].map((col, i) => {
    const gg = g(LOOP);
    const path = el('path', { d: '', fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round' }, gg);
    const head = el('path', { d: 'M -13 -9 L 0 0 L -13 9', fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gg);
    const dot = el('circle', { r: 7, fill: '#fff' }, gg);
    const lab = txt(gg, 0, 0, i ? 'predicts' : 'reads', { size: 30, weight: 800, fill: col });
    return { g: gg, path, head, dot, lab };
  });
  const qPt = (P, s) => [lerp(lerp(P[0][0], P[1][0], s), lerp(P[1][0], P[2][0], s), s), lerp(lerp(P[0][1], P[1][1], s), lerp(P[1][1], P[2][1], s), s)];
  const qPart = (P, s) => { const a1 = [lerp(P[0][0], P[1][0], s), lerp(P[0][1], P[1][1], s)], e = qPt(P, s); return { d: `M ${P[0][0]} ${P[0][1]} Q ${a1[0]} ${a1[1]} ${e[0]} ${e[1]}`, e, tan: [e[0] - a1[0], e[1] - a1[1]] }; };
  const WORDS0 = ['The', 'cat', 'sat', 'on', 'the'];
  const NEXT = ['mat', 'and', 'fell', 'asleep'];
  const rowTiles = [...WORDS0, ...NEXT].map((w, i) => tile(LOOP, w, { size: 40, ci: i }));
  const slot = qSlot(LOOP, { size: 40 });
  const tokLab = pill(LOOP, 'one token', { size: 26, color: C.amber });
  const flyer = tile(LOOP, 'mat', { size: 40, ci: 5 });
  const forks = Array.from({ length: 9 }, () => {
    const gg = g(LOOP);
    el('path', { d: 'M 0 18 L 0 0 M 0 0 L -14 -16 M 0 0 L 0 -20 M 0 0 L 14 -16', fill: 'none', stroke: C.amber, 'stroke-width': 4, 'stroke-linecap': 'round' }, gg);
    return gg;
  });

  return function update(t) {
    // ---------- chat window ----------
    const pChat = vis(t, T.ask - 0.6, T.choice + 0.6, 0.7, 0.7);
    show(CHAT, pChat);
    if (pChat > 0) {
      const slide = p(t, T.says + 1.2, 0.9);
      const shrink = p(t, T.somewhere, 1.2);
      move(CHAT, lerp(960, 640, slide), 520 + (1 - p(t, T.ask - 0.6, 0.8, easeOut)) * 60, lerp(1, 0.9, slide) * lerp(1, 0.96, shrink));
      chat.user(USER, p(t, T.ask, T.name + 1.6 - T.ask, k => k));
      // which answer is on screen
      const regen = REGEN;
      let idx = 0; if (t >= regen[0]) idx = 1; if (t >= regen[1]) idx = 2;
      const startTy = [T.says + 0.3, T.thisTime + 0.4, T.once + 0.5][idx];
      const ty = clamp((t - startTy) / 1.2);
      const erase = idx < 2 ? clamp((t - (regen[idx] - 0.45)) / 0.35) : 0;
      chat.answer(ANS[idx], ty * (1 - erase));
      const spinK = Math.max(...regen.map(r => clamp((t - (r - 0.5)) / 0.6)));
      const spinA = regen.reduce((acc, r) => acc + 360 * easeIO(clamp((t - (r - 0.5)) / 0.6)), 0);
      chat.regen(-chat.w / 2 + 70, chat.h / 2 - 60, spinA, Math.max(vis(t, T.press, T.sameConv + 0.4, 0.3, 0.4), vis(t, regen[1] - 0.6, regen[1] + 0.3, 0.2, 0.3)) + 0 * spinK);
      const waits = [[T.name + 1.7, T.says + 0.3], [regen[0] + 0.15, T.thisTime + 0.4], [regen[1] + 0.15, T.once + 0.5]];
      const wk = Math.max(...waits.map(([a0, b0]) => vis(t, a0, b0, 0.2, 0.15)));
      move(dots, -chat.w / 2 + 40, -chat.h / 2 + 210); show(dots, wk * (1 - shrink));
      dotC.forEach((d, i) => set(d, { cy: 35 - 9 * Math.max(0, Math.sin(t * 9 - i * 0.9)), opacity: 0.45 + 0.55 * Math.max(0, Math.sin(t * 9 - i * 0.9)) }));
      // pointer: glides in, presses Regenerate, drifts aside, presses again
      const RGX = -chat.w / 2 + 70, RGY = chat.h / 2 - 60;
      const legs = [[regen[0] - 1.5, regen[0] - 0.05, 260, 420, RGX, RGY], [regen[0] + 0.5, regen[0] + 1.6, RGX, RGY, RGX + 170, RGY + 120], [regen[1] - 1.4, regen[1] - 0.05, RGX + 170, RGY + 120, RGX, RGY], [regen[1] + 0.6, regen[1] + 1.8, RGX, RGY, 330, 430]];
      let cx = 260, cy = 420;
      for (const [t0, t1, x0, y0, x1, y1] of legs) if (t >= t0) { const k = easeIO(clamp((t - t0) / (t1 - t0))); cx = lerp(x0, x1, k); cy = lerp(y0, y1, k); }
      const down = Math.max(...regen.map(c => vis(t, c - 0.06, c + 0.08, 0.05, 0.1)));
      move(cursor, cx + 4, cy + 4, 1 - 0.15 * down);
      show(cursor, vis(t, regen[0] - 1.5, regen[1] + 1.8, 0.3, 0.4) * (1 - shrink));
      const ck = Math.max(...regen.map(c => (t >= c ? clamp((t - c) / 0.5) : 0) * (t < c + 0.5 ? 1 : 0)));
      set(clickRing, { cx: RGX, cy: RGY, r: 30 + 40 * easeOut(ck), opacity: ck > 0 ? 0.9 * (1 - ck) : 0 });
      sameTags.forEach((tg, i) => {
        const at = [T.sameMsg, T.sameModel][i];
        const k = p(t, at - 0.1, 0.4, easeBack);
        move(tg.g, -170 + i * 330, chat.h / 2 + 60, Math.max(0.01, k)); show(tg.g, clamp(k * 2) * (1 - shrink));
      });
      const clear = p(t, T.somewhere - 0.2, 0.6); show(chat.ab, 1 - clear); show(chat.ub, 1 - clear); show(chat.rg, 1 - clear);
    }
    // answer cards stack on the right
    const pCards = vis(t, T.says + 1.6, T.somewhere + 0.6, 0.5, 0.8);
    show(CARDS, pCards);
    if (pCards > 0) {
      const merge = p(t, T.somewhere, 1.2);
      cards.forEach((c, i) => {
        const k = p(t, [T.says + 1.6, T.thisTime + 1.7, T.once + 1.8][i], 0.6, easeOut);
        const x = lerp(1500, 640, merge), y = lerp(360 + i * 130, 520, merge);
        move(c.g, x + (1 - k) * 200, y, lerp(1, 0.2, merge) * (1 + 0.06 * vis(t, T.three + i * 0.35, T.three + i * 0.35 + 0.6, 0.15, 0.3)));
        show(c.g, k * (1 - merge * 0.9));
        set(c.bg, { 'stroke-width': 3 + 4 * vis(t, T.three + i * 0.35, T.three + i * 0.35 + 0.6, 0.15, 0.3) });
      });
    }
    // broken?  no.
    const pB = vis(t, T.broken - 0.1, T.somewhere - 0.3, 0.3, 0.4);
    show(broke, pB);
    if (pB > 0) {
      move(broke, 1500, 780, 1 + 0.05 * Math.sin(t * 9) * (1 - p(t, T.notAll, 0.3)));
      show(brokeQ, 1 - p(t, T.notAll, 0.3)); show(brokeOk, p(t, T.notAll, 0.3));
      move(brokeOk, 0, 0, 1.6);
    }
    // the moment of choice
    const pP = vis(t, T.somewhere + 0.6, T.first + 0.4, 0.6, 0.6);
    show(PT, pP);
    if (pP > 0) {
      const zoom = p(t, T.step, 1.4, easeIO);
      move(PT, lerp(640, 960, zoom), lerp(520, 520, zoom), lerp(1, 2.2, zoom));
      const k = 0.5 + 0.5 * Math.sin(t * 4);
      set(ptGlow, { r: 50 + 20 * k }); set(ptRing, { r: 36 + 30 * ((t * 0.8) % 1), opacity: 1 - ((t * 0.8) % 1) });
      show(ptLab, p(t, T.choice, 0.5) * (1 - zoom));
      set(ptCore, { r: 14 + 4 * k });
    }

    // ---------- the loop ----------
    const pL = vis(t, T.first, T.end + 1, 0.7, 0.5);
    show(LOOP, pL);
    if (pL > 0) {
      model.think(t, 0.3 + 0.7 * vis(t, T.predicts - 0.3, T.adds, 0.3, 0.4) + 0.5 * vis(t, T.repeats, T.every, 0.2, 0.5), 1);
      show(model.g, p(t, T.first + 0.2, 0.6));
      // "a whole answer at once" — crossed out
      const pW = vis(t, T.whole - 0.2, T.reads, 0.4, 0.4);
      show(wholeG, pW); move(wholeG, 960, 640, 1);
      const sk = p(t, T.whole + 1.2, 0.4, easeOut);
      set(wholeX, { x2: lerp(-232, 232, sk), opacity: sk > 0 ? 1 : 0 });
      set(whole, { stroke: mix('#35546a', C.red, sk) });
      // the row of tokens + slot
      const shown = 5 + (t >= T.adds ? 1 : 0) + Math.min(3, Math.max(0, Math.floor((t - T.repeats) / 0.75) + (t >= T.repeats ? 1 : 0)));
      const vis5 = p(t, T.reads - 0.3, 0.6);
      const live = rowTiles.slice(0, shown);
      const xs = rowX([...live, slot], 960, 14);
      rowTiles.forEach((tt, i) => {
        if (i < shown) {
          const k = i < 5 ? vis5 : p(t, i === 5 ? T.adds : T.repeats + (i - 6) * 0.75, 0.3);
          move(tt.g, xs[i], 760 + (1 - k) * 20); show(tt.g, k);
          set(tt.glow, { opacity: 0.35 * vis(t, T.reads + i * 0.25, T.reads + i * 0.25 + 0.6, 0.2, 0.3) });
        } else show(tt.g, 0);
      });
      slot.pulse(t);
      move(slot.g, xs[shown], 760); show(slot.g, vis5);
      // "mat" comes out of the model and drops into the slot
      const fk = p(t, T.predicts + 0.3, 1.0, easeIO);
      const land = p(t, T.adds, 0.5);
      const sx = xs[5] ?? 1500;
      move(flyer.g, lerp(960, sx, fk), lerp(380, 760, fk) - Math.sin(fk * Math.PI) * 120, lerp(0.6, 1, fk));
      show(flyer.g, fk > 0 && land < 1 ? 1 : 0);
      move(tokLab.g, lerp(960, sx + 140, fk), lerp(380, 760, fk) - Math.sin(fk * Math.PI) * 120 - 80); show(tokLab.g, vis(t, T.token - 0.2, T.adds + 0.2, 0.3, 0.3));
      // small forks above every token: each one was a choice
      forks.forEach((f, i) => {
        const k = p(t, T.choices + i * 0.12, 0.4, easeBack);
        if (i < shown) { move(f, xs[i], 690, Math.max(0.01, k)); show(f, clamp(k) * vis(t, T.choices - 0.2, T.end + 1, 0.2, 0.3)); } else show(f, 0);
      });
      // reads (text → model) and predicts (model → the empty slot)
      const busy = vis(t, T.repeats, T.every, 0.3, 0.5);
      const routes = [
        [[xs[0] - rowTiles[0].w / 2 - 12, 760], [Math.min(620, xs[0] - 200), 470], [744, 400]],
        [[1176, 400], [Math.max(1300, xs[shown] + 80), 470], [xs[shown], 712]],
      ];
      flow.forEach((f, i) => {
        const P = routes[i];
        const k = p(t, (i ? T.predicts : T.reads) + 0.1, 0.8, easeOut) * (1 - p(t, T.how - 0.4, 0.5) * 0.6);
        const part = qPart(P, Math.max(0.001, p(t, (i ? T.predicts : T.reads) + 0.1, 0.8, easeOut)));
        set(f.path, { d: part.d }); show(f.g, k > 0.01 ? clamp(k * 3) * lerp(1, 0.4, p(t, T.how - 0.4, 0.5)) : 0);
        const ang = Math.atan2(part.tan[1], part.tan[0]) * 180 / Math.PI;
        set(f.head, { transform: `translate(${part.e[0]} ${part.e[1]}) rotate(${ang})` });
        const mid = qPt(P, 0.5);
        set(f.lab, { x: mid[0] + (i ? 70 : -70), y: mid[1] }); show(f.lab, p(t, (i ? T.predicts : T.reads) + 0.5, 0.4));
        // a pulse runs along each arrow while the loop repeats
        const u = (t * 1.25 + i * 0.5) % 1, dp = qPt(P, u);
        set(f.dot, { cx: dp[0], cy: dp[1] }); show(f.dot, (vis(t, (i ? T.predicts : T.reads) + 0.9, T.every, 0.3, 0.4) * 0.5 + busy * 0.5) * Math.sin(u * Math.PI));
      });
      // last: the slot grows with the question
      move(slot.g, xs[shown], 760, 1 + 0.3 * p(t, T.how, 0.6, easeBack));
    }
  };
}
