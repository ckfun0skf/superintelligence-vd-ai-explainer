// Section 10 — More than the dial: T = 0, near-ties, what really changes answers, seeds,
// takeaways, the recap loop, like & subscribe, and the context-window teaser.
import { el, set, show, move, g, txt, rect, draw, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { modelBox, pill, icon, lockBadge, TILE } from './kit.js';
import { TOP, probs } from './model.js';
import { tempGauge, wheel, COLORS, fmtPct } from './kit4.js';

export function createS10(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    zero: a('So what about a temperature'), divide: a("You can't divide"), switch: a('special switch'), greedy: a('greedy decoding'),
    will: a('Will that always'), usually: a('Usually close'), tied: a('Two tokens can be almost'), servers: a('And on big servers'), tip: a('tip a near-tie'),
    biggest: a('But the biggest reason'), dial: a("isn't the dial"), reading: a("It's what the model is reading"),
    hidden: a('Different hidden instructions'), history: a('a longer chat history'), date: a("today's date"), search: a('a web search'), newer: a('a newer version'),
    scores: a('changes the scores themselves'), rng: a('random number generator'), seed: a('called a seed'),
    ifSeed: a('If the system lets you set'), settings: a('and the settings'), input: a('the input'), version: a('the model version'), computers: a('and the computers'), again: a('the same picks again'),
    takeaway: a('So what should you take away'), oneRight: a('For tasks with one right'), facts: a('pulling out facts'), consistent: a('more consistent'),
    notCorrect: a("But consistent isn't"), mistake: a('the same mistake'), checking: a('checking still matters'),
    brain: a('For brainstorming'), variety: a('more variety'), rules: a('These are rules of thumb'),
    together: a("Let's put it all together"), r1: a('The model scores every'), r2: a('Temperature reshapes'), r3: a('Softmax turns them'), r4: a('Trimming cuts'),
    r5: a('And a spin of the wheel'), r6: a('Then the text grows'), repeats: a('and it repeats'), learned: a('What the model learned'), changes: a("What changes is the text"), how: a('how each token is chosen'),
    like: a('If this helped you'), likeW: a('like the video'), subW: a('subscribe'),
    one: a('One more question'), ten: a('ten messages ago'), fresh: a('a new chat often'), ctx: a("That's the context window"), right: a('to read right now'), next: a("It's our next episode"),
    end: cue.duration,
  };

  // ================= A: T = 0 and near-ties =================
  const A = g(root);
  const gz = tempGauge(A, 150);
  const div0 = txt(A, 0, 0, 'score ÷ 0 = ?', { size: 44, weight: 800, fill: C.red, mono: true });
  const sw = g(A);
  rect(sw, -150, -46, 300, 92, { r: 46, fill: '#0b1520', stroke: C.cyan, sw: 3 });
  const swKnob = el('circle', { r: 34, fill: C.cyan }, sw);
  txt(sw, 0, 80, 'switch → greedy', { size: 28, weight: 800, fill: C.cyan });
  const answers = ['A cosy, quiet café for cat lovers.', 'A cosy, peaceful café for cat lovers.'].map((s, i) => {
    const gg = g(A);
    rect(gg, -360, -56, 720, 112, { r: 22, fill: '#0f2530', stroke: i ? C.violet : C.teal, sw: 3 });
    txt(gg, -330, -22, `try ${i + 1}`, { size: 22, weight: 700, fill: C.dim, anchor: 'start', mono: true });
    const parts = s.split(i ? 'peaceful' : 'quiet');
    const t1 = txt(gg, -330, 18, '', { size: 32, weight: 700, anchor: 'start' });
    [parts[0], i ? 'peaceful' : 'quiet', parts[1]].forEach((x, k) => el('tspan', { text: x, fill: k === 1 ? C.amber : C.ink, 'font-weight': k === 1 ? 800 : 700 }, t1));
    return gg;
  });
  const almost = pill(A, 'almost the same — not guaranteed', { size: 28, color: C.amber, weight: 800 });
  const TIE = g(A);
  const tieBars = [['quiet', 0.401, C.teal], ['peaceful', 0.400, C.violet]].map(([l, v, c], i) => {
    const gg = g(TIE);
    txt(gg, -20, 0, l, { size: 30, weight: 800, anchor: 'end', fill: c });
    const b = rect(gg, 0, -26, 0, 52, { r: 10, fill: c, stroke: 'none' });
    const tx = txt(gg, 0, 2, '', { size: 26, weight: 800, mono: true, anchor: 'start', fill: C.ink });
    move(gg, 0, i * 80);
    return { b, tx, v };
  });
  const server = g(A);
  [0, 1, 2].forEach(i => { rect(server, -70, -80 + i * 54, 140, 44, { r: 8, fill: '#0b1520', stroke: '#5b7a90', sw: 2 }); el('circle', { cx: 46, cy: -58 + i * 54, r: 6, fill: C.green }, server); });
  const wobble = txt(server, 0, 110, 'tiny rounding differences', { size: 24, weight: 700, fill: C.dim });

  // ================= B: what really changes answers =================
  const B = g(root);
  const smallDial = tempGauge(B, 70);
  const dialX = el('line', { x1: -80, y1: 80, x2: 80, y2: -80, stroke: C.red, 'stroke-width': 8, 'stroke-linecap': 'round' }, smallDial.g);
  const bm = modelBox(B, 300, 240, { label: 'THE MODEL' });
  const readHead = txt(B, 470, 250, 'WHAT IT READS', { size: 28, weight: 800, fill: C.cyan, ls: '0.1em' });
  const INS = ['hidden app instructions', 'a longer chat history', "today's date", 'a web search result', 'a newer model version'];
  const inChips = INS.map((s, i) => pill(B, s, { size: 26, color: [C.amber, C.cyan, C.teal, C.violet, C.orange][i], weight: 700 }));
  const sbars = [0, 1, 2, 3].map(i => {
    const r = rect(B, 0, 0, 0, 40, { r: 8, fill: TOP[i].color, stroke: 'none' });
    const l = txt(B, 0, 0, TOP[i].label, { size: 24, weight: 800, anchor: 'end', fill: TOP[i].color });
    return { r, l };
  });
  const scoresLab = txt(B, 1560, 300, 'new scores', { size: 28, weight: 800, fill: C.ink });
  // seed → random numbers → wheel
  const SEED = g(root);
  const seedBox = g(SEED);
  rect(seedBox, -170, -70, 340, 140, { r: 22, fill: '#0b1520', stroke: C.green, sw: 3 });
  txt(seedBox, 0, -32, 'RANDOM NUMBERS', { size: 24, weight: 800, fill: C.green, ls: '0.08em' });
  const rngTx = txt(seedBox, 0, 18, '', { size: 30, weight: 800, mono: true });
  const seedPill = pill(SEED, 'seed: 42', { size: 30, color: C.green, mono: true, weight: 800 });
  const sWh = wheel(SEED, 120, { labelSize: 20 });
  const rngAr = el('path', { d: 'M 900 540 L 1130 540', fill: 'none', stroke: C.green, 'stroke-width': 5, 'stroke-dasharray': '10 8' }, SEED);
  const CHECK = ['seed', 'settings', 'input', 'model version', 'computers'];
  const checks = CHECK.map(s => { const gg = g(SEED); const ic = icon(gg, 'check', 0.5, C.green); move(ic, -20, 0, 0.5); txt(gg, 10, 2, 'same ' + s, { size: 28, weight: 700, anchor: 'start' }); return gg; });
  const samePicks = pill(SEED, '→ often the same picks again', { size: 30, color: C.green, weight: 800 });

  // ================= C: takeaways =================
  const TK = g(root);
  const tcard = (title, items, Tv, col) => {
    const gg = g(TK);
    rect(gg, -380, -260, 760, 520, { r: 30, fill: '#0b1520', stroke: col, sw: 3 });
    txt(gg, 0, -200, title, { size: 34, weight: 800, fill: col });
    const gz2 = tempGauge(gg, 80); move(gz2.g, 0, -60, 1); gz2.set(Tv, Tv < 1 ? 'lower' : 'higher'); show(gz2.name, 0);
    const its = items.map((s, i) => pill(gg, s, { size: 24, color: col }));
    const res = txt(gg, 0, 200, '', { size: 30, weight: 800, fill: C.ink });
    return { g: gg, its, res };
  };
  const cA = tcard('ONE RIGHT ANSWER', ['facts', 'code', 'data'], 0.3, C.cyan);
  const cB = tcard('BRAINSTORMS · STORIES', ['ideas', 'names', 'stories'], 1.3, C.orange);
  const warn = g(TK);
  rect(warn, -400, -50, 800, 100, { r: 24, fill: '#1f0f10', stroke: C.red, sw: 3 });
  txt(warn, 0, 2, 'consistent ≠ correct · checking still matters', { size: 30, weight: 800, fill: C.red });
  const thumb = pill(TK, 'rules of thumb · every app has its own settings', { size: 26, color: '#94a3b8' });

  // ================= D: recap loop =================
  const D = g(root);
  const RC = [['the model scores every token', C.teal], ['temperature reshapes', C.orange], ['softmax → chances', C.amber], ['trimming cuts the tail', C.violet], ['a spin picks one', C.green]];
  const ring = RC.map(([s, c], i) => {
    const gg = g(D);
    const bg = rect(gg, -215, -44, 430, 88, { r: 44, fill: '#0b1520', stroke: c, sw: 3 });
    txt(gg, 0, 2, s, { size: 25, weight: 800, fill: c });
    return { g: gg, bg, c };
  });
  const RX = i => 960 + 470 * Math.sin((i / 5) * Math.PI * 2), RY = i => 520 - 300 * Math.cos((i / 5) * Math.PI * 2);
  const orbit = el('ellipse', { cx: 960, cy: 520, rx: 470, ry: 300, fill: 'none', stroke: '#35546a', 'stroke-width': 3, 'stroke-dasharray': '10 10' }, D);
  D.insertBefore(orbit, D.firstChild);
  const tokDot = el('circle', { r: 14, fill: '#e6fffb', filter: 'url(#glow)' }, D);
  const grow = txt(D, 960, 500, '', { size: 34, weight: 700, fill: C.ink });
  const lockL = lockBadge(D, { r: 40 });
  const learnedTx = txt(D, 960, 590, '', { size: 30, weight: 800, fill: C.amber });

  // ================= E: like & subscribe (same choreography as Part 03) =================
  const LIKE = g(root);
  const ctaGlow = el('ellipse', { cx: 960, cy: 540, rx: 620, ry: 220, fill: C.teal, opacity: 0.06, filter: 'url(#glowBig)' }, LIKE);
  const likeBtn = g(LIKE);
  const likeBg = rect(likeBtn, -170, -60, 340, 120, { r: 60, fill: '#0c1925', stroke: C.ink, sw: 3 });
  const likeIcG = g(likeBtn); const likeIc = icon(likeIcG, 'like', 0.7, C.ink); move(likeIc, 0, 0, 0.7);
  txt(likeBtn, 40, 4, 'Like', { size: 40, weight: 800 });
  const subBtn = g(LIKE);
  const subBg = rect(subBtn, -220, -60, 440, 120, { r: 60, fill: '#c81e1e', stroke: 'none' });
  const subTx = txt(subBtn, 0, 4, 'Subscribe', { size: 44, weight: 800, fill: '#fff' });
  const subTx2 = txt(subBtn, 0, 4, 'Subscribed ✓', { size: 40, weight: 800, fill: '#e4e4e7' });
  const bell = g(LIKE);
  const bellBg = el('circle', { r: 56, fill: '#0c1925', stroke: C.ink, 'stroke-width': 3 }, bell);
  const bellIc = g(bell);
  el('path', { d: 'M -24 14 L -24 -4 Q -24 -28 0 -30 Q 24 -28 24 -4 L 24 14 L 32 22 L -32 22 Z', fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' }, bellIc);
  el('path', { d: 'M -8 28 Q 0 38 8 28', fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round' }, bellIc);
  const bellWaves = [-1, 1].map(sd => el('path', { d: `M ${sd * 40} -22 Q ${sd * 52} 0 ${sd * 40} 22 M ${sd * 50} -30 Q ${sd * 66} 0 ${sd * 50} 30`, fill: 'none', stroke: C.amber, 'stroke-width': 4, 'stroke-linecap': 'round' }, bell));
  const ripples = [0, 1, 2].map(() => el('circle', { r: 10, fill: 'none', stroke: '#fff', 'stroke-width': 4 }, LIKE));
  const plusOne = txt(LIKE, 0, 0, '+1', { size: 44, weight: 800, fill: '#93c5fd' });
  const burst = Array.from({ length: 28 }, (_, i) => {
    const e = rect(LIKE, -7, -4, 14, 8, { r: 3, fill: TILE[i % 8], stroke: 'none' });
    return { e, a: hash(i * 3.7) * Math.PI * 2, v: 160 + hash(i * 9.1) * 260, spin: (hash(i * 5.3) - 0.5) * 720, grp: i < 10 ? 0 : 1 };
  });
  const cursor = g(LIKE);
  el('path', { d: 'M 0 0 L 0 46 L 12 35 L 21 56 L 30 52 L 21 32 L 38 32 Z', fill: '#fff', stroke: '#0b1218', 'stroke-width': 3, 'stroke-linejoin': 'round' }, cursor);

  // ================= F: context-window teaser =================
  const F = g(root);
  const MSG = 12;
  const msgs = Array.from({ length: MSG }, (_, i) => {
    const gg = g(F);
    const me = i % 2 === 0;
    const w = 240 + hash(i * 4.1) * 240;
    rect(gg, me ? -w : 0, -22, w, 44, { r: 18, fill: me ? '#1e3a5f' : '#12303a', stroke: 'none' });
    return { g: gg, me, w };
  });
  const tenAgo = pill(F, '10 messages ago', { size: 24, color: C.amber });
  const win = rect(F, -540, 0, 1080, 0, { r: 24, fill: 'none', stroke: C.teal, sw: 5 });
  const winLab = txt(F, 0, 0, 'THE CONTEXT WINDOW', { size: 30, weight: 800, fill: C.teal, ls: '0.12em' });
  const winSub = txt(F, 0, 0, 'the text the model is given to read right now', { size: 26, weight: 600, fill: C.dim });
  const newChat = pill(F, '+ new chat → starts from scratch', { size: 26, color: C.cyan });
  const nextTx = txt(F, 960, 1010, 'NEXT · DEEP DIVE 05: THE CONTEXT WINDOW', { size: 40, weight: 800, fill: C.teal, ls: '0.06em' });
  const qTx = txt(F, 960, 130, '', { size: 34, weight: 700, fill: C.ink });

  const pop = (n, t, at, x, y, s = 1) => { const k = p(t, at, 0.45, easeBack); move(n, x, y, Math.max(0.01, k * s)); show(n, clamp(k * 2)); return k; };

  return function update(t) {
    // ---------------- A ----------------
    const pA = vis(t, 0, T.biggest - 0.2, 0.5, 0.5);
    show(A, pA);
    if (pA > 0) {
      const shrink = p(t, T.will - 0.3, 0.8);
      move(gz.g, lerp(960, 260, shrink), lerp(470, 300, shrink), Math.max(0.01, lerp(1, 0.65, shrink) * p(t, 0, 0.6, easeBack)));
      gz.set(lerp(1, 0, p(t, T.zero + 1.0, 1.2, easeIO)));
      show(div0, vis(t, T.divide, T.switch + 0.4, 0.3, 0.4)); move(div0, 960, 760);
      const ks = pop(sw, t, T.switch - 0.2, lerp(960, 260, shrink), lerp(800, 560, shrink), lerp(1, 0.7, shrink));
      set(swKnob, { cx: lerp(-100, 100, p(t, T.switch + 0.6, 0.3, easeOut)), fill: mix('#5b7a90', C.cyan, p(t, T.switch + 0.6, 0.3)) });
      answers.forEach((an, i) => pop(an, t, T.will + 0.4 + i * 0.6, 1100, 260 + i * 140));
      pop(almost.g, t, T.usually, 1100, 510);
      show(TIE, p(t, T.tied - 0.2, 0.5)); move(TIE, 920, 680);
      tieBars.forEach((tb, i) => {
        const wob = vis(t, T.servers + 0.6, T.end, 0.4, 0.4) * 0.0025 * Math.sin(t * 5 + i * Math.PI);
        const v = tb.v + wob;
        set(tb.b, { width: 900 * v * p(t, T.tied, 0.8) });
        set(tb.tx, { x: 900 * v + 14, text: `${(v * 100).toFixed(2)}%` });
      });
      pop(server, t, T.servers, 440, 760);
      show(wobble, p(t, T.servers + 1, 0.4));
    }

    // ---------------- B ----------------
    const pB = vis(t, T.biggest - 0.2, T.rng - 0.3, 0.5, 0.5);
    show(B, pB);
    if (pB > 0) {
      pop(smallDial.g, t, T.biggest, 960, 260); smallDial.set(0.7 + 0.2 * Math.sin(t)); show(smallDial.name, 0);
      draw(dialX, p(t, T.dial, 0.4));
      set(smallDial.g, { opacity: 1 - p(t, T.reading, 0.5) });
      pop(bm.g, t, T.reading - 0.2, 1060, 560); bm.think(t, 0.5 + 0.5 * vis(t, T.scores, T.end, 0.3, 0.3));
      show(readHead, p(t, T.reading, 0.4));
      const at = [T.hidden, T.history, T.date, T.search, T.newer];
      inChips.forEach((c, i) => {
        const k = p(t, at[i] - 0.1, 0.45, easeBack);
        const fly = p(t, T.scores - 0.3 + i * 0.08, 0.6, easeIO);
        move(c.g, lerp(470, 900, fly), lerp(330 + i * 90, 560, fly), Math.max(0.01, k * lerp(1, 0.3, fly)));
        show(c.g, clamp(k * 2) * (1 - fly * 0.9));
      });
      const kS = p(t, T.scores + 0.3, 0.6);
      sbars.forEach((b, i) => {
        const v0 = probs(1)[i], v1 = [0.21, 0.55, 0.06, 0.15][i];
        const v = lerp(v0, v1, p(t, T.scores + 0.6, 1.0, easeIO));
        set(b.r, { x: 1440, y: 360 + i * 60, width: 360 * v * kS / 0.62 });
        set(b.l, { x: 1425, y: 381 + i * 60 }); show(b.l, kS);
      });
      show(scoresLab, kS);
    }
    // seed
    const pS = vis(t, T.rng - 0.3, T.takeaway - 0.2, 0.5, 0.5);
    show(SEED, pS);
    if (pS > 0) {
      pop(seedBox, t, T.rng - 0.2, 720, 540);
      set(rngTx, { text: [0, 1, 2].map(k => String(Math.floor(hash(Math.floor(t * 4) * 3.1 + k) * 90 + 10))).join(' · ') });
      pop(seedPill.g, t, T.seed, 720, 400);
      show(rngAr, p(t, T.rng + 0.6, 0.5)); set(rngAr, { 'stroke-dashoffset': -t * 40 });
      pop(sWh.g, t, T.rng + 0.6, 1300, 540);
      sWh.set(probs(1), -t * 220 * (1 - p(t, T.ifSeed, 0.6)));
      const shift = p(t, T.ifSeed - 0.3, 0.8, easeIO);
      set(seedBox, { transform: `translate(${lerp(720, 520, shift)} ${lerp(540, 300, shift)}) scale(${lerp(1, 0.7, shift)})` });
      move(seedPill.g, lerp(720, 520, shift), lerp(400, 190, shift), lerp(1, 0.8, shift));
      move(sWh.g, lerp(1300, 1460, shift), lerp(540, 300, shift), lerp(1, 0.7, shift));
      set(rngAr, { d: `M ${lerp(900, 650, shift)} ${lerp(540, 300, shift)} L ${lerp(1130, 1350, shift)} ${lerp(540, 300, shift)}` });
      const cat = [T.ifSeed, T.settings, T.input, T.version, T.computers];
      checks.forEach((c, i) => pop(c, t, cat[i], 760, 470 + i * 70));
      pop(samePicks.g, t, T.again - 0.3, 960, 860);
    }

    // ---------------- C ----------------
    const pC = vis(t, T.takeaway - 0.2, T.together - 0.2, 0.5, 0.5);
    show(TK, pC);
    if (pC > 0) {
      pop(cA.g, t, T.oneRight - 0.2, 520, 470);
      cA.its.forEach((it, i) => pop(it.g, t, T.facts + i * 0.7, -220 + i * 220, 80));
      set(cA.res, { text: t > T.consistent ? 'more consistent from try to try' : '' });
      pop(cB.g, t, T.brain - 0.2, 1400, 470);
      cB.its.forEach((it, i) => pop(it.g, t, T.brain + 0.4 + i * 0.4, -220 + i * 220, 80));
      set(cB.res, { text: t > T.variety ? 'more variety' : '' });
      const kw = pop(warn, t, T.notCorrect, 520, 820, 0.9);
      set(warn, { opacity: clamp(kw * 2) * (1 - 0.0 * 0) });
      pop(thumb.g, t, T.rules, 1400, 820);
    }

    // ---------------- D ----------------
    const pD = vis(t, T.together - 0.2, T.like - 0.2, 0.5, 0.5);
    show(D, pD);
    if (pD > 0) {
      const at = [T.r1, T.r2, T.r3, T.r4, T.r5];
      draw(orbit, p(t, T.together, 1.2));
      ring.forEach((r, i) => {
        pop(r.g, t, at[i] - 0.2, RX(i), RY(i));
        const cur = t > T.r6 ? Math.floor(((t - T.r6) * 1.6) % 5) : at.findIndex((x, j) => t >= x && (j === 4 || t < at[j + 1]));
        set(r.bg, { 'stroke-width': cur === i ? 6 : 3, fill: cur === i ? mix('#0b1520', r.c, 0.25) : '#0b1520' });
      });
      // the token runs round the orbit
      const ph = t < T.r6 ? (() => { let k = 0; at.forEach((x, j) => { if (t >= x) k = j; }); return k / 5; })() : ((t - T.r6) * 1.6 / 5) % 1;
      set(tokDot, { cx: 960 + 470 * Math.sin(ph * Math.PI * 2), cy: 520 - 300 * Math.cos(ph * Math.PI * 2) }); show(tokDot, p(t, T.r1, 0.4));
      const words = 'The cat sat on the mat and fell asleep'.split(' ');
      const nW = t < T.r6 ? 5 : Math.min(words.length, 5 + Math.floor((t - T.r6) * 1.6 / 5 * 1.0 + 1));
      set(grow, { text: words.slice(0, nW).join(' ') }); show(grow, p(t, T.r1, 0.5) * (1 - p(t, T.learned - 0.3, 0.4)));
      lockL.update(t, T.learned + 0.2, 960, 470);
      set(learnedTx, { text: t > T.changes ? 'changes: the text it reads · how each token is chosen' : t > T.learned ? 'what it learned never changes' : '' });
      set(learnedTx, { fill: t > T.changes ? C.teal : C.amber });
    }

    // ---------------- E: like & subscribe ----------------
    const pL = vis(t, T.like - 0.2, T.one, 0.5, 0.4);
    show(LIKE, pL);
    if (pL > 0) {
      const cL = T.likeW + 0.04, cS = T.subW + 0.08, cB2 = cS + 0.6;
      const LX = 640, SX = 1060, BX = 1380, Y = 540;
      set(ctaGlow, { opacity: 0.05 + 0.05 * Math.sin(t * 3) });
      const inL = p(t, T.like, 0.6, easeBack), inS = p(t, T.like + 0.25, 0.6, easeBack), inB = p(t, cS + 0.15, 0.5, easeBack);
      const press = c => 1 - 0.1 * vis(t, c - 0.06, c + 0.05, 0.06, 0.12) + 0.12 * vis(t, c + 0.05, c + 0.5, 0.1, 0.35);
      move(likeBtn, LX, Y + (1 - inL) * 120 + Math.sin(t * 2) * 4, lerp(0.6, 1, inL) * press(cL)); show(likeBtn, clamp(inL * 2));
      move(subBtn, SX, Y + (1 - inS) * 120 + Math.sin(t * 2 + 1) * 4, lerp(0.6, 1, inS) * press(cS)); show(subBtn, clamp(inS * 2));
      move(bell, BX, Y + Math.sin(t * 2 + 2) * 4, lerp(0.2, 1, inB) * press(cB2)); show(bell, clamp(inB * 2));
      const lk = p(t, cL, 0.25);
      set(likeBg, { fill: mix('#0c1925', '#1d4ed8', lk), stroke: mix(C.ink, '#93c5fd', lk) });
      move(likeIcG, -90, 0, 1 + 0.35 * vis(t, cL, cL + 0.5, 0.1, 0.3), -20 * Math.sin(clamp((t - cL) / 0.6) * Math.PI));
      const sk = p(t, cS, 0.25);
      set(subBg, { fill: mix('#c81e1e', '#3f3f46', sk) }); show(subTx, 1 - sk); show(subTx2, sk);
      const bk = t - cB2;
      move(bellIc, 0, 0, 1, bk > 0 ? 28 * Math.sin(bk * 22) * Math.exp(-bk * 3) : 0);
      set(bellBg, { stroke: bk > 0 ? C.amber : C.ink });
      bellWaves.forEach(w => show(w, bk > 0 ? clamp(1.2 - bk) * (0.5 + 0.5 * Math.sin(bk * 20)) : 0));
      [[cL, LX], [cS, SX], [cB2, BX]].forEach(([c, x], i) => {
        const k = clamp((t - c) / 0.6);
        set(ripples[i], { cx: x + 30, cy: Y + 30, r: 10 + 110 * easeOut(k), opacity: t > c ? 0.8 * (1 - k) : 0 });
      });
      const pk = clamp((t - cL) / 1.1);
      set(plusOne, { x: LX - 60, y: Y - 90 - 80 * easeOut(pk) }); show(plusOne, t > cL ? Math.sin(pk * Math.PI) : 0);
      burst.forEach(b0 => {
        const c = b0.grp ? cS : cL, x0 = b0.grp ? SX : LX;
        const k = clamp((t - c) / 1.2);
        const x = x0 + Math.cos(b0.a) * b0.v * easeOut(k), y = Y - 20 + Math.sin(b0.a) * b0.v * 0.6 * easeOut(k) + 260 * k * k;
        set(b0.e, { transform: `translate(${x} ${y}) rotate(${b0.spin * k})` });
        show(b0.e, t > c ? 1 - k : 0);
      });
      let cx = 1500, cy = 900;
      const legs = [[T.like + 0.6, cL - 0.03, 1500, 900, LX + 20, Y + 20], [cL + 0.12, cS - 0.03, LX + 20, Y + 20, SX + 20, Y + 20], [cS + 0.15, cB2 - 0.03, SX + 20, Y + 20, BX + 20, Y + 20], [cB2 + 0.3, cB2 + 1.2, BX + 20, Y + 20, 1700, 980]];
      for (const [t0, t1, x0, y0, x1, y1] of legs) {
        if (t >= t0) { const k = easeIO(clamp((t - t0) / Math.max(0.05, t1 - t0))); cx = lerp(x0, x1, k); cy = lerp(y0, y1, k) - Math.sin(k * Math.PI) * 40; }
      }
      const down = Math.max(...[cL, cS, cB2].map(c => vis(t, c - 0.05, c + 0.06, 0.04, 0.08)));
      move(cursor, cx, cy, 1 - 0.15 * down);
      show(cursor, vis(t, T.like + 0.4, cB2 + 1.1, 0.3, 0.3));
    }

    // ---------------- F: context-window teaser ----------------
    const pF = p(t, T.one - 0.1, 0.6);
    show(F, pF);
    if (pF > 0) {
      set(qTx, { text: t > T.fresh ? '…and why does a new chat start from scratch?' : t > T.ten - 1.5 ? 'How can it use what you said ten messages ago?' : 'One more question…' });
      const scroll = p(t, T.one + 0.5, Math.max(1, T.ten - T.one), easeIO);
      msgs.forEach((m, i) => {
        const y = 230 + i * 58 - scroll * 120;
        const k = p(t, T.one + 0.2 + i * 0.12, 0.3);
        move(m.g, 960, y); show(m.g, k * (y < 190 ? 0 : 1));
      });
      pop(tenAgo.g, t, T.ten, 520, 230 + 1 * 58 - scroll * 120);
      const wk = p(t, T.ctx - 0.2, 0.8, easeIO);
      const y0 = 230 + 3 * 58 - 120 - 34, y1 = 230 + 11 * 58 - 120 + 34;
      set(win, { y: lerp(y1, y0, wk), height: (y1 - y0) * wk }); show(win, wk > 0.01 ? 1 : 0);
      set(winLab, { x: 960, y: y1 + 44 }); show(winLab, p(t, T.ctx + 0.4, 0.4));
      set(winSub, { x: 960, y: y1 + 86 }); show(winSub, p(t, T.right - 0.4, 0.4));
      set(win, { x: 960 - 540 });
      pop(newChat.g, t, T.fresh + 0.6, 960, 1010); show(newChat.g, vis(t, T.fresh + 0.6, T.next - 0.3, 0.4, 0.4));
      show(nextTx, p(t, T.next, 0.6));
      move(nextTx, 0, 0, 1);
    }
  };
}
