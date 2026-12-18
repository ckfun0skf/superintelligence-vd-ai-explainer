// Section 10 — More than the dial: T = 0, near-ties, what really changes answers, seeds,
// takeaways, the recap (each step's picture again), like & subscribe, and the context-window teaser.
import { el, set, show, move, g, txt, rect, draw, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { modelBox, pill, icon, lockBadge, TILE, tile } from './kit.js';
import { TOP, TAIL, probs, topP } from './model.js';
import { tempGauge, wheel, spinAngle, COLORS, fmtPct } from './kit4.js';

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
  txt(sw, 0, 80, 'greedy', { size: 28, weight: 800, fill: C.cyan });
  const answers = ['A cosy, quiet café for cat lovers.', 'A cosy, peaceful café for cat lovers.'].map((s, i) => {
    const gg = g(A);
    rect(gg, -360, -56, 720, 112, { r: 22, fill: '#0f2530', stroke: i ? C.violet : C.teal, sw: 3 });
    txt(gg, -330, -22, `try ${i + 1}`, { size: 22, weight: 700, fill: C.dim, anchor: 'start', mono: true });
    const parts = s.split(i ? 'peaceful' : 'quiet');
    const t1 = txt(gg, -330, 18, '', { size: 32, weight: 700, anchor: 'start' });
    [parts[0], i ? 'peaceful' : 'quiet', parts[1]].forEach((x, k) => el('tspan', { text: x, fill: k === 1 ? C.amber : C.ink, 'font-weight': k === 1 ? 800 : 700 }, t1));
    return gg;
  });
  // "almost the same": an amber ≈ between the two tries, and the one word that differs lights up
  const almost = { g: g(A) };
  const approx = txt(almost.g, 0, 0, '≈', { size: 84, weight: 800, fill: C.amber });
  const diffHi = [0, 1].map(i => rect(A, 0, 0, 0, 0, { r: 10, fill: C.amber, stroke: 'none', attrs: { opacity: 0 } }));
  const TIE = g(A);
  const tieBars = [['quiet', 0.401, C.teal], ['peaceful', 0.400, C.violet]].map(([l, v, c], i) => {
    const gg = g(TIE);
    txt(gg, -20, 0, l, { size: 30, weight: 800, anchor: 'end', fill: c });
    const b = rect(gg, 0, -26, 0, 52, { r: 10, fill: c, stroke: 'none' });
    const tx = txt(gg, 0, 2, '', { size: 26, weight: 800, mono: true, anchor: 'start', fill: C.ink });
    move(gg, 0, i * 80);
    return { b, tx, v };
  });
  // T → 0: the chances sharpen until the top token takes everything
  const GR = g(A);
  const grBars = [0, 1, 2, 3].map(i => {
    const gg = g(GR); move(gg, 0, i * 74);
    txt(gg, -20, 2, TOP[i].label, { size: 28, weight: 800, anchor: 'end', fill: TOP[i].color });
    rect(gg, 0, -24, 420, 48, { r: 10, fill: '#13202b', stroke: 'none' });
    const b = rect(gg, 0, -24, 0, 48, { r: 10, fill: TOP[i].color, stroke: 'none' });
    const tx = txt(gg, 0, 2, '', { size: 24, weight: 800, mono: true, anchor: 'start', fill: C.ink });
    return { b, tx };
  });
  const grLab = txt(GR, 210, -70, 'chance of each next word', { size: 24, weight: 700, fill: C.dim });
  // greedy: every pick is "mat" — tiles drop out of the top bar one after another
  const grPick = { g: g(GR) };
  const grTiles = [0, 1, 2, 3, 4].map(i => tile(grPick.g, 'mat', { size: 24, color: TOP[0].color }));
  const server = g(A);
  [0, 1, 2].forEach(i => { rect(server, -70, -80 + i * 54, 140, 44, { r: 8, fill: '#0b1520', stroke: '#5b7a90', sw: 2 }); el('circle', { cx: 46, cy: -58 + i * 54, r: 6, fill: C.green }, server); });
  // the last digits of a sum flicker between runs
  const wobble = txt(server, 0, 116, '', { size: 28, weight: 800, mono: true, fill: C.dim });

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
  // two runs with the same seed: the picks land the same, pair by pair
  const samePicks = { g: g(SEED) };
  const RUNW = ['mat', 'and', 'fell', 'asleep'];
  const runs = [0, 1].map(r => RUNW.map((w, i) => tile(samePicks.g, w, { size: 24, color: [C.teal, C.cyan, C.violet, C.amber][i] })));
  const runLab = [0, 1].map(r => txt(samePicks.g, -40, r * 110, `run ${r + 1}`, { size: 22, weight: 700, fill: C.dim, mono: true, anchor: 'end' }));
  const eqs = RUNW.map(() => txt(samePicks.g, 0, 0, '=', { size: 34, weight: 800, fill: C.green }));

  // ================= C: takeaways =================
  const TK = g(root);
  const tcard = (title, items, Tv, col) => {
    const gg = g(TK);
    const frame = rect(gg, -380, -300, 760, 640, { r: 30, fill: '#0b1520', stroke: col, sw: 3 });
    txt(gg, 0, -240, title, { size: 34, weight: 800, fill: col });
    const gz2 = tempGauge(gg, 80); move(gz2.g, 0, -100, 1); gz2.set(Tv, Tv < 1 ? 'lower' : 'higher'); show(gz2.name, 0);
    const its = items.map((s, i) => pill(gg, s, { size: 24, color: col }));
    const tries = [0, 1, 2].map(i => {
      const r = g(gg); move(r, 0, 110 + i * 50);
      const bg = rect(r, -300, -21, 600, 42, { r: 12, fill: '#0f1d28', stroke: 'none' });
      txt(r, -280, 2, `try ${i + 1}`, { size: 22, weight: 700, fill: C.dim, anchor: 'start', mono: true });
      const v = txt(r, -180, 2, '', { size: 24, weight: 800, fill: C.ink, anchor: 'start' });
      const mk = txt(r, 280, 2, '', { size: 26, weight: 800, anchor: 'end' });
      return { g: r, bg, v, mk };
    });
    const res = g(gg); show(res, 0);
    return { g: gg, its, res, gz: gz2, Tv, tries, frame };
  };
  const cA = tcard('ONE RIGHT ANSWER', ['facts', 'code', 'data'], 0.3, C.cyan);
  const cB = tcard('BRAINSTORMS · STORIES', ['ideas', 'names', 'stories'], 1.3, C.orange);
  // checking: a magnifier sweeps the low-temperature tries and catches the repeated mistake
  const warn = g(TK);
  const magRing = el('circle', { r: 30, fill: 'rgba(248,113,113,0.12)', stroke: C.ink, 'stroke-width': 6 }, warn);
  el('line', { x1: 22, y1: 22, x2: 46, y2: 46, stroke: C.ink, 'stroke-width': 8, 'stroke-linecap': 'round' }, warn);
  // every app runs its own settings: three little apps, three different dials
  const thumb = { g: g(TK) };
  const apps = [0, 1, 2].map(i => {
    const gg = g(thumb.g); move(gg, (i - 1) * 210, 0);
    rect(gg, -90, -62, 180, 124, { r: 16, fill: '#0b1520', stroke: '#5b7a90', sw: 2 });
    [0, 1, 2].forEach(k => el('circle', { cx: -70 + k * 14, cy: -46, r: 4, fill: '#5b7a90' }, gg));
    const gd = tempGauge(gg, 34); show(gd.name, 0); show(gd.read, 0); move(gd.g, 0, 10, 1);
    return { g: gg, gd };
  });
  const tkTitle = txt(TK, 960, 96, 'WHAT TO TAKE AWAY', { size: 34, weight: 800, fill: C.ink, ls: '0.14em' });
  const tkLine = el('line', { x1: 960, y1: 122, x2: 960, y2: 122, stroke: C.teal, 'stroke-width': 4, 'stroke-linecap': 'round' }, TK);
  const B_NAMES = ['Whiskers & Oolong', 'Nine Lives Tea House', 'The Sleepy Tabby'];

  // ================= D: recap — the whole pipeline, each step with its own picture again =================
  const D = g(root);
  const CX = i => 216 + i * 372, CY = 560;
  const STEP = [['SCORES', C.teal], ['TEMPERATURE', C.orange], ['SOFTMAX', C.amber], ['TRIM THE TAIL', C.violet], ['SPIN', C.green]];
  // one example per round: round 0 is the film's own "The cat sat on the …"; later rounds are the next tokens
  const ROUND_S = [TOP.map(x => x.s), [4.8, 3.2, 3.0, 2.4], [4.1, 3.9, 3.3, 2.0], [5.2, 3.6, 2.7, 2.6]];
  const probsFor = s => { const w = s.map(x => Math.exp(x)); const tl = TAIL.reduce((acc, [c, v]) => acc + c * Math.exp(v), 0); const z = w.reduce((x, y) => x + y, 0) + tl; return [...w.map(x => x / z), tl / z]; };
  const ROUND_P = ROUND_S.map(probsFor);
  const ROUND_K = ROUND_P.map(pr => topP(pr, 0.9));
  const ROUND_PICK = [0, 0, 1, 0];
  const WORDS = ['mat', 'and', 'fell', 'asleep'];
  const lerpA = (A1, A2, k) => A1.map((v, i) => lerp(v, A2[i], k));
  const atRound = (R, k) => { const i = Math.min(R.length - 1, Math.floor(k)); return lerpA(R[i], R[Math.min(R.length - 1, i + 1)], k - i); };

  const loop = el('path', { d: `M ${CX(4)} 764 C ${CX(4)} 890 ${CX(0)} 890 ${CX(0)} 770`, fill: 'none', stroke: '#4b6b82', 'stroke-width': 4, 'stroke-dasharray': '12 10' }, D);
  const loopHead = el('path', { d: `M ${CX(0) - 14} 784 L ${CX(0)} 766 L ${CX(0) + 14} 784`, fill: 'none', stroke: '#4b6b82', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, D);
  const chev = [0, 1, 2, 3].map(i => el('path', { d: `M ${CX(i) + 178} ${CY - 16} L ${CX(i) + 194} ${CY} L ${CX(i) + 178} ${CY + 16}`, fill: 'none', stroke: '#8fa6b4', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, D));
  const cards = STEP.map(([title, col], i) => {
    const gg = g(D);
    const glow = rect(gg, -178, -213, 356, 426, { r: 32, fill: col, stroke: 'none', attrs: { opacity: 0, filter: 'url(#glowBig)' } });
    const bg = rect(gg, -165, -200, 330, 400, { r: 26, fill: '#0b1520', stroke: col, sw: 3 });
    el('circle', { cx: -130, cy: -162, r: 20, fill: col }, gg);
    txt(gg, -130, -161, String(i + 1), { size: 24, weight: 800, fill: '#04121a' });
    txt(gg, -100, -161, title, { size: 25, weight: 800, fill: col, anchor: 'start', ls: '0.05em' });
    return { g: gg, bg, glow, col };
  });
  // card 1: the model scores every token
  const rMb = modelBox(cards[0].g, 150, 96, {}); move(rMb.g, 0, -80);
  const BX = [-105, -35, 35, 105], BASE = 150;
  const scoreBars = parent => BX.map((x, i) => ({
    r: rect(parent, x - 23, BASE, 46, 0, { r: 6, fill: TOP[i].color, stroke: 'none' }),
    n: txt(parent, x, BASE, '', { size: 22, weight: 800, mono: true, fill: TOP[i].color }),
    l: txt(parent, x, BASE + 26, TOP[i].label, { size: 20, weight: 700, fill: C.dim }),
  }));
  const sb1 = scoreBars(cards[0].g);
  // card 2: temperature reshapes the scores
  const rGz = tempGauge(cards[1].g, 60); move(rGz.g, -30, -72, 1); show(rGz.name, 0); show(rGz.read, 0);
  const rGzTx = txt(cards[1].g, 48, -72, '', { size: 26, weight: 800, mono: true, anchor: 'start' });
  const sb2 = scoreBars(cards[1].g);
  // card 3: softmax → chances
  const LAB5 = ['mat', 'sofa', 'floor', 'rug', 'other'];
  const pr3 = LAB5.map((l, i) => {
    const y = -108 + i * 58;
    return {
      l: txt(cards[2].g, -76, y + 1, l, { size: 22, weight: 800, anchor: 'end', fill: COLORS[i] }),
      r: rect(cards[2].g, -64, y - 17, 0, 34, { r: 6, fill: COLORS[i], stroke: 'none' }),
      n: txt(cards[2].g, -56, y + 2, '', { size: 20, weight: 800, mono: true, anchor: 'start' }),
    };
  });
  const sum3 = txt(cards[2].g, 0, 176, 'together: 100%', { size: 20, weight: 700, fill: C.dim });
  // card 4: trimming cuts the unlikely tail
  const B4X = [-128, -78, -28, 22], B4B = 118;
  const hOf4 = v => 190 * Math.sqrt(Math.max(0, v));
  const b4 = B4X.map((x, i) => ({
    r: rect(cards[3].g, x - 20, B4B, 40, 0, { r: 6, fill: COLORS[i], stroke: 'none' }),
    n: txt(cards[3].g, x, B4B, '', { size: 18, weight: 800, mono: true, fill: COLORS[i] }),
    l: txt(cards[3].g, x, B4B + 22, TOP[i].label, { size: 17, weight: 700, fill: C.dim }),
  }));
  const tail4 = Array.from({ length: 9 }, (_, k) => rect(cards[3].g, 54 + k * 11, B4B, 8, 0, { r: 2, fill: '#64748b', stroke: 'none' }));
  const cut4 = el('line', { x1: -3, y1: -112, x2: -3, y2: -112, stroke: C.amber, 'stroke-width': 4, 'stroke-dasharray': '8 6' }, cards[3].g);
  const snip4 = txt(cards[3].g, 0, 0, '✂', { size: 34, fill: C.amber });
  const cutLab = txt(cards[3].g, 0, -126, 'keep the top 90%', { size: 20, weight: 800, fill: C.amber });
  // card 5: a spin of the wheel picks one
  const rWh = wheel(cards[4].g, 100, { labelSize: 18 }); move(rWh.g, 0, 22, 1);
  const rWhLabs = [...rWh.rot.querySelectorAll('text')];
  const res5 = txt(cards[4].g, 0, 168, '', { size: 30, weight: 800, fill: C.green });
  // the growing text at the top
  const BASEW = ['The', 'cat', 'sat', 'on', 'the'];
  const rowCol = i => TILE[i % 8];
  const rowPills = [...BASEW, ...WORDS].map((w, i) => pill(D, w, { size: 30, color: rowCol(i), ink: C.ink, weight: 700 }));
  const slot = g(D);
  rect(slot, -32, -26, 64, 52, { r: 26, fill: 'none', stroke: C.teal, sw: 3, attrs: { 'stroke-dasharray': '7 6' } });
  txt(slot, 0, 2, '?', { size: 30, weight: 800, fill: C.teal });
  const ROWY = 210, GAP = 12;
  const rowX0 = n => { let w = 0; for (let i = 0; i < 5 + n; i++) w += rowPills[i].w + GAP; return 960 - (w + 64) / 2; };
  const readBox = rect(D, 0, ROWY - 40, 0, 80, { r: 40, fill: 'none', stroke: C.teal, sw: 4 });
  const readLab = txt(D, 960, 140, 'the text it reads', { size: 28, weight: 800, fill: C.teal });
  // the loop keeps turning: a circling arrow on the return path
  const repeatPill = { g: g(D) };
  el('circle', { r: 34, fill: '#0b1520', stroke: '#8fa6b4', 'stroke-width': 3 }, repeatPill.g);
  const repIc = g(repeatPill.g);
  el('path', { d: 'M 0 -20 A 20 20 0 1 1 -20 0', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 5, 'stroke-linecap': 'round' }, repIc);
  el('path', { d: 'M -28 -8 L -20 2 L -11 -8', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, repIc);
  const rLock = lockBadge(D, { r: 30 });
  const learned1 = g(D), learned2 = g(D);
  const howBr = el('path', { d: `M ${CX(1) - 160} 884 L ${CX(1) - 160} 904 L ${CX(4) + 160} 904 L ${CX(4) + 160} 884`, fill: 'none', stroke: C.teal, 'stroke-width': 4, 'stroke-linejoin': 'round' }, D);
  const howTx = el('circle', { r: 9, fill: '#e0fffb', filter: 'url(#glow)' }, D);
  {
    const C0 = T.r6 + 1.0, L = (T.learned - 0.3 - C0) / 3;
    cue.mark('snip', T.r4 + 0.9); cue.mark('land', T.r5 + 2.1);
    [1, 2, 3].forEach(c => cue.mark('soft', C0 + (c - 1) * L + 0.82 * L));
  }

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
  const MSG = 22;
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
  // "given to read right now": a reading line sweeps down the window
  const winSub = rect(F, 0, 0, 1040, 6, { r: 3, fill: C.teal, stroke: 'none', attrs: { filter: 'url(#glow)', opacity: 0 } });
  // a new chat: a fresh, empty window with only a blinking cursor
  const newChat = { g: g(F) };
  rect(newChat.g, -150, -190, 300, 380, { r: 22, fill: '#0b1520', stroke: C.cyan, sw: 3 });
  const ncBtn = g(newChat.g); move(ncBtn, 0, -140);
  const ncBtnR = rect(ncBtn, -60, -24, 120, 48, { r: 24, fill: mix('#0b1520', C.cyan, 0.2), stroke: C.cyan, sw: 3 });
  txt(ncBtn, 0, 3, '+', { size: 36, weight: 800, fill: C.cyan });
  const ncOld = [0, 1, 2, 3].map(i => rect(newChat.g, i % 2 ? -10 : -120, -80 + i * 52, 130, 34, { r: 14, fill: i % 2 ? '#12303a' : '#1e3a5f', stroke: 'none' }));
  const ncCur = rect(newChat.g, -120, 130, 4, 34, { r: 2, fill: C.cyan, stroke: 'none' });
  const qTx = txt(F, 960, 130, '', { size: 34, weight: 700, fill: C.ink });

  const pop = (n, t, at, x, y, s = 1) => { const k = p(t, at, 0.45, easeBack); move(n, x, y, Math.max(0.01, k * s)); show(n, clamp(k * 2)); return k; };

  return function update(t) {
    // ---------------- A ----------------
    const pA = vis(t, 0, T.biggest - 0.2, 0.5, 0.5);
    show(A, pA);
    if (pA > 0) {
      const shrink = p(t, T.will - 0.3, 0.8);
      move(gz.g, lerp(640, 260, shrink), lerp(470, 300, shrink), Math.max(0.01, lerp(1, 0.65, shrink) * p(t, 0, 0.6, easeBack)));
      gz.set(lerp(1, 0, p(t, T.zero + 1.0, 2.0, easeIO)));
      const d0 = vis(t, T.divide, T.switch + 0.4, 0.3, 0.4);
      show(div0, d0); move(div0, 1410, 220 + 6 * Math.sin(t * 9) * d0, 1 + 0.06 * Math.sin(t * 7));
      const ks = pop(sw, t, T.switch - 0.2, lerp(640, 260, shrink), lerp(800, 560, shrink), lerp(1, 0.7, shrink));
      // the bars sharpen with the dial: at T = 0 the top word gets everything
      const pG = vis(t, T.zero + 0.4, T.will - 0.2, 0.5, 0.4);
      show(GR, pG);
      if (pG > 0) {
        move(GR, 1200, 430);
        const Tv = lerp(1, 0.02, p(t, T.zero + 1.0, 2.0, easeIO)), grd = p(t, T.greedy - 0.6, 0.6, easeIO);
        const pr = probs(Math.max(0.02, Tv));
        grBars.forEach((gb, i) => {
          const v = lerp(pr[i], i === 0 ? 1 : 0, grd) * p(t, T.zero + 0.4 + i * 0.1, 0.5, easeOut);
          set(gb.b, { width: 420 * v }); set(gb.tx, { x: 420 * v + 12, text: fmtPct(v) });
        });
        show(grPick.g, 1); move(grPick.g, 0, 0, 1);
        grTiles.forEach((gt, i) => {
          const t0 = T.greedy - 0.2 + i * 0.35, k = p(t, t0, 0.45, easeOut);
          // each pick drops out of the "mat" bar and lands in a row below
          move(gt.g, lerp(300, 30 + i * 96, k), lerp(0, 330, k) - Math.sin(k * Math.PI) * 50, Math.max(0.01, k));
          show(gt.g, k > 0.01 ? 1 : 0);
          set(gt.glow, { opacity: 0.5 * vis(t, t0 + 0.4, t0 + 0.9, 0.05, 0.4) });
        });
        if (t > T.greedy) set(grBars[0].b, { opacity: 0.8 + 0.2 * Math.cos((t - T.greedy + 0.2) * Math.PI * 2 / 0.35) });
      }
      set(swKnob, { cx: lerp(-100, 100, p(t, T.switch + 0.6, 0.3, easeOut)), fill: mix('#5b7a90', C.cyan, p(t, T.switch + 0.6, 0.3)) });
      answers.forEach((an, i) => pop(an, t, T.will + 0.4 + i * 0.6, 1100, 260 + i * 140));
      pop(almost.g, t, T.usually, 700, 352);
      set(approx, { transform: `rotate(${6 * Math.sin(t * 3)})` });
      // light up the one word that differs between the two tries
      answers.forEach((an, i) => {
        const ts = an.querySelector('text:nth-of-type(2) tspan:nth-of-type(2)');
        const hk = vis(t, T.usually + 0.3, T.tied, 0.3, 0.4);
        if (ts && hk > 0) {
          let b; try { b = ts.getBBox(); } catch (e) { b = null; }
          if (b && b.width) set(diffHi[i], { x: 1100 - 6 + b.x, y: 260 + i * 140 - 6 + b.y, width: b.width + 12, height: b.height + 12, opacity: 0.22 * hk * (0.7 + 0.3 * Math.sin(t * 6)) });
        } else set(diffHi[i], { opacity: 0 });
      });
      show(TIE, p(t, T.tied - 0.2, 0.5)); move(TIE, 920, 680);
      tieBars.forEach((tb, i) => {
        const wob = vis(t, T.servers + 0.6, T.end, 0.4, 0.4) * 0.0025 * Math.sin(t * 5 + i * Math.PI);
        const v = tb.v + wob;
        set(tb.b, { width: 900 * v * p(t, T.tied, 0.8) });
        set(tb.tx, { x: 900 * v + 14, text: `${(v * 100).toFixed(2)}%` });
      });
      pop(server, t, T.servers, 440, 760);
      show(wobble, p(t, T.servers + 1, 0.4));
      const fl = Math.floor(t * 7);
      set(wobble, { text: `0.4${hash(fl * 1.7) > 0.5 ? '0' : '1'}${Math.floor(hash(fl * 3.1) * 10)}${Math.floor(hash(fl * 5.3) * 10)}`, fill: mix(C.dim, C.amber, 0.5 + 0.5 * Math.sin(t * 9)) });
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
      pop(samePicks.g, t, T.again - 0.5, 1260, 640);
      runs.forEach((row, r) => row.forEach((tl, i) => {
        const k = p(t, T.again - 0.3 + r * 0.9 + i * 0.18, 0.4, easeBack);
        move(tl.g, i * 120 + 40, r * 110, Math.max(0.01, k)); show(tl.g, clamp(k * 2));
        set(tl.glow, { opacity: 0.45 * vis(t, T.again + 0.75 + i * 0.18, T.again + 1.5 + i * 0.18, 0.08, 0.4) });
      }));
      runLab.forEach((l, r) => show(l, p(t, T.again - 0.4 + r * 0.9, 0.3)));
      eqs.forEach((e, i) => { move(e, i * 120 + 40, 55, 1); show(e, p(t, T.again + 0.75 + i * 0.18, 0.3)); });
    }

    // ---------------- C ----------------
    const pC = vis(t, T.takeaway - 0.2, T.together - 0.2, 0.5, 0.5);
    show(TK, pC);
    if (pC > 0) {
      const tt = p(t, T.takeaway - 0.1, 0.6, easeOut);
      show(tkTitle, tt); set(tkTitle, { y: 96 + 20 * (1 - tt) });
      const tl = p(t, T.takeaway + 0.3, 0.8, easeIO); set(tkLine, { x1: 960 - 170 * tl, x2: 960 + 170 * tl });
      pop(cA.g, t, T.oneRight - 0.2, 520, 480);
      cA.its.forEach((it, i) => pop(it.g, t, T.facts + i * 0.7, -220 + i * 220, 20));
      // consistent: the three answers pulse together, in lock-step
      const lock = vis(t, T.consistent + 0.4, T.notCorrect, 0.3, 0.3);
      pop(cB.g, t, T.brain - 0.2, 1400, 480);
      cB.its.forEach((it, i) => pop(it.g, t, T.brain + 0.4 + i * 0.4, -220 + i * 220, 20));

      // dials breathe a little around their setting
      [cA, cB].forEach((c, j) => c.gz.set(c.Tv + 0.04 * Math.sin(t * 1.3 + j * 2), c.Tv < 1 ? 'lower' : 'higher'));
      // low temperature: three tries, the same answer — and, later, the same mistake
      const wrong = i => p(t, T.mistake + 0.2 + i * 0.35, 0.35);
      cA.tries.forEach((r, i) => {
        const k = p(t, T.consistent - 1.2 + i * 0.5, 0.4, easeOut);
        set(r.g, { transform: `translate(${(1 - k) * 40} ${110 + i * 50})`, opacity: k });
        const w = wrong(i);
        set(r.v, { text: 'total = 42', fill: mix(mix(C.ink, C.cyan, lock * (0.5 + 0.5 * Math.sin(t * 6))), '#fca5a5', w) });
        set(r.mk, { text: w > 0.5 ? '✗' : '✓', fill: w > 0.5 ? C.red : C.green });
        set(r.bg, { fill: mix('#0f1d28', '#2a1214', w), stroke: w > 0.01 ? C.red : 'none', 'stroke-width': 2 * w });
      });
      set(cA.frame, { stroke: mix(C.cyan, C.red, 0.6 * vis(t, T.mistake + 0.2, T.brain - 0.4, 0.4, 0.6)) });
      // high temperature: three tries, three different names
      cB.tries.forEach((r, i) => {
        const k = p(t, T.brain + 1.6 + i * 0.5, 0.4, easeOut);
        set(r.g, { transform: `translate(${(1 - k) * 40} ${110 + i * 50})`, opacity: k });
        set(r.v, { text: B_NAMES[i], fill: [C.amber, C.orange, C.violet][i] });
        set(r.mk, { text: '✦', fill: [C.amber, C.orange, C.violet][i] });
        // variety: each name twinkles on its own beat
        const tw = vis(t, T.variety - 0.2, T.rules, 0.3, 0.4);
        move(r.mk, 0, 3 * Math.sin(t * 3 + i * 2), 1 + 0.25 * tw * Math.max(0, Math.sin(t * 4 + i * 2.1)));
      });
      // the magnifier checks each try in turn: down the three rows of card A
      const mk = p(t, T.checking - 0.3, 2.2, easeIO), row = Math.min(2, mk * 3);
      const ri = Math.floor(row), rf = row - ri;
      move(warn, lerp(330, 690, rf), 590 + Math.min(2, row) * 50, 1.1);
      show(warn, vis(t, T.checking - 0.4, T.brain - 0.3, 0.3, 0.4));
      set(magRing, { stroke: mix(C.ink, C.red, 0.5 + 0.5 * Math.sin(rf * Math.PI)) });
      // three little apps, three different dial settings
      pop(thumb.g, t, T.rules, 1400, 905);
      apps.forEach((a, i) => { a.gd.set([0.5, 1.0, 1.4][i] + 0.12 * Math.sin(t * 1.4 + i * 2)); set(a.g, { opacity: p(t, T.rules + i * 0.25, 0.4) }); });
    }

    // ---------------- D ----------------
    const pD = vis(t, T.together - 0.2, T.like - 0.2, 0.5, 0.5);
    show(D, pD);
    if (pD > 0) {
      const at = [T.r1, T.r2, T.r3, T.r4, T.r5];
      // rounds 1-3: the loop runs again, one card after another, and each round adds a word
      const C0 = T.r6 + 1.0, L = (T.learned - 0.3 - C0) / 3;
      const S = c => C0 + (c - 1) * L, stepAt = (c, k) => S(c) + k * 0.15 * L;
      const roundK = k => [1, 2, 3].reduce((acc, c) => acc + p(t, stepAt(c, k), 0.3, easeIO), 0);
      // landing and flying times of each word
      const land = [T.r5 + 2.1, ...[1, 2, 3].map(c => stepAt(c, 4) + 0.22 * L)];
      const fly = [[T.r6 + 0.1, 0.7], ...[1, 2, 3].map(c => [S(c) + 0.84 * L, 0.14 * L])];
      // which card is in focus
      const win = [];
      at.forEach((x, i) => win.push([i, x - 0.2, i < 4 ? at[i + 1] - 0.2 : T.r6 + 0.1]));
      [1, 2, 3].forEach(c => [0, 1, 2, 3, 4].forEach(k => win.push([k, stepAt(c, k), k < 4 ? stepAt(c, k + 1) : S(c) + 0.84 * L])));
      const focus = [0, 1, 2, 3, 4].map(i => Math.max(0, ...win.filter(w => w[0] === i).map(([, a0, b0]) => vis(t, a0, b0, 0.12, 0.15))));
      const fLearn = vis(t, T.learned, T.changes, 0.3, 0.3), fHow = p(t, T.changes, 0.4);
      focus[0] = Math.max(focus[0], fLearn);
      for (let i = 1; i < 5; i++) focus[i] = Math.max(focus[i], fHow);
      const anyF = Math.max(...focus);
      cards.forEach((cd, i) => {
        // the whole pipeline is laid out (dim) as soon as the recap starts; each card lights up on its line
        const k = pop(cd.g, t, T.together + 0.3 + i * 0.15, CX(i), CY);
        if (k > 0.99) move(cd.g, CX(i), CY, 1 + 0.04 * focus[i]);
        const lit = p(t, at[i] - 0.3, 0.5);
        set(cd.g, { opacity: clamp(k * 2) * lerp(0.32, 1, lit) * lerp(1, 0.45, anyF * (1 - focus[i])) });
        set(cd.bg, { 'stroke-width': 3 + 3 * focus[i], fill: mix('#0b1520', cd.col, 0.1 * focus[i]) });
        set(cd.glow, { opacity: 0.16 * focus[i] });
      });
      chev.forEach((c, i) => show(c, p(t, T.together + 0.5 + i * 0.15, 0.4) * lerp(0.35, 1, p(t, at[i + 1] - 0.3, 0.4)) * lerp(1, 0.5, anyF)));

      // card 1 — scores
      const k1 = roundK(0), s1 = atRound(ROUND_S, k1);
      rMb.think(t, vis(t, T.r1 - 0.2, T.r1 + 1.6, 0.3, 0.6) + 0.3 + 0.7 * Math.max(0, ...[1, 2, 3].map(c => vis(t, stepAt(c, 0), stepAt(c, 1), 0.1, 0.2))));
      sb1.forEach((b, i) => {
        const h = 24 * s1[i] * p(t, T.r1 + 0.5 + i * 0.1, 0.5, easeOut);
        set(b.r, { y: BASE - h, height: h });
        set(b.n, { y: BASE - h - 16, text: s1[i].toFixed(1) }); show(b.n, p(t, T.r1 + 0.7 + i * 0.1, 0.3));
        show(b.l, 1 - clamp(k1 * 2));
      });
      // card 2 — temperature: the dial swings, the scores stretch and squash; later rounds run at T = 1
      const KF = [[T.r2 + 0.2, 1], [T.r2 + 0.9, 0.7], [T.r2 + 1.8, 1.4], [T.r2 + 2.6, 1]];
      let Tv = 1;
      for (let j = 1; j < KF.length; j++) if (t >= KF[j - 1][0]) Tv = lerp(KF[j - 1][1], KF[j][1], easeIO(clamp((t - KF[j - 1][0]) / (KF[j][0] - KF[j - 1][0]))));
      rGz.set(Tv);
      set(rGzTx, { text: `T=${Tv.toFixed(1)}`, fill: mix('#60a5fa', '#fb923c', clamp(Tv / 2)) });
      const k2 = roundK(1), s2 = atRound(ROUND_S, k2);
      sb2.forEach((b, i) => {
        const v = s2[i] / Tv;
        const h = Math.min(150, 20 * v) * p(t, T.r2 - 0.1 + i * 0.08, 0.4, easeOut);
        set(b.r, { y: BASE - h, height: h });
        set(b.n, { y: BASE - h - 16, text: v.toFixed(1) }); show(b.n, p(t, T.r2 + 0.1, 0.3));
        show(b.l, 1 - clamp(k2 * 2));
      });
      // card 3 — softmax
      const k3 = roundK(2), p3 = atRound(ROUND_P, k3);
      pr3.forEach((r3, i) => {
        const g3 = p(t, T.r3 + 0.2 + i * 0.12, 0.5, easeOut);
        set(r3.r, { width: 180 * p3[i] * g3 });
        set(r3.n, { x: -56 + 180 * p3[i] * g3, text: fmtPct(p3[i]) }); show(r3.n, p(t, T.r3 + 0.4 + i * 0.12, 0.3));
        show(r3.l, i === 4 ? 1 : 1 - clamp(k3 * 2));
      });
      show(sum3, p(t, T.r3 + 1.3, 0.4));
      // card 4 — trimming the tail
      const k4 = roundK(3), p4 = atRound(ROUND_P, k4), kk4 = atRound(ROUND_K, k4);
      const cutK = p(t, T.r4 + 1.0, 0.6, easeIO);
      const g4 = p(t, T.r4 - 0.1, 0.5, easeOut);
      b4.forEach((b, i) => {
        const kept = kk4[i] > 0.001;
        const v = kept ? lerp(p4[i], kk4[i], cutK) : p4[i];
        const h = hOf4(v) * g4;
        set(b.r, { y: B4B - h, height: h, opacity: kept ? 1 : 1 - 0.8 * cutK });
        set(b.n, { y: B4B - h - 14, text: fmtPct(v) }); show(b.n, (kept ? 1 : 1 - cutK) * g4);
        show(b.l, 1 - clamp(k4 * 2));
      });
      tail4.forEach((r4, k) => { const h = hOf4(p4[4] / 9 * (1.6 - k * 0.12)) * g4; set(r4, { y: B4B - h, height: h, opacity: 1 - 0.8 * cutK }); });
      const lc = p(t, T.r4 + 0.3, 0.5, easeOut);
      set(cut4, { y2: lerp(-112, 150, lc) }); show(cut4, lc > 0 ? 1 : 0);
      show(cutLab, p(t, T.r4 + 0.3, 0.4));
      const sn = p(t, T.r4 + 0.7, 0.4);
      move(snip4, -3, lerp(188, 172, sn), 1 + 0.3 * vis(t, T.r4 + 0.8, T.r4 + 1.1, 0.1, 0.2)); show(snip4, sn);
      // card 5 — the wheel; round 0 shows its labels, later rounds are next tokens
      const k5 = roundK(4), kk5 = atRound(ROUND_K, k5);
      let ang = spinAngle(t, T.r5 + 0.1, 2.0, 0, rWh.angleFor(ROUND_K[0], ROUND_PICK[0], 0.5), 3);
      [1, 2, 3].forEach(c => {
        const t0 = stepAt(c, 4);
        if (t >= t0) ang = spinAngle(t, t0, 0.22 * L, ang % 360, rWh.angleFor(ROUND_K[c], ROUND_PICK[c], 0.5), 1);
      });
      rWh.set(kk5, ang);
      if (k5 > 0.01) rWhLabs.forEach(l => show(l, 1 - clamp(k5 * 3)));
      const rIdx = land.reduce((acc, x, i) => (t >= x ? i : acc), -1);
      rWh.hilite(ROUND_PICK[Math.max(0, rIdx)], rIdx >= 0 ? vis(t, land[rIdx], fly[rIdx][0] + fly[rIdx][1], 0.15, 0.2) : 0);
      set(res5, { text: rIdx >= 0 ? '→ ' + WORDS[rIdx] : '' });
      show(res5, rIdx >= 0 ? vis(t, land[rIdx], fly[rIdx][0] + 0.05, 0.15, 0.1) : 0);

      // the text grows: each picked word flies up into the row
      const flyK = fly.map(([f0, d]) => p(t, f0, d, easeIO));
      const nDone = flyK.reduce((acc, k) => acc + k, 0);
      const nFull = Math.floor(nDone), frac = nDone - nFull;
      const x0 = lerp(rowX0(Math.min(4, nFull)), rowX0(Math.min(4, nFull + 1)), frac);
      const rowIn = p(t, T.together - 0.1, 0.6);
      let x = x0;
      rowPills.forEach((rp, i) => {
        const tx = x + rp.w / 2;
        if (i < 5) { move(rp.g, tx, ROWY, 1); show(rp.g, rowIn); x += rp.w + GAP; return; }
        const w = i - 5, k = flyK[w];
        const sx = CX(4), sy = CY + 168;
        move(rp.g, lerp(sx, tx, k), lerp(sy, ROWY, k) - Math.sin(k * Math.PI) * 60, lerp(0.8, 1, k));
        show(rp.g, k > 0 ? clamp(k * 4) : 0);
        if (k > 0) x += (rp.w + GAP) * k;
      });
      move(slot, x + 32, ROWY, 1); show(slot, rowIn * (nDone < 3.98 ? 1 : 1 - p(t, fly[3][0] + fly[3][1], 0.3)));
      // loop back
      const lp = p(t, T.r6 + 0.7, 0.6);
      show(loop, lp); show(loopHead, lp); set(loop, { 'stroke-dashoffset': -t * 30 });
      pop(repeatPill.g, t, T.repeats, 960, 858);
      set(repIc, { transform: `rotate(${t * 220})` });
      // what never changes · what changes
      rLock.update(t, T.learned + 0.2, CX(0) + 82, CY - 128);

      const rb = p(t, T.changes, 0.5, easeOut);
      const bw = (x - x0) + 64 + 40;
      set(readBox, { x: lerp(960, x0 - 20, rb), width: bw * rb }); show(readBox, rb > 0.01 ? 1 : 0);
      show(readLab, p(t, T.changes + 0.2, 0.4));
      draw(howBr, p(t, T.how - 0.1, 0.5));
      // a light runs along the bracket, under the four "how it's chosen" steps
      const hu = ((t - T.how) / 1.6) % 1, hx0 = CX(1) - 160, hx1 = CX(4) + 160;
      set(howTx, { cx: lerp(hx0, hx1, hu), cy: 904 }); show(howTx, t > T.how + 0.4 ? p(t, T.how + 0.4, 0.3) : 0);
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
      // the chat keeps going: a new message every ~1.6 s, the oldest slide out of the window and fade
      const scroll = p(t, T.one + 0.5, Math.max(1, T.ten - T.one), easeIO) * 120 + 58 * Math.max(0, t - T.ctx - 0.6) / 2.0;
      const wk = p(t, T.ctx - 0.2, 0.8, easeIO);
      const y0 = 230 + 3 * 58 - 120 - 34, y1 = 230 + 11 * 58 - 120 + 34;
      msgs.forEach((m, i) => {
        const y = 230 + i * 58 - scroll;
        const k = p(t, T.one + 0.2 + i * 0.12, 0.3);
        const inBottom = clamp((y1 - 10 - y) / 40), inTop = clamp((y - 180) / 50);
        const inWin = y > y0 + 10 && y < y1 - 10 ? 1 : 0.3;
        move(m.g, 960 + (1 - inBottom) * (m.me ? -30 : 30), y); show(m.g, k * inBottom * inTop * lerp(1, inWin, wk));
      });
      const yTen = 230 + 2 * 58 - scroll;
      const kTen = p(t, T.ten, 0.45, easeBack);
      move(tenAgo.g, 520, Math.max(160, yTen), Math.max(0.01, kTen)); show(tenAgo.g, clamp(kTen * 2) * clamp((yTen - 150) / 50));
      set(win, { y: lerp(y1, y0, wk), height: (y1 - y0) * wk }); show(win, wk > 0.01 ? 1 : 0);
      set(winLab, { x: 960, y: y1 + 44 }); show(winLab, p(t, T.ctx + 0.4, 0.4));
      const su = ((t - T.right + 0.4) / 1.8) % 1;
      set(winSub, { x: 960 - 520, y: lerp(y0 + 14, y1 - 20, su), opacity: t > T.right - 0.4 ? 0.7 * Math.sin(su * Math.PI) : 0 });
      set(win, { x: 960 - 540 });
      pop(newChat.g, t, T.fresh + 0.4, 1700, 560); show(newChat.g, vis(t, T.fresh + 0.4, T.next - 0.3, 0.4, 0.4));
      // the "+" is pressed; the old messages fly off; only a blinking cursor is left
      const press = vis(t, T.fresh + 1.1, T.fresh + 1.35, 0.08, 0.15);
      move(ncBtn, 0, -140, 1 - 0.1 * press); set(ncBtnR, { 'stroke-width': 3 + 4 * press });
      ncOld.forEach((m, i) => { const k = p(t, T.fresh + 1.3 + i * 0.08, 0.5, easeIO); set(m, { transform: `translate(${k * 260} ${-k * 40})`, opacity: 1 - k }); });
      show(ncCur, t > T.fresh + 1.8 ? (Math.floor(t * 2) % 2 ? 1 : 0.15) : 0);
    }
  };
}
