// Section 4 — Picking one: greedy decoding vs sampling with a prize wheel.
import { el, set, show, move, g, txt, rect, draw, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { tile, rowX, qSlot, pill, icon } from './kit.js';
import { TOP, probs, rnd, pick } from './model.js';
import { wheel, valBars, probStrip, typingPanel, COLORS, LABELS, fmtPct } from './kit4.js';

const P1 = probs(1);

/** 100 deterministic picks with exactly `mat` mats; the rest split by the chances. */
function batch(mat, seed) {
  const rest = 100 - mat, w = P1.slice(1), ws = w.reduce((a, b) => a + b, 0);
  const raw = w.map(v => (v / ws) * rest), cnt = raw.map(Math.floor);
  const order = raw.map((v, i) => [v - cnt[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; cnt.reduce((a, b) => a + b, 0) < rest; k++) cnt[order[k % 4][1]]++;
  const cells = [...Array(mat).fill(0), ...cnt.flatMap((c, i) => Array(c).fill(i + 1))];
  return cells.map((v, i) => [hash(i * 13.7 + seed * 101.3), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
const BATCH = [batch(60, 1), batch(58, 2), batch(65, 3)];

export function createS4(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    chances: a('Now we have chances'), picked: a('has to be picked'), two: a('two basic ways'),
    greedy: a('called greedy decoding'), top: a('always take the top'), every: a('every single time'),
    predictable: a('predictable'), useful: a('which is useful'), safest: a('single safest word'), dull: a('writing dull'),
    stuck: a('gets stuck'), repeating: a('repeating the same'),
    sampling: a('The second is called sampling'), wheel: a('a prize wheel'), slice: a('gets a slice'),
    covers: a('covers sixty-two'), sofa: a('"sofa" twenty-one'), sliver: a('thin sliver'),
    spin: a('Spin it'), pointer: a('the pointer stops'), once: a('Spin once'), again: a('Spin again'),
    hundred: a('Spin a hundred'), sixty: a('roughly sixty'), fifty8: a('fifty-eight'), sixty5: a('sixty-five'),
    thousands: a('Spin thousands'), settles: a('settles very close'), say: a('just as the chances say'),
    wild: a("isn't wild guessing"), likely: a('Likely tokens'), less: a('But less likely'),
    end: cue.duration,
  };

  // ---------- the sentence with a slot (top) ----------
  const TOPG = g(root);
  const words = ['The', 'cat', 'sat', 'on', 'the'].map((w, i) => tile(TOPG, w, { size: 38, ci: i }));
  const slot = qSlot(TOPG, { size: 38, w: 150 });
  const xs = rowX([...words, slot], 960, 14);
  words.forEach((w, i) => move(w.g, xs[i], 120));
  move(slot.g, xs[5], 120);
  const fills = LABELS.map((l, i) => tile(TOPG, i === 4 ? '…' : l, { size: 38, color: COLORS[i], w: 150 }));
  fills.forEach(f => move(f.g, xs[5], 120));
  // candidates jostle for the one free slot (replaces a caption)
  const cands = [0, 1, 2, 3].map(i => tile(TOPG, LABELS[i], { size: 30, color: COLORS[i] }));
  const flyMat = tile(root, 'mat', { size: 38, color: COLORS[0], w: 150 });

  // ---------- greedy ----------
  const GR = g(root);
  const bars = valBars(GR, [...TOP.map(t => ({ label: t.label, color: t.color })), { label: 'other', color: '#64748b' }], { w: 520, h: 58, gap: 18, size: 34 });
    const ways = [pill(GR, '① GREEDY', { size: 30, color: C.cyan, weight: 800 }), pill(GR, '② SAMPLING', { size: 30, color: C.amber, weight: 800 })];
  const crown = g(GR);
  el('path', { d: 'M -26 14 L -30 -16 L -12 0 L 0 -22 L 12 0 L 30 -16 L 26 14 Z', fill: C.amber, stroke: '#07101a', 'stroke-width': 3 }, crown);
  const gTitle = txt(GR, 1330, 300, 'GREEDY DECODING', { size: 40, weight: 800, fill: C.cyan, ls: '0.1em' });
  const gSub = txt(GR, 1330, 350, 'always take the top choice', { size: 30, weight: 600, fill: C.dim });
  const runs = Array.from({ length: 5 }, (_, i) => {
    const gg = g(GR);
    txt(gg, 1000, 0, `run ${i + 1}`, { size: 26, weight: 700, fill: C.dim, anchor: 'start', mono: true });
    txt(gg, 1500, 0, 'The cat sat on the', { size: 32, weight: 600, anchor: 'end' });
    txt(gg, 1514, 0, 'mat', { size: 32, weight: 800, anchor: 'start', fill: C.teal });
    const eq = txt(gg, 1650, 0, i ? '= same' : '', { size: 24, weight: 700, fill: C.dim, anchor: 'start' });
    return gg;
  });
  const loop = typingPanel(GR, 820, 300, { title: 'GREEDY · A LONGER TEXT', lines: 4, size: 30, lh: 46, color: '#35546a' });
  move(loop.g, 1340, 560);
  const LOOPTXT = 'The cat sat on the mat. The cat sat on the mat. The cat sat on the mat. The cat sat on the mat. The cat sat on the';
  const loopIc = g(GR);
  el('path', { d: 'M 22 -14 A 26 26 0 1 0 26 8', fill: 'none', stroke: C.red, 'stroke-width': 6, 'stroke-linecap': 'round' }, loopIc);
  el('path', { d: 'M 12 -24 L 24 -14 L 12 -4', fill: 'none', stroke: C.red, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, loopIc);
  const tags = [pill(GR, '✓ predictable', { size: 28, color: C.green }), pill(GR, 'dull', { size: 28, color: '#94a3b8' }), pill(GR, 'stuck in a loop', { size: 28, color: C.red })];

  // ---------- sampling: the prize wheel ----------
  const SA = g(root);
  const sTitle = pill(SA, 'SAMPLING · spin a prize wheel', { size: 30, color: C.amber, weight: 800 });
  const WX = 600, WY = 610, R = 270;
  const wh = wheel(SA, R, { labelSize: 30 });
  move(wh.g, WX, WY);
  const callout = txt(SA, WX, WY + R + 70, '', { size: 34, weight: 800 });
  // single spins (right)
  const chips = [0, 1].map(i => {
    const gg = g(SA);
    txt(gg, -170, 0, `spin ${i + 1}`, { size: 30, weight: 700, fill: C.dim, anchor: 'start', mono: true });
    const ar = txt(gg, -10, 0, '→', { size: 34, weight: 800, fill: C.dim });
    const tl = tile(gg, i ? 'sofa' : 'mat', { size: 36, color: COLORS[i] });
    move(tl.g, 110, 0);
    return gg;
  });
  // 100-cell tally
  const GRID = g(SA);
  const CS = 38, GAP = 6, GX = 1440 - (10 * CS + 9 * GAP) / 2, GY = 610 - (10 * CS + 9 * GAP) / 2;
  const cells = Array.from({ length: 100 }, (_, i) => rect(GRID, GX + (i % 10) * (CS + GAP), GY + Math.floor(i / 10) * (CS + GAP), CS, CS, { r: 8, fill: '#122230', stroke: 'none' }));
  const gHead = txt(GRID, 1440, GY - 70, '100 spins', { size: 34, weight: 800, fill: C.ink });
  const gCount = txt(GRID, 1440, GY + 10 * (CS + GAP) + 50, '', { size: 36, weight: 800, fill: C.teal, mono: true });
  const tries = ['batch 1', 'batch 2', 'batch 3'].map((s, i) => pill(GRID, ['≈ 60', 'maybe 58', 'maybe 65'][i], { size: 26, color: i ? '#94a3b8' : C.teal, mono: true }));
  // thousands: observed vs chances
  const MANY = g(SA);
  const nTx = txt(MANY, 1440, 330, '', { size: 56, weight: 800, fill: C.ink, mono: true });
  txt(MANY, 1440, 385, 'spins', { size: 28, weight: 700, fill: C.dim });
  txt(MANY, 1110, 470, 'the chances', { size: 26, weight: 700, fill: C.dim, anchor: 'start' });
  txt(MANY, 1110, 600, 'what the spins gave', { size: 26, weight: 700, fill: C.dim, anchor: 'start' });
  const sChance = probStrip(MANY, 660, 60, { size: 24 }); move(sChance.g, 1440, 530);
  const sSeen = probStrip(MANY, 660, 60, { size: 24 }); move(sSeen.g, 1440, 660);
  [sChance, sSeen].forEach(s => s.ends.forEach(e => show(e, 0)));
  const matBig = txt(MANY, 1440, 790, '', { size: 52, weight: 800, fill: C.teal, mono: true });
  const target = el('path', { d: `M ${1440 - 330 + 660 * P1[0]} 490 L ${1440 - 330 + 660 * P1[0]} 700`, stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': '8 6', fill: 'none' }, MANY);
  // closing pills
  // "not wild guessing": a red cross over the equal-slices wheel
  const wildCross = el('path', { d: `M ${WX - 120} ${WY - 120} L ${WX + 120} ${WY + 120} M ${WX + 120} ${WY - 120} L ${WX - 120} ${WY + 120}`, fill: 'none', stroke: C.red, 'stroke-width': 14, 'stroke-linecap': 'round' }, SA);
  // result rain: five bins on the right
  const RAIN = g(SA);
  const BX0 = 1230, BW = 118, BY = 830;
  el('line', { x1: BX0 - 70, y1: BY, x2: BX0 + 4 * BW + 70, y2: BY, stroke: '#4b6578', 'stroke-width': 3 }, RAIN);
  const bins = [0, 1, 2, 3, 4].map(i => {
    const gg = g(RAIN);
    const bar = rect(gg, BX0 + i * BW - 40, BY, 80, 0, { r: 8, fill: COLORS[i], stroke: 'none' });
    const ring = rect(gg, BX0 + i * BW - 46, BY, 92, 0, { r: 10, fill: '#ffffff', stroke: 'none', attrs: { opacity: 0, filter: 'url(#glowBig)' } });
    txt(gg, BX0 + i * BW, BY + 40, i === 4 ? 'else' : LABELS[i], { size: 26, weight: 800, fill: COLORS[i] });
    const n = txt(gg, BX0 + i * BW, BY, '', { size: 24, weight: 800, fill: C.ink, mono: true });
    return { g: gg, bar, ring, n };
  });
  const flies = Array.from({ length: 6 }, () => { const gg = g(RAIN); const r = rect(gg, -14, -14, 28, 28, { r: 7, fill: C.teal, stroke: '#07101a', sw: 2 }); return { g: gg, r }; });
  const crownB = g(RAIN);
  el('path', { d: 'M -26 14 L -30 -16 L -12 0 L 0 -22 L 12 0 L 30 -16 L 26 14 Z', fill: C.amber, stroke: '#07101a', 'stroke-width': 3 }, crownB);

  // ---------- spin choreography ----------
  const A1t = wh.angleFor(P1, 0, 0.35), A2t = wh.angleFor(P1, 1, 0.55);
  const S1 = T.spin + 0.5, S1d = Math.max(2.6, T.once + 0.2 - S1);
  const S2 = T.again - 0.3, S2d = 2.0;
  cue.mark('land', S1 + S1d); cue.mark('land', S2 + S2d);
  const A1 = A1t - 360 * 3;
  let A2 = A2t; while (A1 - A2 < 900) A2 -= 360;
  const V = 600;                                          // deg/s during the long run
  const F0 = T.hundred - 0.2, F1 = T.wild + 0.2;          // fast-spin window
  const fastAt = t => { const s = t - F0; return s < 1 ? A2 - V * s * s / 2 : A2 - V * (s - 0.5); };
  const angleAt = t => {
    if (t < S1) return 0;
    if (t < S1 + S1d) return lerp(0, A1, 1 - Math.pow(1 - clamp((t - S1) / S1d), 3));
    if (t < S2) return A1;
    if (t < S2 + S2d) return lerp(A1, A2, 1 - Math.pow(1 - clamp((t - S2) / S2d), 3));
    if (t < F0) return A2;
    if (t < F1) return fastAt(t);
    const d = Math.min(2, t - F1);
    return fastAt(F1) - V * (d - d * d / 4);
  };
  const FILL0 = T.hundred + 0.4, FILLD = Math.max(2.5, T.sixty - FILL0 + 0.6);

  return function update(t) {
    // ---------- sentence + slot ----------
    show(TOPG, vis(t, 0, T.end + 1, 0.5, 0.4));
    slot.pulse(t);
    const kc = vis(t, T.picked - 0.2, T.two + 0.6, 0.4, 0.4);
    cands.forEach((c, i) => {
      const k = p(t, T.picked - 0.2 + i * 0.12, 0.4, easeBack);
      const hop = Math.max(0, Math.sin((t - T.picked) * 5 - i * 1.6)) * 26;   // each one hops up toward the slot in turn
      move(c.g, xs[5] + (i - 1.5) * 124, 240 - hop, Math.max(0.01, k * 0.95)); show(c.g, clamp(k * 2) * kc);
    });
    // which token sits in the slot
    let cur = -1;
    if (t > T.top + 0.8 && t < T.sampling) cur = 0;
    else if (t > S1 + S1d && t < S2 + S2d * 0.8) cur = 0;
    else if (t > S2 + S2d * 0.8 && t < F0) cur = 1;
    else if (t >= F0 && t < FILL0 + FILLD) cur = BATCH[0][clamp(Math.floor((t - FILL0) / FILLD * 100), 0, 99)];
    else if (t >= FILL0 + FILLD && t < F1 + 2) cur = pick(P1, rnd(Math.floor(t * 6)));
    else if (t >= F1 + 2) cur = wh.under(angleAt(t)) ;
    fills.forEach((f, i) => show(f.g, i === cur ? 1 : 0));
    show(slot.g, cur < 0 ? 1 : 0);

    // ---------- greedy ----------
    const pG = vis(t, T.chances - 0.6, T.sampling - 0.2, 0.6, 0.6);
    show(GR, pG);
    if (pG > 0) {
      const sel = t > T.top ? 0 : -1;
      move(bars.g, lerp(700, 250, p(t, T.two - 0.2, 0.8)), 330);
      bars.set(P1, 1, v => fmtPct(v), p(t, T.chances, 1.4), sel, p(t, T.top, 0.4));
      ways.forEach((w, i) => {
        const k = p(t, T.two + 0.3 + i * 0.5, 0.4, easeBack);
        const out = p(t, T.greedy - 0.2, 0.6);
        move(w.g, lerp(1100 + i * 320, 1330, out * (1 - i)), lerp(560, 230, out * (1 - i)), Math.max(0.01, k) * lerp(1, 0.85, out));
        show(w.g, clamp(k * 2) * (i ? 1 - out : 1));
      });
      show(gTitle, 0); show(gSub, 0);
      // "always take the top choice": mat lifts off the top bar and drops into the slot
      const fk = p(t, T.top + 0.1, 0.7, easeIO), bx = lerp(700, 250, p(t, T.two - 0.2, 0.8));
      move(flyMat.g, lerp(bx + 260, xs[5], fk), lerp(330, 120, fk) - Math.sin(fk * Math.PI) * 60, lerp(0.7, 1, fk));
      show(flyMat.g, fk > 0 && fk < 1 ? 1 : 0);
      move(crown, lerp(700, 250, p(t, T.two - 0.2, 0.8)) + 520 * P1[0] + 50, 330 + 29, p(t, T.top, 0.4, easeBack) || 0.01);
      show(crown, p(t, T.top, 0.3));
      runs.forEach((r, i) => {
        const k = p(t, T.every - 0.2 + i * 0.35, 0.35, easeBack);
        // "predictable": all five runs flash together, in lock-step
        const beat = vis(t, T.predictable, T.safest - 0.4, 0.2, 0.3) * Math.max(0, Math.sin((t - T.predictable) * 6));
        move(r, lerp(60, 0, k) - 6 * beat, 400 + i * 66, 1 + 0.04 * beat); show(r, clamp(k * 2) * (1 - p(t, T.safest - 0.4, 0.5)));
        set(r.lastChild.previousSibling, { fill: mix(C.teal, '#e6fffb', beat) });
      });
      show(loop.g, vis(t, T.safest - 0.2, T.end, 0.5, 0.3));
      loop.text(LOOPTXT, p(t, T.safest, Math.max(1, T.repeating + 1.5 - T.safest), x => x), 38);
      set(loop.frame, { stroke: mix('#35546a', C.red, p(t, T.stuck, 0.5)) });
      // "dull": the colour drains out of the text; "stuck": each repeated line glows red in turn
      const drain = p(t, T.dull - 0.2, 1.2);
      loop.lines.forEach((ln, i) => {
        const pulse = t > T.stuck ? Math.max(0, Math.sin((t - T.stuck) * 3.2 - i * 1.1)) : 0;
        set(ln, { fill: mix(mix(C.ink, '#5f7180', drain), '#fca5a5', pulse * p(t, T.stuck, 0.4)) });
      });
      move(loop.g, 1340 + (t > T.stuck ? 3 * Math.sin(t * 40) * vis(t, T.stuck, T.stuck + 0.6, 0.1, 0.3) : 0), 560);
      show(loopIc, p(t, T.stuck, 0.4)); move(loopIc, 1700, 440, 1, -((t - T.stuck) * 140) % 360);
      tags.forEach(tg => show(tg.g, 0));
    }

    // ---------- sampling ----------
    const pS = vis(t, T.sampling - 0.3, T.end + 1, 0.6, 0.4);
    show(SA, pS);
    if (pS <= 0) return;
    move(sTitle.g, WX, 230, Math.max(0.01, p(t, T.sampling - 0.2, 0.5, easeBack)));
    const build = p(t, T.wheel - 0.1, 1.2, easeOut);
    const wildK = vis(t, T.wild - 0.1, T.likely - 0.5, 0.45, 0.45);
    const shake = wildK > 0.8 ? 8 * Math.sin(t * 38) * vis(t, T.wild + 0.5, T.wild + 1.6, 0.1, 0.3) : 0;
    move(wh.g, WX + shake, WY, lerp(0.6, 1, build), lerp(-90, 0, build));
    const grow = p(t, T.slice, 1.4, easeIO);
    // "isn't wild guessing": for a moment the wheel turns into equal slices, shakes red, and snaps back
    const pr = P1.map((v, i) => lerp(lerp(0.2, v, grow), 0.2, wildK));
    const ang = angleAt(t);
    wh.set(pr, ang);
    // highlight while each slice is described, then whichever slice lands
    const landed = (t > S1 + S1d && t < S1 + S1d + 2.2) || (t > S2 + S2d && t < S2 + S2d + 2.2) || (t > F1 + 2 && t < T.likely);
    let hi = -1, hk = 0;
    if (t > T.covers && t < T.sofa) { hi = 0; hk = vis(t, T.covers, T.sofa, 0.3, 0.3); }
    else if (t > T.sofa && t < T.sliver) { hi = 1; hk = vis(t, T.sofa, T.sliver, 0.3, 0.3); }
    else if (t > T.sliver && t < T.spin) { hi = 4; hk = vis(t, T.sliver, T.spin, 0.3, 0.3); }
    else if (landed) { hi = wh.under(ang); hk = 1; }
    else if (t > T.likely && t < T.less) { hi = 0; hk = vis(t, T.likely, T.less, 0.3, 0.3); }
    else if (t > T.less) { hi = [1, 2, 3][Math.floor((t - T.less) * 2.5) % 3]; hk = 0.8; }
    wh.hilite(hi, hk);
    set(wh.hub, { text: hi >= 0 && hk > 0.5 ? (hi === 4 ? '3%' : fmtPct(P1[hi])) : '' });
    const callTx = t > T.covers && t < T.sofa ? 'mat · 62%' : t > T.sofa && t < T.sliver ? 'sofa · 21%' : t > T.sliver && t < T.spin ? 'everything else · 3%' : '';
    set(callout, { text: callTx, fill: hi >= 0 ? COLORS[hi] : C.ink }); show(callout, callTx ? 1 : 0);
    set(wh.glow, { opacity: 0.08 + 0.12 * clamp(Math.abs(ang - angleAt(t - 0.05)) / 30) + 0.25 * wildK, fill: mix(C.teal, C.red, wildK) });
    draw(wildCross, p(t, T.wild + 0.5, 0.35)); show(wildCross, wildK);

    // single spins
    chips.forEach((c, i) => {
      const at = i ? S2 + S2d - 0.1 : S1 + S1d - 0.1;
      const k = p(t, at, 0.45, easeBack);
      move(c, 1440, 360 + i * 110, Math.max(0.01, k)); show(c, clamp(k * 2) * (1 - p(t, T.hundred - 0.3, 0.4)));
    });
    // 100 spins
    const pGr = vis(t, T.hundred - 0.2, T.thousands - 0.1, 0.4, 0.5);
    show(GRID, pGr);
    if (pGr > 0) {
      const nOn = Math.floor(clamp((t - FILL0) / FILLD) * 100);
      const b = t > T.sixty5 - 0.2 ? 2 : t > T.fifty8 - 0.2 ? 1 : 0;
      const bt = b === 2 ? T.sixty5 - 0.2 : b === 1 ? T.fifty8 - 0.2 : 0;
      cells.forEach((c, i) => {
        const on = i < nOn;
        const flip = b ? clamp((t - bt - (i % 10) * 0.02 - Math.floor(i / 10) * 0.02) / 0.25) : 1;
        const val = flip < 0.5 && b ? BATCH[b - 1][i] : BATCH[b][i];
        set(c, { fill: on ? COLORS[val] : '#122230', transform: `translate(${GX + (i % 10) * (CS + GAP) + CS / 2} ${GY + Math.floor(i / 10) * (CS + GAP) + CS / 2}) scale(1 ${Math.abs(1 - 2 * Math.min(1, flip)) || 0.05}) translate(${-(GX + (i % 10) * (CS + GAP) + CS / 2)} ${-(GY + Math.floor(i / 10) * (CS + GAP) + CS / 2)})` });
      });
      const nm = b ? BATCH[b].filter(v => v === 0).length : BATCH[0].slice(0, nOn).filter(v => v === 0).length;
      set(gCount, { text: `mat: ${nm} of ${b ? 100 : nOn}` });
      tries.forEach((tp, i) => {
        const at = [T.sixty, T.fifty8, T.sixty5][i];
        const k = p(t, at - 0.2, 0.4, easeBack);
        move(tp.g, 1440 + (i - 1) * 190, GY + 10 * (CS + GAP) + 110, Math.max(0.01, k)); show(tp.g, clamp(k * 2));
        set(tp.r, { stroke: i === b ? (i ? C.amber : C.teal) : '#35546a' });
      });
    }
    // thousands
    const pM = vis(t, T.thousands, T.wild + 0.2, 0.5, 0.5);
    show(MANY, pM);
    if (pM > 0) {
      const k = p(t, T.thousands + 0.2, Math.max(2, T.settles + 1.5 - T.thousands), x => x * x);
      const n = Math.round(Math.exp(lerp(Math.log(100), Math.log(10000), k)));
      const D = P1.map((v, i) => BATCH[0].filter(x => x === i).length / 100 - v);
      const seen = P1.map((v, i) => Math.max(0, v + D[i] * Math.sqrt(100 / n) * Math.cos(n * 0.003 + i)));
      const sm = seen.reduce((x, y) => x + y, 0);
      sChance.set(P1, 1, true);
      sSeen.set(seen.map(v => v / sm), 1, true);
      set(nTx, { text: n.toLocaleString('en-US') });
      set(matBig, { text: `mat ${(seen[0] / sm * 100).toFixed(1)}%` });
      draw(target, p(t, T.say - 0.5, 0.6));
    }
    // closing: many quick spins rain into five bins — mat's bin towers, but the small ones keep getting hits
    const pR = vis(t, T.likely - 0.5, T.end + 1, 0.4, 0.4);
    show(RAIN, pR);
    if (pR > 0) {
      const R0 = T.likely - 0.3, RATE = 11;
      const n = Math.max(0, Math.floor((t - R0) * RATE));
      const cnt = [0, 0, 0, 0, 0];
      for (let k = 0; k < n; k++) cnt[pick(P1, rnd(k * 7 + 3))]++;
      bins.forEach((b, i) => {
        const h = cnt[i] * 5.2;
        set(b.bar, { y: BY - h, height: h });
        set(b.n, { y: BY - h - 14, text: cnt[i] ? String(cnt[i]) : '' });
        // flash when this bin just received a token
        let last = -1; for (let k = n - 1; k >= Math.max(0, n - 4); k--) if (pick(P1, rnd(k * 7 + 3)) === i) { last = k; break; }
        const since = last >= 0 ? t - (R0 + (last + 1) / RATE) : 9;
        const fl = clamp(1 - since / 0.4) * (i ? lerp(0.5, 1, p(t, T.less, 0.4)) : 0.6);
        set(b.ring, { opacity: 0.55 * fl, y: BY - h - 6, height: h + 12 });
        set(b.bar, { fill: mix(COLORS[i], '#ffffff', 0.45 * fl) });
        show(b.g, p(t, R0 + i * 0.08, 0.4));
      });
      // the few most recent picks fly from the pointer into their bin
      flies.forEach((f, j) => {
        const k = n - 1 - j;
        if (k < 0) { show(f.g, 0); return; }
        const c = pick(P1, rnd(k * 7 + 3)), age = t - (R0 + k / RATE), u = clamp(age / 0.55);
        const x1 = BX0 + c * BW, y1 = BY - cnt[c] * 5.2 - 20;
        set(f.r, { fill: COLORS[c] });
        move(f.g, lerp(WX + 40, x1, easeIO(u)), lerp(WY - R - 10, y1, u) - Math.sin(u * Math.PI) * 140, 1);
        show(f.g, u < 1 ? 1 : 0);
      });
      set(crownB, { transform: `translate(${BX0} ${BY - cnt[0] * 5.2 - 70 + 4 * Math.sin(t * 4)})` }); show(crownB, p(t, T.likely + 0.6, 0.4));
    }
  };
}
