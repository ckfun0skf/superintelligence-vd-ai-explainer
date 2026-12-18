// Section 3 — Turning scores into chances: softmax as "grow fast, then share 100%".
import { el, set, show, move, g, txt, rect, draw, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { modelBox, pill, icon } from './kit.js';
import { TOP, TAIL, probs } from './model.js';
import { probStrip, COLORS } from './kit4.js';

export function createS3(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    job: a("The network's job"), next: a('The next step'), decoding: a('the decoding step'), choosing: a('does the choosing'), takes: a('takes those scores'),
    softmax: a('called softmax'), chances: a('turn them into chances'), two: a('It does two'), first: a('First, every score'), grows: a('grows very fast'),
    extra: a('Each extra point'), times: a('two point seven times'), small: a('So small differences'), big: a('big differences in size'), positive: a('every value becomes positive'),
    second: a('Second, all of'), added: a('added up'), share: a('its share of'), result: a('The result'), mat: a('gets sixty-two'), sofa: a('"Sofa", twenty-one'),
    floor: a('"Floor", nine'), rug: a('"Rug", five'), else: a('And everything else'), each: a('Each of those two'), sliver: a('a tiny sliver'), million: a('one in a million'),
    so: a('But there are so many'), three: a('about three percent'), keep: a('Keep an eye'), later: a("Later, it's going"),
    end: cue.duration,
  };
  const P1 = probs(1);

  // ---------- network → decoding step ----------
  const HEAD = g(root);
  const net = modelBox(HEAD, 260, 200, { label: 'NETWORK' });
  move(net.g, 250, 250);
  const done = pill(HEAD, '✓ scores out', { size: 24, color: C.teal });
  const arrow = el('path', { d: 'M 420 250 L 700 250', fill: 'none', stroke: C.amber, 'stroke-width': 6, 'stroke-linecap': 'round' }, HEAD);
  const arrowHead = el('path', { d: 'M 690 236 L 712 250 L 690 264 Z', fill: C.amber }, HEAD);
  const DEC = g(HEAD);
  const decBg = rect(DEC, -260, -110, 520, 220, { r: 30, fill: '#1a1508', stroke: C.amber, sw: 4 });
  const decGlow = rect(DEC, -260, -110, 520, 220, { r: 30, fill: C.amber, stroke: 'none', attrs: { opacity: 0.0, filter: 'url(#glowBig)' } });
  txt(DEC, 0, -60, 'DECODING STEP', { size: 28, weight: 800, fill: C.amber, ls: '0.12em' });
  txt(DEC, 0, -22, 'the part that does the choosing', { size: 22, weight: 600, fill: C.dim });
  const smx = txt(DEC, 0, 42, 'softmax', { size: 52, weight: 800, fill: C.ink, mono: true });
  move(DEC, 980, 250);
  const steps = ['① grow fast', '② share 100%'].map((s, i) => pill(HEAD, s, { size: 28, color: i ? C.cyan : C.orange, weight: 800 }));

  // ---------- bars that grow, then pour ----------
  const B = g(root);
  const ZERO = 700, SC = 30, EXH = 340 / Math.exp(5);
  const BX = [520, 700, 880, 1060];
  const bars = TOP.map((tk, i) => {
    const gg = g(B);
    const bar = rect(gg, -66, 0, 132, 0, { r: 10, fill: tk.color, stroke: 'none' });
    const val = txt(gg, 0, 0, '', { size: 34, weight: 800, fill: tk.color, mono: true });
    const lab = txt(gg, 0, ZERO + 40, tk.label, { size: 32, weight: 800 });
    return { g: gg, bar, val, lab };
  });
  const NC = 110;
  const crowdBars = Array.from({ length: NC }, (_, i) => {
    const tier = i < 6 ? 0 : i < 26 ? 1 : 2;
    const s = TAIL[tier][1] + (hash(i * 1.37) - 0.5) * (tier === 2 ? 1.4 : 0.8);
    return { el: rect(B, 1180 + (i / NC) * 560, ZERO, 3.2, 0, { r: 1, fill: mix('#475569', '#94a3b8', hash(i * 7.7)), stroke: 'none' }), s, i };
  });
  const axis = el('line', { x1: 420, y1: ZERO, x2: 1780, y2: ZERO, stroke: '#4b6578', 'stroke-width': 3 }, B);
  const crowdLab = txt(B, 1460, ZERO - 36, 'everything else', { size: 28, weight: 800, fill: '#94a3b8' });
  // inset: +1 point → ×2.7
  const INS = g(root);
  rect(INS, -190, -150, 380, 300, { r: 24, fill: '#0b1520', stroke: '#35546a', sw: 2 });
  const curve = el('path', { d: Array.from({ length: 41 }, (_, i) => { const x = i / 40 * 4; return `${i ? 'L' : 'M'} ${-150 + x * 75} ${110 - Math.exp(x) * 4.1}`; }).join(' '), fill: 'none', stroke: C.orange, 'stroke-width': 5 }, INS);
  const d1 = el('circle', { cx: -150 + 3 * 75, cy: 110 - Math.exp(3) * 4.1, r: 9, fill: C.ink }, INS);
  const d2 = el('circle', { cx: -150 + 4 * 75, cy: 110 - Math.exp(4) * 4.1, r: 9, fill: C.ink }, INS);
  const insLab1 = txt(INS, -150 + 3.5 * 75, 140, '+1 point', { size: 24, weight: 800, fill: C.ink });
  const insLab2 = txt(INS, 0, 0, '×2.7', { size: 40, weight: 800, fill: C.orange, mono: true });
  const insBr = el('path', { d: `M ${-150 + 3 * 75} 122 L ${-150 + 4 * 75} 122 M ${-150 + 4 * 75 + 14} ${110 - Math.exp(3) * 4.1} L ${-150 + 4 * 75 + 14} ${110 - Math.exp(4) * 4.1}`, fill: 'none', stroke: C.ink, 'stroke-width': 3 }, INS);
  move(INS, 1650, 480);
  // "every value becomes positive": a green wave runs along the crowd as it flips up
  const posTag = { g: g(root) };

  // ---------- the 100% strip ----------
  const S = g(root);
  const SY = 620;
  const strip = probStrip(S, 1500, 110, { size: 28 });
  move(strip.g, 960, SY);
  const X0 = 210, cumX = i => X0 + 1500 * P1.slice(0, i).reduce((s2, v) => s2 + v, 0);
  const bigs = P1.map((v, i) => {
    const gg = g(S);
    const cx = cumX(i) + 750 * v * 2 / 2;
    const ly = [470, 470, 450, 380, 310][i], lx = [cx, cx, cx - 10, cx + 30, cx + 90][i];
    const lead = el('path', { d: `M ${cx} ${SY - 62} L ${lx} ${ly + 36}`, fill: 'none', stroke: COLORS[i], 'stroke-width': 3 }, gg);
    const num = txt(gg, lx, ly, i < 4 ? `${Math.round(v * 100)}%` : '3%', { size: i < 2 ? 76 : 52, weight: 800, fill: COLORS[i], mono: true });
    const lab = i < 3 ? txt(gg, cx, SY + 2, TOP[i].label, { size: 34, weight: 800, fill: '#04121a' }) : txt(gg, lx, ly - 52, i < 4 ? TOP[i].label : 'everything else', { size: 26, weight: 800, fill: COLORS[i] });
    return { g: gg, lead, num, lab };
  });
  const pours = TOP.map((tk, i) => rect(S, 0, 0, 10, 10, { r: 8, fill: tk.color, stroke: 'none' }));
  // "add up → share 100%": a bracket spans the whole strip and the frame glows once it's full
  const totalTag = { g: g(S) };
  const totBr = el('path', { d: `M ${X0} ${SY + 112} L ${X0} ${SY + 128} L ${X0 + 1500} ${SY + 128} L ${X0 + 1500} ${SY + 112}`, fill: 'none', stroke: C.cyan, 'stroke-width': 4, 'stroke-linejoin': 'round' }, totalTag.g);
  const totGlow = rect(totalTag.g, X0 - 10, SY - 65, 1520, 130, { r: 20, fill: 'none', stroke: C.cyan, sw: 5, attrs: { opacity: 0, filter: 'url(#glow)' } });
  // tail magnifier
  const MAG = g(root);
  const magRing = el('circle', { r: 150, fill: '#0b1520', stroke: '#94a3b8', 'stroke-width': 5 }, MAG);
  const hair = Array.from({ length: 70 }, (_, i) => el('line', { x1: -120 + i * 3.5, y1: -60, x2: -120 + i * 3.5, y2: 60, stroke: mix('#475569', '#cbd5e1', hash(i * 3.1)), 'stroke-width': 1.4 }, MAG));
  const magTx = txt(MAG, 0, 100, 'each < 1 in a million', { size: 21, weight: 800, fill: C.ink });
  const magHandle = el('path', { d: 'M 104 104 L 170 170', stroke: '#94a3b8', 'stroke-width': 14, 'stroke-linecap': 'round' }, MAG);
  const magLink = el('path', { d: '', fill: 'none', stroke: '#94a3b8', 'stroke-width': 3, 'stroke-dasharray': '6 6' }, root);
  const eye = g(root);
  el('path', { d: 'M -50 0 Q 0 -40 50 0 Q 0 40 -50 0 Z', fill: 'none', stroke: C.amber, 'stroke-width': 5 }, eye);
  const pupil = el('circle', { r: 14, fill: C.amber }, eye);
  const thermo = g(root);
  rect(thermo, -12, -70, 24, 110, { r: 12, fill: '#120f0b', stroke: C.orange, sw: 4 });
  el('circle', { cy: 50, r: 22, fill: C.orange }, thermo);
  const merc = rect(thermo, -6, 0, 12, 50, { r: 6, fill: C.orange, stroke: 'none' });

  // ---------- the ×2.7 ladder: each +1 point of score = 2.7 copies of the previous size ----------
  const LAD = g(root);
  const LX = i => 1222 + i * 106, LW = 66, LH = 300;
  const LV = ['1', '2.7', '7.4', '20', '55', '148'];
  const ladAxis = el('line', { x1: 1170, y1: ZERO, x2: 1780, y2: ZERO, stroke: '#4b6578', 'stroke-width': 3 }, LAD);
  const ladCap = txt(LAD, 1772, ZERO + 36, 'score', { size: 22, weight: 700, fill: C.dim, anchor: 'start' });
  const lad = [0, 1, 2, 3, 4, 5].map(i => {
    const col = mix('#fdba74', '#f97316', i / 5);
    const bar = rect(LAD, LX(i) - LW / 2, ZERO, LW, 0, { r: 6, fill: col, stroke: 'none' });
    const copies = [0, 1, 2].map(() => rect(LAD, LX(i) - LW / 2, ZERO, LW, 0, { r: 6, fill: 'none', stroke: '#fde68a', sw: 3, attrs: { 'stroke-dasharray': '6 5' } }));
    const val = txt(LAD, LX(i), ZERO, LV[i], { size: 26, weight: 800, fill: C.ink, mono: true });
    const tick = txt(LAD, LX(i), ZERO + 36, String(i), { size: 26, weight: 800, fill: C.orange, mono: true });
    return { bar, copies, val, tick };
  });
  const hops = [1, 2, 3, 4, 5].map(j => {
    const gg = g(LAD);
    const arc = el('path', { d: `M ${LX(j - 1)} ${ZERO + 62} Q ${(LX(j - 1) + LX(j)) / 2} ${ZERO + 100} ${LX(j)} ${ZERO + 62}`, fill: 'none', stroke: C.orange, 'stroke-width': 4, 'stroke-linecap': 'round' }, gg);
    const lab = txt(gg, (LX(j - 1) + LX(j)) / 2, ZERO + 112, '+1', { size: 22, weight: 800, fill: C.orange, mono: true });
    const mul = pill(LAD, '×2.7', { size: 26, color: C.amber, weight: 800, mono: true });
    return { gg, arc, lab, mul };
  });
  const ladTitle = txt(LAD, 1475, ZERO + 165, 'score +1  →  size ×2.7', { size: 32, weight: 800, fill: C.amber });
  const gapTag = pill(root, '+1.1 points → ×3 size', { size: 26, color: C.amber, weight: 800 });

  return function update(t) {
    // ---------- header: network → decoding step ----------
    const pH = vis(t, 0, T.second + 0.2, 0.5, 0.6);
    show(HEAD, pH);
    if (pH > 0) {
      // the header starts large and centred, then lifts to the top when the bars arrive
      const lift = p(t, T.takes - 1.0, 1.0, easeIO), hs = lerp(1.3, 1, lift);
      const fx = lerp(250, 700, p(t, T.next - 0.3, 1.0, easeIO)), fy = lerp(300, 280, p(t, T.next - 0.3, 1.0, easeIO));
      set(HEAD, { transform: `translate(${lerp(960 - fx * 1.3, 0, lift)} ${lerp(520 - fy * 1.3, 0, lift)}) scale(${hs})` });
      net.think(t, 0.3 * (1 - p(t, T.job, 0.6)) + 0.5 * vis(t, 0, T.job + 0.3, 0.3, 0.5), 1);
      move(done.g, 250, 440); show(done.g, p(t, T.job + 0.3, 0.4, easeBack));
      draw(arrow, p(t, T.next, 0.6)); show(arrowHead, p(t, T.next + 0.5, 0.2));
      const dk = p(t, T.decoding - 0.2, 0.6, easeBack);
      move(DEC, 980, 250, Math.max(0.01, dk)); show(DEC, clamp(dk * 2));
      set(decGlow, { opacity: 0.15 * vis(t, T.choosing, T.takes + 1, 0.3, 0.5) + 0.12 * vis(t, T.softmax, T.chances + 1.5, 0.3, 0.5) });
      set(smx, { fill: mix(C.ink, C.amber, vis(t, T.softmax, T.chances + 1, 0.2, 0.5)) });
      steps.forEach((s, i) => {
        const k = p(t, T.two + 0.3 + i * 0.4, 0.4, easeBack);
        move(s.g, 1380, 190 + i * 70, Math.max(0.01, k)); show(s.g, clamp(k * 2));
        set(s.r, { 'stroke-width': 2 + 3 * vis(t, i ? T.second : T.first, i ? T.result : T.second, 0.3, 0.4) });
      });
    }

    // ---------- bars: scores → grow fast ----------
    const pB = vis(t, T.takes - 0.6, T.result + 0.6, 0.6, 0.5);
    show(B, pB);
    if (pB > 0) {
      const grow = p(t, T.small - 0.1, 1.8, easeIO);           // score height → exp height (after the ladder)
      const pos = p(t, T.positive - 0.3, 1.2, easeIO);          // crowd flips to tiny positive
      const pour = p(t, T.added - 0.2, 1.4, easeIO);            // bars fly into the strip
      bars.forEach((b, i) => {
        const hs = TOP[i].s * SC, he = Math.exp(TOP[i].s) * EXH;
        const h = lerp(hs, he, grow);
        const x = lerp(BX[i], -750 + 960 + 1500 * (P1.slice(0, i).reduce((s, v) => s + v, 0) + P1[i] / 2), pour);
        const y = lerp(ZERO, SY + 55, pour);
        set(b.bar, { y: -h * (1 - pour) - lerp(0, 40, pour), height: Math.max(0, h * (1 - pour) + 80 * pour), width: lerp(132, 1500 * P1[i], pour), x: -lerp(132, 1500 * P1[i], pour) / 2, opacity: 1 - p(t, T.added + 1.0, 0.3) });
        move(b.g, x, y);
        set(b.val, { y: -h - 28, text: grow < 0.5 ? TOP[i].s.toFixed(1) : String(Math.round(Math.exp(TOP[i].s))) });
        show(b.val, 1 - pour); set(b.lab, { y: 40 }); show(b.lab, 1 - pour);
      });
      const crowdOn = 1 - vis(t, T.first - 0.2, T.small + 0.3, 0.4, 0.5);
      crowdBars.forEach(c => {
        const neg = -c.s * SC * p(t, T.takes - 0.4, 1.2);
        const h = lerp(neg, -3, pos);
        const dl = c.i / NC * 0.9, wave = vis(t, T.positive - 0.3 + dl, T.positive + 0.7 + dl, 0.2, 0.6);
        set(c.el, { y: h >= 0 ? ZERO : ZERO + h, height: Math.abs(h), opacity: (1 - pour) * crowdOn, fill: mix(mix('#475569', '#94a3b8', hash(c.i * 7.7)), C.green, wave) });
      });
      draw(axis, p(t, T.takes - 0.4, 0.6)); set(axis, { opacity: 1 - pour });
      show(crowdLab, p(t, T.takes, 0.5) * (1 - pour) * crowdOn);
    }
    const pI = 0;
    show(INS, pI);
    if (pI > 0) {
      draw(curve, p(t, T.extra - 0.2, 1.0)); show(d1, p(t, T.extra + 0.6, 0.3)); show(d2, p(t, T.times - 0.4, 0.3));
      show(insLab1, p(t, T.extra + 0.8, 0.3)); show(insBr, p(t, T.extra + 0.8, 0.3));
      move(insLab2, -40, -90, 1 + 0.25 * vis(t, T.times, T.times + 1, 0.2, 0.4)); show(insLab2, p(t, T.times, 0.3, easeBack));
    }

    // ---------- the ×2.7 ladder ----------
    const pLd = vis(t, T.first, T.small + 0.3, 0.5, 0.5);
    show(LAD, pLd);
    if (pLd > 0) {
      const H0 = T.extra - 0.3, HS = Math.max(0.7, (T.small - 0.4 - H0) / 5);
      const hopAt = j => H0 + (j - 1) * HS;
      // the view zooms out by 2.7 at each hop, so the newest bar always fills the frame
      const zs = [1, 2, 3, 4, 5].reduce((acc, j) => acc + p(t, hopAt(j), 0.3, easeIO), 0);
      const unit = LH / Math.exp(zs);
      draw(ladAxis, p(t, T.first, 0.5)); show(ladCap, p(t, T.first + 0.2, 0.4));
      lad.forEach((L, i) => {
        const born = i === 0 ? T.first + 0.4 : hopAt(i) + 0.3;
        const fuse = i === 0 ? p(t, born, 0.4, easeOut) : p(t, born + 0.45, 0.2);
        const h = Math.exp(i) * unit;
        set(L.bar, { y: ZERO - h * fuse, height: h * fuse });
        // the copies: the previous bar, stacked 2.7 times
        const ph = i ? Math.exp(i - 1) * unit : 0;
        L.copies.forEach((c, k) => {
          const portion = k < 2 ? 1 : Math.E - 2;
          const kc = i ? p(t, born + k * 0.12, 0.15) : 0;
          // each copy drops onto the stack: copies 1 and 2 are full, the third is 0.7 of one
          set(c, { y: ZERO - ph * (k + portion * kc), height: ph * portion * kc, opacity: kc * (1 - fuse) });
        });
        const vk = p(t, born + (i ? 0.45 : 0.3), 0.3);
        set(L.val, { y: ZERO - Math.max(h, 0) - 14, opacity: vk * (h > 6 || i === 0 ? 1 : 0.55) });
        show(L.tick, p(t, born - 0.2, 0.3));
      });
      hops.forEach((hp, k) => {
        const j = k + 1, t0 = hopAt(j);
        draw(hp.arc, p(t, t0 - 0.1, 0.35, easeOut)); show(hp.lab, p(t, t0, 0.25));
        const km = vis(t, t0 + 0.35, t0 + 1.4, 0.15, 0.3), sc = p(t, t0 + 0.35, 0.35, easeBack);
        move(hp.mul.g, LX(j), ZERO - LH - 50, Math.max(0.01, sc * (1 + 0.25 * vis(t, T.times, T.times + 0.9, 0.2, 0.4))));
        show(hp.mul.g, km);
      });
      const tk = p(t, T.times - 0.2, 0.5, easeBack);
      show(ladTitle, clamp(tk * 2));
      set(ladTitle, { transform: `translate(1475 ${ZERO + 165}) scale(${Math.max(0.01, tk * (1 + 0.06 * vis(t, T.times, T.times + 1, 0.2, 0.4)))}) translate(-1475 ${-(ZERO + 165)})` });
    }
    // small score gap → big size gap
    const kg = p(t, T.big - 0.3, 0.45, easeBack);
    move(gapTag.g, 800, 470, Math.max(0.01, kg)); show(gapTag.g, clamp(kg * 2) * (1 - p(t, T.second - 0.3, 0.4)));


    // ---------- the strip ----------
    const pS = vis(t, T.added + 0.2, T.end + 1, 0.5, 0.4);
    show(S, pS);
    if (pS > 0) {
      const fill = p(t, T.added + 0.6, 1.2);
      const labAt = [T.mat, T.sofa, T.floor, T.rug, T.three];
      strip.set(P1, fill, false);
      // big numbers appear as they're spoken
      strip.labs.forEach(l => set(l, { text: '' }));
      bigs.forEach((b, i) => {
        const k = p(t, labAt[i] - 0.15, 0.45, easeBack);
        show(b.g, clamp(k * 2)); set(b.num, { transform: `translate(0 ${(1 - k) * 20})` });
        show(b.lab, p(t, T.result + 0.4, 0.4) * (i === 4 ? p(t, T.else, 0.4) : 1));
        show(b.lead, i >= 2 ? k : 0);
      });
      show(totalTag.g, vis(t, T.share - 0.3, T.result + 1.5, 0.4, 0.4));
      draw(totBr, p(t, T.added + 0.6, 1.2, easeIO));
      set(totGlow, { opacity: 0.8 * vis(t, T.added + 1.7, T.added + 2.8, 0.1, 0.7) });
      pours.forEach(pp => show(pp, 0));
    }
    // magnifier over the thin tail slice
    const pM = vis(t, T.each - 0.2, T.keep + 0.2, 0.5, 0.5);
    show(MAG, pM);
    const tailX = 960 + 750 - 1500 * P1[4] / 2;
    if (pM > 0) {
      move(MAG, 1500, 880 + 5 * Math.sin(t * 1.3), lerp(0.4, 1, p(t, T.each - 0.2, 0.7, easeBack)));
      // the slivers shimmer one by one, then slide together into one visible block ("together ≈ 3%")
      const gather = p(t, T.so + 1.0, 1.6, easeIO);
      hair.forEach((h, i) => {
        const x = lerp(-120 + i * 3.5 + 1.5 * Math.sin(t * 2 + i), -52 + i * 1.5, gather);
        const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 0.7);
        set(h, { x1: x, x2: x, y1: lerp(-60, -40, gather), y2: lerp(60, 40, gather), stroke: gather > 0.5 ? mix('#cbd5e1', C.amber, (gather - 0.5) * 2) : mix('#475569', '#cbd5e1', hash(i * 3.1)), opacity: (0.4 + 0.6 * vis(t, T.sliver + i * 0.02, T.end, 0.2, 0.2)) * lerp(0.55 + 0.45 * tw, 1, gather) });
      });
      set(magTx, { text: t > T.so ? 'together ≈ 3%' : 'each < 1 in a million', fill: t > T.so ? C.amber : C.ink });
    }
    set(magLink, { d: `M ${tailX} ${SY + 58} L ${1500 + 60} ${880 - 140}` }); show(magLink, pM * 0.8);
    // keep an eye on it … it will matter
    const pE = vis(t, T.keep - 0.1, T.end + 1, 0.4, 0.3);
    show(eye, pE); move(eye, 1470, 880, Math.max(0.01, p(t, T.keep - 0.1, 0.5, easeBack)));
    set(pupil, { cx: 8 * Math.sin(t * 2) });
    const pT = p(t, T.later, 0.5, easeBack);
    show(thermo, clamp(pT * 2)); move(thermo, 1600, 870, Math.max(0.01, pT));
    const mk = 0.5 + 0.5 * Math.sin(t * 2.5);
    set(merc, { y: 50 - 50 - 40 * mk, height: 50 + 40 * mk });
  };
}
