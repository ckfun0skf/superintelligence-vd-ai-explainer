// Section 7 — Why "temperature"? Particles in a landscape of valleys (cold: settle; hot: explore).
import { el, set, show, move, g, txt, rect, draw, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { modelBox, pill, icon } from './kit.js';
import { TOP, probs, pick } from './model.js';
import { tempGauge, wheel, COLORS } from './kit4.js';

const VC = [-580, -260, 0, 220];           // valley centres (local x)
const VW = [95, 85, 75, 70];               // valley widths
const DEPTH = 46;                          // px per score point
const PL0 = 380, PL1 = 780;                // plateau
const land = x => 30 * Math.sin(x * 0.011) * (x > PL0 ? 0.25 : 0) + VC.reduce((s, c, i) => s + TOP[i].s * DEPTH * Math.exp(-(((x - c) / VW[i]) ** 2)), 0);
const HOTP = probs(1.2);                   // where hot particles tend to land (incl. "everything else")
const COLD_BLUE = '#60a5fa', HOT_ORANGE = '#fb923c';

/** A valley landscape with N particles. update(t, s) where s = {cold, hot}: times the mood switches. */
function scape(parent, N, o = {}) {
  const gg = g(parent);
  const pts = Array.from({ length: 161 }, (_, i) => { const x = -800 + i * 10; return [x, land(x)]; });
  const fillD = `M -800 -40 ${pts.map(([x, y]) => `L ${x} ${y}`).join(' ')} L 800 -40 Z`;
  const ground = el('path', { d: `M -800 300 ${pts.map(([x, y]) => `L ${x} ${y}`).join(' ')} L 800 300 Z`, fill: '#0c1a26', stroke: 'none' }, gg);
  const line = el('path', { d: pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' '), fill: 'none', stroke: '#8fb3c7', 'stroke-width': 4 }, gg);
  const labs = TOP.map((tk, i) => {
    const l = g(gg);
    txt(l, 0, 0, tk.label, { size: 34, weight: 800, fill: tk.color });
    txt(l, 0, 38, `score ${tk.s.toFixed(1)}`, { size: 22, weight: 700, fill: C.dim, mono: true });
    move(l, VC[i], tk.s * DEPTH + 56);
    return l;
  });
  const plat = txt(gg, (PL0 + PL1) / 2 + 20, 60, 'everything else', { size: 30, weight: 800, fill: '#94a3b8' });
  const P = Array.from({ length: N }, (_, i) => ({
    c: el('circle', { r: o.r || 11, fill: COLD_BLUE }, gg),
    x0: -760 + hash(i * 3.3) * 1520, ph: hash(i * 7.1) * 6.28, sp: 0.6 + hash(i * 1.9) * 0.8,
    off: (hash(i * 5.7) - 0.5) * 70, hopT: 1.1 + hash(i * 2.3) * 1.2, d0: hash(i * 9.1) * 1.2,
  }));
  const slot = (i, v) => (v === 4 ? PL0 + 30 + hash(i * 4.4 + v) * (PL1 - PL0 - 60) : VC[v] + (hash(i * 6.1 + v) - 0.5) * VW[v] * 0.9);
  return {
    g: gg, line, ground, labs, plat,
    update(t, s) {
      const heat = clamp((t - s.hot) / 1.2);
      P.forEach((q, i) => {
        let x, y, lift = 0;
        const wx = q.x0 + 90 * Math.sin(t * q.sp + q.ph);
        if (t < s.cold) {
          x = wx; lift = 26 * Math.abs(Math.sin(t * 3 * q.sp + q.ph));
        } else if (t < s.hot) {
          const k = easeIO(clamp((t - s.cold - q.d0 * 0.6) / 1.6));
          const tx = VC[0] + q.off * 0.8;
          x = lerp(t - s.cold < 0 ? wx : q.x0 + 90 * Math.sin(s.cold * q.sp + q.ph), tx, k) + 3 * Math.sin(t * 2 + q.ph) * k;
          lift = 26 * Math.abs(Math.sin(s.cold * 3 * q.sp + q.ph)) * (1 - k);
        } else {
          // hop from valley to valley; hop k starts at s.hot + d0 + k*hopT and lasts 0.6 s
          const u = t - s.hot - q.d0;
          const k = Math.floor(u / q.hopT);
          const from = k < 0 ? VC[0] + q.off * 0.8 : slot(i, pick(HOTP, hash(i * 31 + k)));
          const to = slot(i, pick(HOTP, hash(i * 31 + k + 1)));
          const f = k < 0 ? 0 : clamp((u - k * q.hopT) / 0.6);
          x = lerp(from, to, easeIO(f)) + 8 * Math.sin(t * 9 + q.ph) * heat;
          lift = Math.sin(Math.PI * f) * (90 + 120 * hash(i * 8 + k)) + 10 * Math.abs(Math.sin(t * 11 + q.ph)) * heat;
        }
        set(q.c, { cx: x, cy: land(x) - (o.r || 11) - lift, fill: mix(COLD_BLUE, HOT_ORANGE, heat) });
      });
    },
  };
}

