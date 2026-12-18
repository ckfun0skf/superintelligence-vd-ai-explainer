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
  const wholeX = icon(wholeG, 'cross', 1.4, C.red);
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
      sameTags.forEach((tg, i) => {
        const at = [T.sameMsg, T.sameModel][i];
        const k = p(t, at - 0.1, 0.4, easeBack);
        move(tg.g, -170 + i * 330, chat.h / 2 + 60, Math.max(0.01, k)); show(tg.g, clamp(k * 2) * (1 - shrink));
      });
      show(chat.ab, 1 - shrink); show(chat.ub, 1 - shrink); show(chat.rg, 1 - shrink);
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
      show(wholeX, p(t, T.whole + 1.2, 0.3)); move(wholeX, 300, 0, 1.4);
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
      move(tokLab.g, lerp(960, sx, fk), lerp(380, 760, fk) - Math.sin(fk * Math.PI) * 120 - 80); show(tokLab.g, vis(t, T.token - 0.2, T.adds + 0.2, 0.3, 0.3));
      // small forks above every token: each one was a choice
      forks.forEach((f, i) => {
        const k = p(t, T.choices + i * 0.12, 0.4, easeBack);
        if (i < shown) { move(f, xs[i], 690, Math.max(0.01, k)); show(f, clamp(k) * vis(t, T.choices - 0.2, T.end + 1, 0.2, 0.3)); } else show(f, 0);
      });
      // last: the slot grows with the question
      move(slot.g, xs[shown], 760, 1 + 0.3 * p(t, T.how, 0.6, easeBack));
    }
  };
}
