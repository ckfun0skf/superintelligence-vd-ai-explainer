// Section 8 — Too cold, too hot: the same start written at T = 0.2, 0.8 and 1.5.
import { el, set, show, move, g, txt, rect, draw, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { pill, lockBadge } from './kit.js';
import { probs, pick, rnd, TOP } from './model.js';
import { wheel, typingPanel, tempGauge, probStrip, COLORS, fmtPct } from './kit4.js';

const TS = [0.2, 0.8, 1.5];
const PCOL = ['#60a5fa', '#a3e635', '#fb923c'];
const NAME = ['VERY COLD', 'IN THE MIDDLE', 'VERY HOT'];

export function createS8(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const e = (s, after) => cue.end(s, after);
  const T = {
    see: a("Let's see"), same: a('Same model'), start: a('"The cat'), three: a('three different temperatures'),
    cold: a('Very cold'), safe: a('plays it safe'), zero: a('At zero point two'), matWins: a('"mat" wins'), sameSent: a('almost the same sentence'),
    loop: a('stuck in a loop'),
    middle: a('In the middle'), variety: a('some variety'), sometimes: a("Sometimes it's"), sofaQ: a('sometimes "sofa"'), line: a('"The cat sat on the sofa'), lineEnd: e('watching the rain'),
    hot: a('And very hot'), remember: a('Remember that thin'), at15: a('At a temperature of one point five'), falls: a('falls to about'),
    crowd: a('that crowd of'), grabs: a('grabs about'), oneSpin: a('One spin after'), nonsense: a('lands in nonsense'), apart: a('falls apart'),
    important: a("So here's the important"), knowledge: a("can't add knowledge"), variety2: a('gives more variety'), guarantee: a("doesn't guarantee"),
    creative: a('more creative'), accurate: a('more accurate'), better: a('or better'), reshapes: a('only reshapes'), scores: a('very same scores'),
    end: cue.duration,
  };
  const HOT_PR = [probs(1), probs(1.5)];
  const COLD_TX = 'The cat sat on the mat. It was warm. The cat sat on the mat. It was warm. The cat sat on the mat.';
  const MID_TX = ['The cat sat on the mat, washing its paws.', 'The cat sat on the sofa of a little tea shop in Da’an, watching the rain.'];
  const HOT_TX = 'The cat sat on the umbrella seventeen oolong purr-ly mathematics ¿ tabby47 quantumly…';

  const PAN = g(root);
  const panels = TS.map((Tv, i) => {
    const gg = g(PAN);
    const frame = rect(gg, -290, -380, 580, 760, { r: 28, fill: '#08121b', stroke: PCOL[i], sw: 3 });
    const glow = rect(gg, -290, -380, 580, 760, { r: 28, fill: PCOL[i], stroke: 'none', attrs: { opacity: 0, filter: 'url(#glowBig)' } });
    gg.insertBefore(glow, frame);
    txt(gg, -250, -335, NAME[i], { size: 28, weight: 800, fill: PCOL[i], anchor: 'start', ls: '0.08em' });
    const gauge = tempGauge(gg, 46); move(gauge.g, 205, -318, 0.9);
    show(gauge.name, 0); show(gauge.read, 0); gauge.set(Tv);
    const tLab = txt(gg, 140, -316, `T = ${Tv}`, { size: 28, weight: 800, fill: PCOL[i], mono: true, anchor: 'end' });
    const tp = typingPanel(gg, 520, 300, { title: 'THE MODEL WRITES', lines: 6, size: 28, lh: 40, color: '#35546a' });
    move(tp.g, 0, -110);
    const stat = txt(gg, 0, 74, '', { size: 26, weight: 800, mono: true });
    const wh = wheel(gg, 108, { labelSize: 18 });
    move(wh.g, 0, 262);
    const loopTag = { g: g(gg) };   // a spinning red loop arrow (no words)
    el('circle', { r: 30, fill: '#1f0f10', stroke: C.red, 'stroke-width': 3 }, loopTag.g);
    loopTag.ic = g(loopTag.g);
    el('path', { d: 'M 14 -10 A 17 17 0 1 0 17 6', fill: 'none', stroke: C.red, 'stroke-width': 5, 'stroke-linecap': 'round' }, loopTag.ic);
    el('path', { d: 'M 6 -18 L 15 -10 L 6 -2', fill: 'none', stroke: C.red, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, loopTag.ic);
    // hot panel: an outer arc that measures the "everything else" slice
    const crowdArc = el('path', { d: '', fill: 'none', stroke: C.orange, 'stroke-width': 8, 'stroke-linecap': 'round' }, wh.rot);
    const crowdTx = txt(gg, 0, 0, '≈ two-thirds', { size: 22, weight: 800, fill: C.orange });
    return { g: gg, frame, glow, tp, stat, wh, loopTag, gauge, tLab, crowdArc, crowdTx };
  });
  // the one shared start, copied into all three panels
  const startTag = pill(root, 'The cat sat on the', { size: 30, color: C.ink, weight: 700 });
  const startCopies = [0, 1, 2].map(() => pill(root, 'The cat sat on the', { size: 30, color: C.ink, weight: 700 }));
  // closing tags
  // closing diagram: fixed scores (locked) → one dial → chances that reshape
  const TAGS = g(root);
  const SBX = 330, SBY = 1010;
  const scBox = rect(TAGS, SBX - 250, 770, 500, 280, { r: 22, fill: '#0b1520', stroke: '#35546a', sw: 2 });
  txt(TAGS, SBX - 222, 806, 'scores', { size: 24, weight: 800, fill: C.dim, anchor: 'start' });
  const scBars = TOP.map((tk, i) => {
    const x = SBX - 150 + i * 100;
    const b = rect(TAGS, x - 30, SBY - tk.s * 30, 60, tk.s * 30, { r: 6, fill: tk.color, stroke: 'none' });
    txt(TAGS, x, SBY + 26, tk.label, { size: 20, weight: 800, fill: tk.color });
    return b;
  });
  const ghost = rect(TAGS, SBX + 250 - 70, SBY, 50, 0, { r: 6, fill: 'none', stroke: C.red, sw: 3, attrs: { 'stroke-dasharray': '6 5' } });
  const ghostQ = txt(TAGS, SBX + 250 - 45, SBY - 10, '+', { size: 34, weight: 800, fill: C.red });
  const scLock = lockBadge(TAGS, { r: 26 });
  const dial = tempGauge(TAGS, 62); show(dial.name, 0);
  const flowAr = [0, 1].map(i => el('path', { d: i ? 'M 1050 905 L 1100 905' : 'M 600 905 L 860 905', fill: 'none', stroke: '#5b7a90', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '10 8' }, TAGS));
  const chStrip = probStrip(TAGS, 600, 70, { size: 22 }); move(chStrip.g, 1430, 905); chStrip.ends.forEach(e2 => show(e2, 0));
  txt(TAGS, 1130, 846, 'chances', { size: 24, weight: 800, fill: C.dim, anchor: 'start' });

  // spin sequences per panel: [start, duration, slice index, u]
  const coldSpins = [0, 1, 2, 3].map(k => [T.matWins - 0.8 + k * 2.4, 1.4, 0, 0.2 + 0.6 * rnd(k)]);
  const midSpins = [[T.sometimes - 0.3, 1.2, 0, 0.5], [T.sofaQ - 0.4, 1.2, 1, 0.5]];
  const hotSpins = [0, 1, 2, 3, 4, 5, 6].map(k => [T.oneSpin - 0.3 + k * 0.9, 0.8, rnd(k + 9) < 0.17 ? 0 : 4, 0.1 + 0.8 * rnd(k + 3)]);
  coldSpins.unshift([T.cold + 0.4, 1.4, 0, 0.5]);
  midSpins.unshift([T.middle + 0.4, 1.3, 0, 0.35]);
  [...coldSpins, ...midSpins, ...hotSpins].forEach(([t0, d]) => cue.mark('land', t0 + d));
  // after the verdict the three wheels keep sampling quietly, each from its own chances
  [coldSpins, midSpins, hotSpins].forEach((list, i) => {
    const pr = i === 2 ? HOT_PR[1] : probs(TS[i]);
    for (let k = 0; k < 6; k++) { const u = rnd(k * 7 + i * 3 + 1); list.push([T.important + 1.2 + i * 0.85 + k * 2.6, 1.1, pick(pr, u), 0.3 + 0.4 * rnd(k + i)]); }
  });
  const seqAngle = (wh, pr, list, t) => {
    let ang = 0;
    for (const [t0, d, i, u] of list) {
      let tg = wh.angleFor(pr, i, u);
      while (ang - tg < 540) tg -= 360;
      if (t < t0) return [ang, -1];
      if (t < t0 + d) return [lerp(ang, tg, easeOut(clamp((t - t0) / d))), -1];
      ang = tg;
    }
    return [ang, 1];
  };
  const landedAt = (list, t) => list.reduce((m, s, k) => (t >= s[0] + s[1] ? k : m), -1);

  return function update(t) {
    const shrink = p(t, T.important - 0.2, 1.0, easeIO);
    panels.forEach((pn, i) => {
      const k = p(t, T.see + 0.2 + i * 0.25, 0.6, easeBack);
      const x = [340, 960, 1580][i], y = lerp(560, 410, shrink);
      move(pn.g, x, y, Math.max(0.01, k * lerp(1, 0.8, shrink)));
      // the three dials turn from 1.0 to their own temperatures
      const Tg = lerp(1, TS[i], p(t, T.three - 0.4 + i * 0.25, 1.3, easeIO));
      pn.gauge.set(Tg); set(pn.tLab, { text: `T = ${Tg.toFixed(1)}` });
      show(pn.g, clamp(k * 2));
      // focus on the panel being talked about
      const on = [[T.cold, T.middle], [T.middle, T.hot], [T.hot, T.important]][i];
      const focus = vis(t, on[0] - 0.2, on[1] - 0.2, 0.4, 0.4);
      const anyFocus = t > T.cold - 0.2 && t < T.important - 0.2;
      set(pn.g, { opacity: clamp(k * 2) * (anyFocus ? lerp(0.45, 1, focus) : 1) });
      set(pn.glow, { opacity: 0.18 * focus });
      // chances for this panel
      let pr = probs(TS[i]);
      if (i === 2) pr = HOT_PR[0].map((v, j) => lerp(v, HOT_PR[1][j], p(t, T.at15 + 0.4, 2.0)));
      const spins = [coldSpins, midSpins, hotSpins][i];
      const [ang] = seqAngle(pn.wh, i === 2 ? HOT_PR[1] : pr, spins, t);
      pn.wh.set(pr, ang);
      const li = landedAt(spins, t);
      const landedFresh = li >= 0 && t < spins[li][0] + spins[li][1] + (i === 2 ? 0.7 : 1.4);
      const hi = landedFresh ? pn.wh.under(ang) : i === 2 ? (vis(t, T.remember, T.oneSpin, 0.3, 0.3) > 0.5 ? 4 : t > T.falls && t < T.crowd ? 0 : -1) : -1;
      pn.wh.hilite(hi, hi >= 0 ? 1 : 0);
      if (i === 2) {
        // "that crowd … grabs about two-thirds of the wheel"
        const ck = vis(t, T.crowd - 0.2, T.oneSpin - 0.2, 0.3, 0.4), dk = p(t, T.crowd - 0.2, 1.4, easeOut);
        const a0 = (1 - pr[4]) * Math.PI * 2, a1 = a0 + pr[4] * Math.PI * 2 * dk, R = 126;
        const P = a => `${(R * Math.sin(a)).toFixed(1)} ${(-R * Math.cos(a)).toFixed(1)}`;
        set(pn.crowdArc, { d: `M ${P(a0)} A ${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${P(a1)}`, 'stroke-width': 7 + 3 * Math.sin(t * 6), opacity: ck });
        move(pn.crowdTx, -205, 262, 1); show(pn.crowdTx, ck * p(t, T.grabs, 0.4));
      } else { show(pn.crowdArc, 0); show(pn.crowdTx, 0); }
      set(pn.wh.hub, { text: hi >= 0 ? fmtPct(pr[hi]) : '' });
      // stats line
      const st = i === 0 ? `mat ${fmtPct(pr[0])}` : i === 1 ? `mat ${fmtPct(pr[0])} · sofa ${fmtPct(pr[1])}` : `mat ${fmtPct(pr[0])} · else ${fmtPct(pr[4])}`;
      set(pn.stat, { text: st, fill: i === 2 && t > T.crowd ? C.orange : C.ink });
      show(pn.stat, p(t, i === 0 ? T.zero : i === 1 ? T.variety : T.remember, 0.5));
      // writing
      const landed = t > T.start + 1.4 + i * 0.12 ? 1 : 0;
      if (!landed) pn.tp.text('', 1, 26);
      if (landed && i === 0) pn.tp.text(t < T.matWins ? 'The cat sat on the' : COLD_TX, t < T.matWins ? 1 : p(t, T.matWins + 0.2, T.loop + 1.6 - T.matWins, x => x), 26);
      if (landed && i === 1) {
        if (t < T.sofaQ + 0.6) pn.tp.text(t < T.sometimes + 0.6 ? 'The cat sat on the' : MID_TX[0], t < T.sometimes + 0.6 ? 1 : p(t, T.sometimes + 0.6, 1.6, x => x), 26);
        else pn.tp.text(MID_TX[1], lerp(18 / MID_TX[1].length, 1, p(t, T.line + 0.9, T.lineEnd - T.line - 0.7, x => x)), 26);
      }
      if (landed && i === 2) pn.tp.text(t < T.oneSpin ? 'The cat sat on the' : HOT_TX, t < T.oneSpin ? 1 : lerp(18 / HOT_TX.length, 1, p(t, T.oneSpin, 6.2, x => x)), 26);
      set(pn.tp.frame, { stroke: i === 2 ? mix('#35546a', C.orange, p(t, T.nonsense, 0.6)) : '#35546a' });
      if (i === 2) pn.tp.lines.forEach((ln, j) => set(ln, { fill: j > 0 && t > T.oneSpin ? mix(C.ink, C.orange, 0.6) : C.ink }));
      const lk = i === 0 ? p(t, T.loop, 0.4, easeBack) : 0;
      move(pn.loopTag.g, 220, -230, Math.max(0.01, lk)); show(pn.loopTag.g, clamp(lk * 2) * (1 - shrink));
      move(pn.loopTag.ic, 0, 0, 1, -((t - T.loop) * 300) % 360);
      if (i === 0) pn.tp.lines.forEach((ln, j) => set(ln, { fill: mix(C.ink, '#fca5a5', p(t, T.loop, 0.4) * (1 - shrink) * Math.max(0, Math.sin((t - T.loop) * 4 - j * 1.2))) }));
      // "doesn't guarantee more creative / accurate / better": the hot panel's output flashes red each time
      if (i === 2) {
        const fl = [T.creative, T.accurate, T.better].reduce((m, c) => Math.max(m, vis(t, c - 0.05, c + 0.5, 0.08, 0.35)), 0);
        set(pn.tp.frame, { stroke: fl > 0 ? mix(C.orange, C.red, fl) : (t > T.nonsense ? C.orange : '#35546a'), 'stroke-width': 3 + 4 * fl });
        set(pn.glow, { opacity: Math.max(0.18 * focus, 0.4 * fl), fill: fl > 0 ? C.red : PCOL[2] });
      }
    });
    const ks = vis(t, T.same - 0.1, T.start + 1.0, 0.4, 0.3);
    move(startTag.g, 960, 1000, Math.max(0.01, p(t, T.same - 0.1, 0.5, easeBack) * (1 + 0.05 * vis(t, T.start, T.start + 0.6, 0.1, 0.3)))); show(startTag.g, ks);
    startCopies.forEach((c, i) => {
      const u = p(t, T.start + 0.5 + i * 0.12, 0.9, easeIO);
      const tx = [340, 960, 1580][i] - 232 + startTag.w / 2 * 0.85, ty = 560 - 168;
      move(c.g, lerp(960, tx, u), lerp(1000, ty, u) - Math.sin(u * Math.PI) * 120, lerp(1, 0.85, u));
      show(c.g, u > 0 && u < 1 ? 1 : 0);
    });

    // closing
    const pT = p(t, T.important + 0.6, 0.5);
    show(TAGS, pT);
    if (pT > 0) {
      // the scores never change — a new bar tries to grow in and is pushed back out
      move(scLock.g, 0, 0, 1); scLock.update(t, T.knowledge + 0.2, SBX + 220, 790);
      const gk = vis(t, T.knowledge + 0.6, T.knowledge + 2.2, 0.5, 0.4), gh = 130 * gk;
      const rej = vis(t, T.knowledge + 1.1, T.knowledge + 2.2, 0.1, 0.4);
      set(ghost, { y: SBY - gh, height: gh, opacity: gk, transform: `translate(${8 * Math.sin(t * 40) * rej} 0)` });
      set(ghostQ, { y: SBY - gh - 10, opacity: gk });
      scBars.forEach((b, i) => set(b, { opacity: 0.85 + 0.15 * Math.sin(t * 2 + i) }));
      // one dial: up for "more variety", then sweeping — only the chances reshape
      const Tv = t < T.variety2 ? 1 : t < T.reshapes ? lerp(1, 1.5, p(t, T.variety2, 1.2, easeIO)) : 1.5 + (0.95 * (Math.cos((t - T.reshapes) * 1.3) - 1) / 2) * 1.3;
      dial.set(Math.max(0.2, Tv)); move(dial.g, 955, 905, Math.max(0.01, p(t, T.important + 0.8, 0.5, easeBack)));
      const pr = probs(Math.max(0.2, Tv));
      chStrip.set(pr, p(t, T.important + 1.0, 0.8), true);
      flowAr.forEach(f => set(f, { 'stroke-dashoffset': -t * 40 }));
    }
  };
}