export function createS7(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    why: a('Why would a dial'), physics: a('comes from physics'), imagine: a('Imagine particles'), valleys: a('landscape of valleys'),
    higher: a('A higher score'), deeper: a('deeper valley'), cold: a("When it's cold"), settle: a('settle into the deepest'), stay: a('and stay there'),
    heat: a('Heat them up'), jumping: a('jumping around'), shallower: a('the shallower valleys'), plateau: a('onto the plateau'),
    maths: a('The maths physicists'), same: a('the same maths'), analogy: a("It's only an analogy"), noParticles: a('no particles'),
    carries: a('But the idea carries'), low: a('Low temperature'), high: a('High temperature'), explore: a('explore the unlikely'),
    end: cue.duration,
  };

  // ---------- intro: a dial with a question ----------
  const Q = g(root);
  const gq = tempGauge(Q, 170);
  const qm = txt(Q, 0, -10, '?', { size: 150, weight: 800, fill: C.ink });
  const phys = pill(Q, 'a name from physics', { size: 32, color: C.violet, weight: 800 });

  // ---------- main landscape ----------
  const L = g(root);
  const sc = scape(L, 46);
  const gauge = tempGauge(L, 90);
  const deep = g(L);
  const deepA = el('path', { d: '', fill: 'none', stroke: C.amber, 'stroke-width': 4 }, deep);
  const deepTx = txt(deep, 0, 0, 'higher score = deeper valley', { size: 28, weight: 800, fill: C.amber, anchor: 'start' });
  const moodTx = txt(L, 960, 980, '', { size: 34, weight: 800 });

  // ---------- same maths ----------
  const M = g(root);
  const cardL = g(M), cardR = g(M);
  rect(cardL, -330, -110, 660, 220, { r: 26, fill: '#0b1520', stroke: C.violet, sw: 3 });
  txt(cardL, 0, -60, 'PHYSICS', { size: 26, weight: 800, fill: C.violet, ls: '0.12em' });
  txt(cardL, 0, 0, 'particles spread out', { size: 32, weight: 700 });
  txt(cardL, 0, 46, 'by energy ÷ temperature', { size: 32, weight: 700 });
  rect(cardR, -330, -110, 660, 220, { r: 26, fill: '#0b1520', stroke: C.amber, sw: 3 });
  txt(cardR, 0, -60, 'THE AI DIAL', { size: 26, weight: 800, fill: C.amber, ls: '0.12em' });
  txt(cardR, 0, 0, 'softmax(', { size: 34, weight: 800, mono: true, fill: C.amber, anchor: 'end', attrs: { x: -10 } });
  txt(cardR, 0, 0, 'scores ÷ T )', { size: 34, weight: 800, mono: true, anchor: 'start', attrs: { x: -10 } });
  txt(cardR, 0, 50, 'chances spread out', { size: 28, weight: 700, fill: C.dim });
  const eq = txt(M, 0, 0, '=', { size: 90, weight: 800, fill: C.ink });
  const sameP = pill(M, 'the same maths', { size: 32, color: C.teal, weight: 800 });
  // analogy only
  const A = g(root);
  const mb = modelBox(A, 340, 260, { label: 'THE MODEL' });
  const noP = g(A);
  [[-30, -10], [0, 18], [26, -14], [-6, -36], [34, 22]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 9, fill: HOT_ORANGE }, noP));
  const noX = el('line', { x1: -60, y1: 50, x2: 60, y2: -60, stroke: C.red, 'stroke-width': 8, 'stroke-linecap': 'round' }, noP);
  const noTx = txt(noP, 0, 100, 'no particles inside', { size: 28, weight: 800, fill: C.red });
  const anP = pill(A, 'only an analogy', { size: 30, color: '#94a3b8', weight: 800 });

  // ---------- closing: low vs high ----------
  const E = g(root);
  const panels = [0, 1].map(i => {
    const gg = g(E);
    rect(gg, -440, -300, 880, 600, { r: 30, fill: '#08121b', stroke: i ? HOT_ORANGE : COLD_BLUE, sw: 3 });
    const inner = g(gg);
    const s = scape(inner, 26, { r: 15 });
    set(inner, { transform: 'translate(0 -40) scale(0.5)' });
    s.labs.forEach(l => show(l, 0)); show(s.plat, 0);
    const gg2 = tempGauge(gg, 60); move(gg2.g, 340, -200, 0.8);
    gg2.set(i ? 1.5 : 0.2);
    txt(gg, 0, -240, i ? 'HIGH TEMPERATURE' : 'LOW TEMPERATURE', { size: 32, weight: 800, fill: i ? HOT_ORANGE : COLD_BLUE, ls: '0.1em' });
    const cap = txt(gg, 0, 190, i ? 'explore the unlikely ones' : 'settle on the most likely choice', { size: 34, weight: 800 });
    return { g: gg, s, cap };
  });

  return function update(t) {
    // intro
    const pQ = vis(t, 0, T.imagine, 0.5, 0.5);
    show(Q, pQ);
    if (pQ > 0) {
      move(Q, 960, 500, lerp(0.7, 1, p(t, 0, 0.7, easeBack)));
      gq.set(1 + 0.6 * Math.sin(t * 1.7));
      show(gq.read, 0);
      move(qm, 0, -10, 1 + 0.08 * Math.sin(t * 3)); show(qm, p(t, T.why + 0.6, 0.4));
      const k = p(t, T.physics, 0.5, easeBack);
      move(phys.g, 0, 300, Math.max(0.01, k)); show(phys.g, clamp(k * 2));
    }

    // landscape
    const pL = vis(t, T.imagine - 0.2, T.maths, 0.6, 0.6);
    show(L, pL);
    if (pL > 0) {
      move(sc.g, 960, 520);
      draw(sc.line, p(t, T.imagine, 1.4));
      show(sc.ground, p(t, T.imagine + 0.6, 0.8));
      sc.labs.forEach((l, i) => show(l, p(t, T.higher + 0.2 + i * 0.2, 0.4)));
      show(sc.plat, p(t, T.higher + 1.0, 0.4));
      sc.update(t, { cold: T.cold + 0.4, hot: T.heat + 0.2 });
      sc.g.querySelectorAll('circle').forEach(c => set(c, { opacity: p(t, T.imagine + 0.8, 0.8) }));
      // deeper-valley arrow
      const dk = vis(t, T.higher, T.cold + 0.4, 0.4, 0.4);
      show(deep, dk);
      set(deepA, { d: `M ${960 - 580} 520 L ${960 - 580} ${520 + 5 * DEPTH - 6}` }); draw(deepA, p(t, T.deeper - 0.4, 0.6));
      set(deepTx, { x: 960 - 580 - 40, y: 440 });
      // thermometer gauge tracks the mood
      const Tm = t < T.cold ? 1 : t < T.heat + 0.2 ? lerp(1, 0.2, p(t, T.cold, 1.2)) : lerp(0.2, 1.6, p(t, T.heat, 1.2));
      move(gauge.g, 1700, 200, Math.max(0.01, p(t, T.cold - 0.4, 0.5, easeBack))); show(gauge.g, p(t, T.cold - 0.4, 0.4));
      gauge.set(Tm, t < T.heat ? 'cold' : 'hot');
      set(gauge.read, { fill: t < T.heat ? COLD_BLUE : HOT_ORANGE });
      const mood = t > T.plateau ? 'some wander out onto the plateau' : t > T.shallower ? 'hot: they land in shallower valleys too' : t > T.heat ? 'hot: lots of energy, jumping around' : t > T.cold ? 'cold: little energy, settle in the deepest valley' : '';
      set(moodTx, { text: mood, fill: t > T.heat ? HOT_ORANGE : COLD_BLUE }); show(moodTx, mood ? 1 : 0);
    }

    // same maths
    const pM = vis(t, T.maths - 0.2, T.analogy - 0.2, 0.5, 0.5);
    show(M, pM);
    if (pM > 0) {
      const kl = p(t, T.maths, 0.6, easeBack), kr = p(t, T.same - 0.3, 0.6, easeBack);
      move(cardL, 560, 560, Math.max(0.01, kl)); show(cardL, clamp(kl * 2));
      move(cardR, 1360, 560, Math.max(0.01, kr)); show(cardR, clamp(kr * 2));
      move(eq, 960, 575); show(eq, p(t, T.same, 0.4));
      move(sameP.g, 960, 790, Math.max(0.01, p(t, T.same + 0.2, 0.5, easeBack))); show(sameP.g, p(t, T.same + 0.2, 0.4));
    }
    // analogy only
    const pA = vis(t, T.analogy - 0.2, T.carries + 0.1, 0.5, 0.4);
    show(A, pA);
    if (pA > 0) {
      move(mb.g, 820, 520); mb.think(t, 0.6);
      move(noP, 1200, 500, Math.max(0.01, p(t, T.noParticles - 0.3, 0.5, easeBack)));
      noP.querySelectorAll('circle').forEach((c, i) => set(c, { transform: `translate(${6 * Math.sin(t * 6 + i)} ${6 * Math.cos(t * 5 + i * 2)})` }));
      draw(noX, p(t, T.noParticles + 0.4, 0.4));
      move(anP.g, 960, 820, Math.max(0.01, p(t, T.analogy, 0.5, easeBack))); show(anP.g, p(t, T.analogy, 0.4));
    }
    // low vs high
    const pE = vis(t, T.carries + 0.5, T.end + 1, 0.5, 0.4);
    show(E, pE);
    if (pE > 0) {
      panels.forEach((pn, i) => {
        const at = i ? T.high : T.low;
        const k = p(t, i ? T.high - 0.3 : T.carries + 0.5, 0.6, easeBack);
        move(pn.g, i ? 1440 : 480, 520, Math.max(0.01, lerp(0.85, 1, k))); show(pn.g, clamp(k * 2));
        pn.s.update(t, i ? { cold: -10, hot: -5 } : { cold: -10, hot: 1e9 });
        show(pn.cap, p(t, at, 0.5));
        set(pn.cap, { fill: mix(C.ink, i ? HOT_ORANGE : COLD_BLUE, vis(t, at, at + 3, 0.3, 1)) });
      });
    }
  };
}
