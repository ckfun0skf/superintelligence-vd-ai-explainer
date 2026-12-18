// Section 5 — One pick changes the whole answer: spin per token, branching continuations,
// and what did / didn't change (the model vs the text it reads).
import { el, set, show, move, g, txt, rect, draw, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { tile, rowX, modelBox, pill, lockBadge } from './kit.js';
import { probs, rnd } from './model.js';
import { wheel, typed, COLORS } from './kit4.js';

const P1 = probs(1);

export function createS5(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const e = (s, after) => cue.end(s, after);
  const T = {
    why: a("Here's why"), once: a("doesn't spin just once"), every: a('It spins for every'), each: a('And each pick'), reads: a('the model reads next'),
    pickMat: a('Pick "mat"'), matCont: a('on the mat and'), matEnd: e('in the sun'),
    pickSofa: a('Pick "sofa"'), sofaCont: a('on the sofa'), sofaEnd: e('come home'),
    one: a('One different choice'), everyWord: a('every word after'),
    that: a('That is how'), whiskers: a('Whiskers and Oolong'), sleepy: a('The Sleepy Tabby'), next: a('the next', a('The Sleepy Tabby')),
    notice: a('And notice'), learned: a('Everything the model learned'), same: a('exactly the same'),
    once2: a('But once a different'), textChanged: a('the text it was reading'), scores: a('so did its scores'),
    sameModel: a('The same model simply'), start: a('different starting point'),
    end: cue.duration,
  };

  // ---------- A: one spin per token ----------
  const A = g(root);
  const WX = 400, WY = 720;
  const wh = wheel(A, 190, { labelSize: 24 });
  move(wh.g, WX, WY);
  const spinLab = txt(A, WX, WY - 280, '', { size: 30, weight: 800, fill: C.amber, mono: true });
  const SENT = ['The', 'cat', 'sat', 'on', 'the', 'mat', 'and', 'fell', 'asleep', 'in', 'the', 'sun', '.'];
  const toks = SENT.map((w, i) => tile(A, w, { size: 36, ci: i }));
  const tx = rowX(toks, 1180, 10);
  // Sentence starts with 5 tokens; from T.once a new token arrives every DT seconds.
  const K0 = 5, DT = Math.max(0.9, (T.pickMat - 1.4 - T.once) / (SENT.length - K0));
  const tokAt = i => (i < K0 ? -1 : T.once + 0.4 + (i - K0) * DT + DT * 0.75);
  SENT.forEach((_, i) => { if (i >= K0) cue.mark('soft', tokAt(i)); });
  const bracket = el('path', { d: '', fill: 'none', stroke: C.teal, 'stroke-width': 4, 'stroke-linecap': 'round' }, A);
  const brLab = txt(A, 0, 0, 'the text the model reads next', { size: 28, weight: 800, fill: C.teal });
  const feed = el('path', { d: '', fill: 'none', stroke: C.amber, 'stroke-width': 4, 'stroke-dasharray': '10 8' }, A);
  const RY = 430;
  const labsW = [...wh.rot.querySelectorAll('text')];
  const WHEELS = SENT.map((_, i) => { const r = [0, 1, 2, 3, 4].map(k => 0.15 + Math.pow(rnd(i * 7 + k), 2)); r.sort((x, y) => y - x); const s2 = r.reduce((x, y) => x + y, 0); return r.map(v => v / s2); });

  // ---------- B: the branching story ----------
  const B = g(root);
  const rootTiles = ['The', 'cat', 'sat', 'on', 'the'].map((w, i) => tile(B, w, { size: 34, ci: i }));
  const rx = rowX(rootTiles, 360, 10);
  rootTiles.forEach((t1, i) => move(t1.g, rx[i], 540));
  const FX = 660, FY = 540;
  const brU = el('path', { d: `M ${FX - 40} ${FY} C ${FX + 40} ${FY}, ${FX + 20} 380, ${FX + 110} 380`, fill: 'none', stroke: COLORS[0], 'stroke-width': 5 }, B);
  const brD = el('path', { d: `M ${FX - 40} ${FY} C ${FX + 40} ${FY}, ${FX + 20} 700, ${FX + 110} 700`, fill: 'none', stroke: COLORS[1], 'stroke-width': 5 }, B);
  const tMat = tile(B, 'mat', { size: 38, color: COLORS[0] }); move(tMat.g, FX + 170, 380);
  const tSofa = tile(B, 'sofa', { size: 38, color: COLORS[1] }); move(tSofa.g, FX + 180, 700);
  const contU = txt(B, FX + 240, 382, '', { size: 38, weight: 600, anchor: 'start' });
  const contD = txt(B, FX + 262, 702, '', { size: 38, weight: 600, anchor: 'start' });
  const boxU = rect(B, FX + 110, 330, 1080, 100, { r: 24, fill: 'none', stroke: COLORS[0], sw: 3 });
  const boxD = rect(B, FX + 110, 650, 1140, 100, { r: 24, fill: 'none', stroke: COLORS[1], sw: 3 });
  const forkG = g(B);
  const forkGlow = el('circle', { r: 46, fill: C.amber, opacity: 0.3, filter: 'url(#glowBig)' }, forkG);
  const forkRing = el('circle', { r: 30, fill: 'none', stroke: C.amber, 'stroke-width': 5 }, forkG);
  el('circle', { r: 10, fill: C.amber }, forkG);
  move(forkG, FX - 40, FY);
  const forkLab = pill(B, 'one different pick', { size: 28, color: C.amber, weight: 800 });
  const ripple = Array.from({ length: 2 }, (_, i) => el('circle', { r: 0, fill: 'none', stroke: C.amber, 'stroke-width': 3 }, B));
  const MATC = 'and fell asleep in the sun.', SOFAC = ', waiting for its owner to come home.';

  // ---------- B2: the café names ----------
  const B2 = g(root);
  const q = g(B2);
  rect(q, -300, -44, 600, 88, { r: 22, fill: '#1e3a5f', stroke: 'none' });
  txt(q, 0, 2, 'a name for a cat café in Taipei', { size: 30, weight: 600 });
  move(q, 360, 830);
  const nU = el('path', { d: 'M 660 830 C 740 830, 720 760, 800 760', fill: 'none', stroke: C.teal, 'stroke-width': 5 }, B2);
  const nD = el('path', { d: 'M 660 830 C 740 830, 720 900, 800 900', fill: 'none', stroke: C.violet, 'stroke-width': 5 }, B2);
  const n1 = tile(B2, 'Whiskers', { size: 36, color: C.teal }); move(n1.g, 800 + n1.w / 2 + 10, 760);
  const n2 = tile(B2, 'The', { size: 36, color: C.violet }); move(n2.g, 800 + n2.w / 2 + 10, 900);
  const r1 = txt(B2, 800 + n1.w + 30, 762, '', { size: 38, weight: 700, anchor: 'start' });
  const r2 = txt(B2, 800 + n2.w + 30, 902, '', { size: 38, weight: 700, anchor: 'start' });
  const tags2 = [pill(B2, 'one time', { size: 24, color: C.teal }), pill(B2, 'the next', { size: 24, color: C.violet })];

  // ---------- C: what did and didn't change ----------
  const CC = g(root);
  const cTitle = txt(CC, 960, 150, 'What changed?', { size: 52, weight: 800, fill: C.ink });
  const model = modelBox(CC, 360, 280, { label: 'SAME MODEL' });
  move(model.g, 960, 600);
  const lock = lockBadge(CC, { r: 38 });
  const learned = pill(CC, '✓ everything it learned · unchanged', { size: 28, color: C.amber });
  const ins = [['…sat on the', 'mat'], ['…sat on the', 'sofa']].map(([s, w], i) => {
    const gg = g(CC);
    rect(gg, -270, -46, 540, 92, { r: 22, fill: '#0f2530', stroke: COLORS[i], sw: 3 });
    txt(gg, 40, 2, s, { size: 32, weight: 600, anchor: 'end' });
    const tl = tile(gg, w, { size: 32, color: COLORS[i] }); move(tl.g, 60 + tl.w / 2, 0);
    return gg;
  });
  const inLab = txt(CC, 340, 370, 'the text it reads', { size: 28, weight: 800, fill: C.cyan });
  const NEXTS = [[['and', 0.46], ['.', 0.22], ['all', 0.12]], [[',', 0.38], ['and', 0.24], ['all', 0.10]]];
  const outs = NEXTS.map((rows, i) => {
    const gg = g(CC);
    rect(gg, -230, -90, 460, 180, { r: 22, fill: '#0b1520', stroke: COLORS[i], sw: 2 });
    const bars = rows.map(([w, v], j) => {
      txt(gg, -150, -50 + j * 50, w, { size: 28, weight: 800, anchor: 'end', mono: true, fill: C.ink });
      rect(gg, -130, -66 + j * 50, 320, 32, { r: 8, fill: '#122230', stroke: 'none' });
      return [rect(gg, -130, -66 + j * 50, 0, 32, { r: 8, fill: COLORS[i], stroke: 'none' }), v];
    });
    return { g: gg, bars };
  });
  const outLab = txt(CC, 1580, 330, 'its next-token scores', { size: 28, weight: 800, fill: C.cyan });
  const wires = [0, 1].flatMap(i => [
    el('path', { d: `M 610 ${620 + (i ? 160 : -160)} C 700 ${620 + (i ? 160 : -160)}, 700 ${600 + (i ? 40 : -40)}, 780 ${600 + (i ? 40 : -40)}`, fill: 'none', stroke: COLORS[i], 'stroke-width': 4 }, CC),
    el('path', { d: `M 1140 ${600 + (i ? 40 : -40)} C 1220 ${600 + (i ? 40 : -40)}, 1260 ${620 + (i ? 160 : -160)}, 1350 ${620 + (i ? 160 : -160)}`, fill: 'none', stroke: COLORS[i], 'stroke-width': 4 }, CC),
  ]);
  const endPill = pill(CC, 'same model · different starting point', { size: 34, color: C.teal, weight: 800 });

  return function update(t) {
    // ---------- A ----------
    const pA = vis(t, 0, T.pickMat - 0.4, 0.5, 0.5);
    show(A, pA);
    if (pA > 0) {
      move(wh.g, WX, WY, lerp(0.5, 1, p(t, 0, 0.8, easeBack)));
      // each spin: fast start, settle on the token's slice at tokAt(i)
      const iNow = SENT.findIndex((_, i) => i >= K0 && t < tokAt(i));
      const lastLanded = SENT.reduce((m, _, i) => (i >= K0 && t >= tokAt(i) ? i : m), -1);
      let ang = 0;
      if (t > T.once) {
        const i = iNow < 0 ? SENT.length - 1 : iNow;
        const t1 = tokAt(i), t0 = t1 - DT * 0.75;
        const landAt = j => (j === K0 ? wh.angleFor(P1, 0, 0.5) : -360 * (0.1 + 0.8 * rnd(j))) - 360 * 2 * (j - K0 + 1);
        ang = iNow < 0 ? landAt(i) : lerp(i === K0 ? 0 : landAt(i - 1), landAt(i), easeOut(clamp((t - t0) / (t1 - t0))));
      }
      // first spin uses the real mat/sofa/… wheel; later tokens each have their own (unlabelled) wheel
      const si = iNow < 0 ? SENT.length - 1 : iNow;
      const wi = iNow < 0 || t > tokAt(si) - DT * 0.75 ? si : si - 1;
      const later = t > T.once && wi > K0;
      wh.set(later ? WHEELS[wi] : P1, ang);
      labsW.forEach(l => set(l, { visibility: later ? 'hidden' : 'visible' }));
      wh.hilite(-1, 0);
      set(spinLab, { text: lastLanded >= K0 ? `spin ${lastLanded - K0 + 1}` : t > T.once ? 'spin…' : '' });
      toks.forEach((tk, i) => {
        const at = tokAt(i);
        const k = i < K0 ? p(t, 0.2 + i * 0.12, 0.4, easeBack) : p(t, at, 0.4, easeBack);
        move(tk.g, tx[i], RY - (i >= K0 ? 30 * (1 - k) : 0), Math.max(0.01, k));
        show(tk.g, clamp(k * 2));
        set(tk.glow, { opacity: i >= K0 ? 0.6 * (1 - p(t, at + 0.2, 0.8)) * (k > 0 ? 1 : 0) : 0 });
      });
      // bracket under all tokens that exist now → "what the model reads"
      const nOn = Math.max(K0, lastLanded + 1);
      const xl = tx[0] - toks[0].w / 2, xr = tx[nOn - 1] + toks[nOn - 1].w / 2;
      set(bracket, { d: `M ${xl} ${RY + 52} L ${xl} ${RY + 66} L ${xr} ${RY + 66} L ${xr} ${RY + 52}` });
      show(bracket, p(t, T.each - 0.2, 0.5)); show(brLab, p(t, T.each, 0.5));
      set(brLab, { x: (xl + xr) / 2, y: RY + 104 });
      // dashed feed from the wheel to the newest token
      if (lastLanded >= K0) {
        const fx = tx[lastLanded];
        set(feed, { d: `M ${WX + 150} ${WY - 150} Q ${fx - 40} ${WY - 120} ${fx} ${RY + 50}`, 'stroke-dashoffset': -t * 40 });
      }
      show(feed, lastLanded >= K0 ? 0.8 : 0);
    }

    // ---------- B ----------
    const pB = vis(t, T.pickMat - 0.4, T.notice - 0.3, 0.5, 0.5);
    show(B, pB);
    if (pB > 0) {
      const shrink = p(t, T.that - 0.2, 0.9, easeIO);
      set(B, { transform: `translate(${lerp(0, 120, shrink)} ${lerp(0, -230, shrink)}) scale(${lerp(1, 0.78, shrink)})` });
      rootTiles.forEach((t1, i) => show(t1.g, p(t, T.pickMat - 0.4 + i * 0.06, 0.3)));
      draw(brU, p(t, T.pickMat, 0.6)); draw(brD, p(t, T.pickSofa, 0.6));
      const kM = p(t, T.pickMat + 0.2, 0.4, easeBack), kS = p(t, T.pickSofa + 0.2, 0.4, easeBack);
      move(tMat.g, FX + 170, 380, Math.max(0.01, kM)); show(tMat.g, clamp(kM * 2));
      move(tSofa.g, FX + 180, 700, Math.max(0.01, kS)); show(tSofa.g, clamp(kS * 2));
      set(contU, { text: typed(MATC, p(t, T.matCont + 0.4, T.matEnd - T.matCont - 0.3, x => x)) });
      set(contD, { text: typed(SOFAC, p(t, T.sofaCont + 0.5, T.sofaEnd - T.sofaCont - 0.4, x => x)) });
      // one different choice: fork glows, both futures light up
      const fk = vis(t, T.one - 0.1, T.notice, 0.4, 0.4);
      show(forkG, fk); set(forkGlow, { opacity: 0.2 + 0.25 * Math.sin(t * 4) ** 2 });
      move(forkLab.g, FX - 40, FY + 80, Math.max(0.01, p(t, T.one, 0.4, easeBack))); show(forkLab.g, fk);
      ripple.forEach((r, i) => {
        const ph = ((((t - T.one) * 0.8 + i * 0.5) % 1) + 1) % 1;
        set(r, { cx: FX - 40, cy: FY, r: 30 + ph * 120, opacity: t > T.one ? 0.6 * (1 - ph) * fk : 0 });
      });
      const ek = p(t, T.everyWord - 0.1, 0.5);
      draw(boxU, ek); draw(boxD, ek);
      set(contU, { fill: mix(C.ink, COLORS[0], ek) }); set(contD, { fill: mix(C.ink, COLORS[1], ek) });
    }
    const pB2 = vis(t, T.that + 0.3, T.notice - 0.3, 0.5, 0.5);
    show(B2, pB2);
    if (pB2 > 0) {
      show(q, p(t, T.that + 0.3, 0.4));
      draw(nU, p(t, T.whiskers - 0.4, 0.5)); draw(nD, p(t, T.sleepy - 0.4, 0.5));
      const k1 = p(t, T.whiskers - 0.1, 0.4, easeBack), k2 = p(t, T.sleepy - 0.1, 0.4, easeBack);
      move(n1.g, 800 + n1.w / 2 + 10, 760, Math.max(0.01, k1)); show(n1.g, clamp(k1 * 2));
      move(n2.g, 800 + n2.w / 2 + 10, 900, Math.max(0.01, k2)); show(n2.g, clamp(k2 * 2));
      set(r1, { text: typed('& Oolong', p(t, T.whiskers + 0.4, 0.8, x => x)), fill: C.teal });
      set(r2, { text: typed('Sleepy Tabby', p(t, T.sleepy + 0.3, 0.8, x => x)), fill: C.violet });
      tags2.forEach((tg, i) => {
        const k = p(t, i ? T.next : T.whiskers + 1.2, 0.4, easeBack);
        move(tg.g, 1460 + i * 40, i ? 900 : 760, Math.max(0.01, k)); show(tg.g, clamp(k * 2));
      });
    }

    // ---------- C ----------
    const pC = vis(t, T.notice - 0.2, T.end + 1, 0.5, 0.4);
    show(CC, pC);
    if (pC <= 0) return;
    show(cTitle, p(t, T.notice, 0.5));
    set(cTitle, { text: t < T.learned ? 'What did — and didn’t — change?' : 'What did — and didn’t — change?' });
    const km = p(t, T.notice + 0.6, 0.6, easeBack);
    move(model.g, 960, 600, Math.max(0.01, km)); show(model.g, clamp(km * 2));
    model.think(t, 0.4 + 0.6 * vis(t, T.textChanged, T.end, 0.4, 0.4));
    lock.update(t, T.same, 960 + 180, 600 - 140);
    move(learned.g, 960, 300, Math.max(0.01, p(t, T.learned, 0.5, easeBack))); show(learned.g, p(t, T.learned, 0.4));
    ins.forEach((gg, i) => {
      const k = p(t, (i ? T.textChanged : T.once2) - 0.1, 0.5, easeBack);
      move(gg, 340, 620 + (i ? 160 : -160), Math.max(0.01, k)); show(gg, clamp(k * 2));
    });
    show(inLab, p(t, T.textChanged, 0.4));
    wires.forEach((w, j) => draw(w, p(t, (j % 2 ? T.scores : T.textChanged) + Math.floor(j / 2) * 0.3, 0.6)));
    outs.forEach((o, i) => {
      const k = p(t, T.scores + i * 0.3, 0.5, easeBack);
      move(o.g, 1580, 620 + (i ? 160 : -160), Math.max(0.01, k)); show(o.g, clamp(k * 2));
      o.bars.forEach(([b, v], j) => set(b, { width: 320 * v / 0.5 * p(t, T.scores + 0.4 + i * 0.3 + j * 0.1, 0.6) }));
    });
    show(outLab, p(t, T.scores + 0.2, 0.4));
    const kE = p(t, T.sameModel, 0.5, easeBack);
    move(endPill.g, 960, 960, Math.max(0.01, kE)); show(endPill.g, clamp(kE * 2));
    set(endPill.r, { 'stroke-width': 2 + 2 * vis(t, T.start, T.end, 0.3, 0.3) });
  };
}
