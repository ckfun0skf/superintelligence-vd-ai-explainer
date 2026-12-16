// Section 4 — Embeddings: turning a token into a list of numbers.
import { el, set, show, move, g, txt, rect, draw, pointOn, person, p, pl, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { tile, rowX, vecStrip, vecVals, valColor, modelBox, icon, pill, proj, TILE, textW } from './kit.js';

export function createS4(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    row: a('Now our sentence'), label: a('But an ID is only'), nothing: a('It says nothing'), calc: a('To calculate with words'), embedding: a('is called an embedding'),
    build: a("Let's build the idea"), one: a('Suppose we describe'), line: a('a position on a line'), catDog: a('We could put'),
    kitten: a('should also be close'), lion: a('And close to "lion"'), room: a('On a single line'), put: a('Put "kitten" on one'), pushed: a('gets pushed away'),
    two: a('Give every word two'), map: a('the line becomes a map'), dir1: a('Now one direction'), dir2: a('and another can separate'),
    catSit: a('"Cat" can sit near'), inOther: a('near "lion" in the other'), dogStays: a('while "dog" stays'),
    third: a('Add a third number'), depth: a('the map gains depth'), room2: a('even more room'),
    sides: a('Words have many sides'), living: a('living or not'), big: a('big or small'), friendly: a('friendly or dangerous'), thing: a('a thing or an action'),
    time: a('about time'), places: a('about places'), formal: a('formal or casual'), extra: a('Every extra number'),
    thousands: a('A real model uses thousands'), inGpt: a('In gpt-oss-20b, every'), cant: a("We can't draw"), similar: a('words that are used in similar'),
    caution: a('One honest caution'), noLabel: a('none of these directions'), noNum: a('There is no number'), spread: a('meaning is spread'), added: a('We added those names'),
    who: a('So who decides'), people: a('The people who design'), choice: a("It's a choice made"), width: a("called the model's width"),
    wider: a('A wider model can store'), costs: a('every extra number costs'), again: a('it costs it again'), match: a('So designers pick'),
    gpt2: a("GPT-2's smallest"), oss: a('gpt-oss-20b uses'), large: a('Very large models'),
    noGrow: a("The width doesn't grow"), vocabDep: a("it doesn't depend"), fifty: a('A fifty-token prompt'),
    table: a('All of these lists are stored'), oneRow: a('with one row for every'), idSays: a("The token's ID simply"),
    how: a('And how does each row'), start: a('At the very start'), random: a('Every row is filled'), onMap: a('On our map, "cat"'), carb: a('"carburetor"'),
    begins: a('Then training begins'), bank: a('Take "bank"'), money: a('near "money"'), river: a('also near "river"'),
    eachTime: a('Each time the model makes'), tiny: a('a tiny adjustment'), pulling: a('It can look as if'),
    nothing2: a('But nothing is really'), backprop: a("It's the same backpropagation"), each: a('each prediction mistake'), rows: a('all the way into these rows'), watch: a("We'll watch it"),
    context: a("That's why people say"), linguist: a('As one linguist'), quote: a('"You shall know'),
    after: a('After training, tokens'), catdog: a('"cat" and "dog", for example'), illus: a('This map is only'), tidy: a("a model's vector space"), nobody: a('Nobody labels'), adjusts: a('The model adjusts its vectors'),
    look: a('But look at where'), adjBy: a('It was adjusted by money'), shared: a('So its row is one shared'), notNeat: a("It isn't a neat"), whatever: a("it's simply whatever"),
    oneBank: a('And there is only one row'), whether: a('Whether you write'), same: a('exactly the same starting'), cant2: a("It can't pick"),
    next: a('The next part, the Transformer'), differ: a('These context-dependent'), short: a('So, in short'), tableGives: a('the embedding table gives'), then: a('The Transformer then uses'),
    end: cue.duration,
  };

  // =============== A. IDs are labels → embeddings ===============
  const A = g(root);
  const SENT = [['The', 791], ['cat', 8415], ['sat', 7731], ['on', 389], ['the', 279], ['mat', 5634]];
  const aTiles = SENT.map(([w, id], i) => tile(A, w, { ci: i, size: 40, id: String(id) }));
  const aIds = SENT.map(([w, id], i) => tile(A, String(id), { ci: i, size: 40, mono: true }));
  const aVecs = SENT.map((_, i) => vecStrip(A, 8, { vert: true, cw: 34, ch: 26, gap: 4 }));
  const idLine = g(A);
  el('line', { x1: -700, y1: 0, x2: 700, y2: 0, stroke: '#35546a', 'stroke-width': 6, 'stroke-linecap': 'round' }, idLine);
  for (let i = 0; i <= 10; i++) { el('line', { x1: -700 + i * 140, y1: -12, x2: -700 + i * 140, y2: 12, stroke: '#35546a', 'stroke-width': 4 }, idLine); txt(idLine, -700 + i * 140, 44, String(i * 1000), { size: 22, weight: 600, fill: C.faint, mono: true }); }
  const ID_PTS = [['kitten', 74, C.teal], ['cat', 8415, C.teal], ['carburetor', 9017, C.orange]].map(([w, id, c]) => {
    const gg = g(idLine);
    el('circle', { r: 12, fill: c }, gg);
    const lab = pill(gg, `${w} · ${id}`, { size: 24, color: c, mono: true }); move(lab.g, 0, -54);
    move(gg, -700 + id * 0.14, 0);
    return gg;
  });
  const idX = el('path', { d: 'M -120 -150 L 120 -60 M 120 -150 L -120 -60', stroke: C.red, 'stroke-width': 8, 'stroke-linecap': 'round' }, idLine);
  const embLab = pill(A, 'embedding', { size: 34, color: C.amber, weight: 800 });

  // =============== B–G. the meaning map ===============
  const MAPG = g(root);
  const floorG = g(MAPG);
  const floorLines = Array.from({ length: 18 }, () => el('line', { stroke: '#2b4f66', 'stroke-width': 2 }, floorG));
  const floorFill = el('path', { d: '', fill: '#0e2a3a', opacity: 0.35 }, floorG);
  const dropG = g(MAPG);
  const axes = g(MAPG);
  const axX = el('line', { stroke: '#4b6578', 'stroke-width': 4, 'stroke-linecap': 'round' }, axes);
  const axY = el('line', { stroke: '#4b6578', 'stroke-width': 4, 'stroke-linecap': 'round' }, axes);
  const axZ = el('line', { stroke: '#4b6578', 'stroke-width': 4, 'stroke-linecap': 'round' }, axes);
  const axLab = [['animal', 'machine'], ['small', 'large'], ['pet', 'wild']].map(pr => pr.map(s => txt(axes, 0, 0, s, { size: 28, weight: 700, fill: C.dim })));
  const fan = Array.from({ length: 140 }, (_, i) => el('line', { stroke: TILE[i % 8], 'stroke-width': i < 7 ? 3 : 1.5, opacity: 0.4 }, axes));
  const fanLabs = ['living', 'big', 'friendly', 'action', 'time', 'places', 'formal'].map((s, i) => txt(axes, 0, 0, s, { size: 26, weight: 700, fill: TILE[i] }));
  const MP = {
    cat: [-0.55, -0.05, -0.45], dog: [-0.42, 0.08, -0.55], kitten: [-0.68, -0.6, -0.5], lion: [-0.5, 0.62, 0.75],
    car: [0.6, 0.3, 0], truck: [0.72, 0.72, 0.1], scooter: [0.5, -0.35, -0.1],
  };
  const LINE = { // positions on the 1-D line at each beat
    s0: { cat: -0.08, dog: 0.08 }, s1: { cat: -0.08, dog: 0.12, kitten: -0.26 }, s2: { cat: -0.06, dog: 0.3, kitten: -0.24, lion: 0.12 },
    s3: { cat: 0, dog: 0.78, kitten: -0.2, lion: 0.2 },
  };
  const ptsLayer = g(MAPG);
  const mpts = Object.keys(MP).map((k, i) => {
    const gg = g(ptsLayer);
    const c = ['car', 'truck', 'scooter'].includes(k) ? C.orange : C.teal;
    const halo = el('circle', { r: 26, fill: c, opacity: 0.15 }, gg);
    el('circle', { r: 13, fill: c }, gg);
    const lab = txt(gg, 0, -40, k, { size: 32, weight: 700, fill: C.ink });
    const drop = el('line', { stroke: c, 'stroke-width': 2, 'stroke-dasharray': '4 6', opacity: 0.5 }, dropG);
    const shadow = el('ellipse', { rx: 18, ry: 6, fill: c, opacity: 0.25 }, dropG);
    const ripple = el('circle', { r: 10, fill: 'none', stroke: c, 'stroke-width': 3 }, MAPG);
    return { k, g: gg, halo, lab, drop, shadow, ripple, c };
  });
  // 1-D stage helpers: step indicator, word tray, ruler ticks, springs
  const stepG = g(MAPG);
  const steps = ['1 number', '2 numbers', '3 numbers'].map((n, i) => pill(stepG, n, { size: 24, color: C.amber, w: 170 }));
  const stepLine = el('line', { x1: 960 - 200, y1: 96, x2: 960 + 200, y2: 96, stroke: '#35546a', 'stroke-width': 3 }, stepG);
  stepG.insertBefore(stepLine, stepG.firstChild);
  steps.forEach((st, i) => move(st.g, 960 + (i - 1) * 220, 96));
  const TRAY = ['cat', 'dog', 'kitten', 'lion'];
  const trayG = TRAY.map((w, i) => {
    const gg = g(MAPG);
    const tt = tile(gg, w, { size: 34, ci: [1, 0, 5, 3][i] });
    const box = rect(gg, -40, 40, 80, 40, { r: 8, fill: '#0b1621', stroke: C.amber, sw: 2 });
    const num = txt(gg, 0, 61, '', { size: 22, weight: 800, mono: true, fill: C.amber });
    return { g: gg, tt, box, num, w };
  });
  const rulerG = g(MAPG);
  const ticks = Array.from({ length: 9 }, (_, i) => {
    const v = -1 + i * 0.25;
    const ln = el('line', { x1: 960 + v * 440, y1: 548, x2: 960 + v * 440, y2: i % 2 ? 562 : 572, stroke: '#4b6578', 'stroke-width': 3 }, rulerG);
    const lb = i % 2 ? null : txt(rulerG, 960 + v * 440, 600, v.toFixed(1), { size: 20, weight: 600, mono: true, fill: C.faint });
    return { ln, lb };
  });
  const springs = ['kitten', 'lion', 'dog'].map(() => el('path', { d: '', fill: 'none', stroke: C.green, 'stroke-width': 3 }, MAPG));
  const crowd = pill(MAPG, 'not enough room on one line', { size: 26, color: C.red });
  const linkCK = el('line', { stroke: C.teal, 'stroke-width': 3, 'stroke-dasharray': '6 8' }, MAPG);
  const linkCL = el('line', { stroke: C.teal, 'stroke-width': 3, 'stroke-dasharray': '6 8' }, MAPG);
  const lineX = el('path', { d: 'M -30 -30 L 30 30 M 30 -30 L -30 30', stroke: C.red, 'stroke-width': 8, 'stroke-linecap': 'round' }, MAPG);
  const counterG = g(root);
  const counter = txt(counterG, 0, 0, '', { size: 92, weight: 800, fill: C.amber, mono: true });
  const counterSub = txt(counterG, 0, 70, 'numbers per token · gpt-oss-20b', { size: 30, weight: 700, fill: C.dim });

  // =============== G. meaning is spread: a 2,880-cell heat map ===============
  const SPREAD = g(root);
  const SP_COLS = 72, SP_ROWS = 40;
  const spCells = [];
  for (let r = 0; r < SP_ROWS; r++) for (let c = 0; c < SP_COLS; c++) {
    const v = hash(r * 131 + c * 17) * 2 - 1;
    spCells.push({ el: rect(SPREAD, -SP_COLS * 9 + c * 18, -SP_ROWS * 9 + r * 18, 15, 15, { r: 3, fill: valColor(v * 0.6), stroke: 'none' }), v, hot: hash(r * 7 + c * 29 + 3) > 0.93 });
  }
  const spLab = pill(SPREAD, 'animal?', { size: 30, color: C.teal });

  // =============== H. width ===============
  const WID = g(root);
  // designer + model blueprint with a WIDTH slider
  const designer = person(WID, 1.5, C.dim); move(designer, 190, 400);
  const BLU = g(WID);
  rect(BLU, -230, -170, 460, 340, { r: 22, fill: '#0a1a2c', stroke: '#3b82f6', sw: 3 });
  for (let i = 1; i < 9; i++) el('line', { x1: -230 + i * 51, y1: -170, x2: -230 + i * 51, y2: 170, stroke: '#3b82f6', 'stroke-width': 1, opacity: 0.18 }, BLU);
  for (let i = 1; i < 7; i++) el('line', { x1: -230, y1: -170 + i * 48, x2: 230, y2: -170 + i * 48, stroke: '#3b82f6', 'stroke-width': 1, opacity: 0.18 }, BLU);
  txt(BLU, 0, -130, 'MODEL BLUEPRINT', { size: 26, weight: 800, fill: '#93c5fd', ls: '0.12em' });
  txt(BLU, -200, -70, 'layers', { size: 24, weight: 700, fill: C.dim, anchor: 'start' }); txt(BLU, 200, -70, '24', { size: 24, weight: 800, fill: '#e2e8f0', anchor: 'end', mono: true });
  txt(BLU, -200, -20, 'vocabulary', { size: 24, weight: 700, fill: C.dim, anchor: 'start' }); txt(BLU, 200, -20, '201,088', { size: 24, weight: 800, fill: '#e2e8f0', anchor: 'end', mono: true });
  txt(BLU, -200, 40, 'width', { size: 26, weight: 800, fill: C.amber, anchor: 'start' });
  rect(BLU, -200, 72, 400, 10, { r: 5, fill: '#1e3a5f', stroke: 'none' });
  const bpFill = rect(BLU, -200, 72, 0, 10, { r: 5, fill: C.amber, stroke: 'none' });
  const bpKnob = el('circle', { cx: 0, cy: 77, r: 16, fill: C.amber, stroke: '#1d1a10', 'stroke-width': 4 }, BLU);
  const bpVal = txt(BLU, 200, 40, '?', { size: 26, weight: 800, fill: C.amber, anchor: 'end', mono: true });
  const bpStamp = pill(BLU, 'set before training', { size: 22, color: C.amber });
  move(bpStamp.g, 0, 132);
  move(BLU, 530, 400);
  // the token's list of numbers, whose length is the width
  const WCAT = tile(WID, 'cat', { size: 40, ci: 1 });
  const W_MAX = 26, WCW = 30, WGAP = 4, WX0 = 960;
  const wCells = Array.from({ length: W_MAX }, (_, i) => rect(WID, WX0 + i * (WCW + WGAP), 384, WCW, 32, { r: 6, fill: '#13202c', stroke: 'none' }));
  const wBrace = el('path', { d: '', fill: 'none', stroke: C.amber, 'stroke-width': 4 }, WID);
  const wBraceLab = txt(WID, 0, 0, '', { size: 28, weight: 800, fill: C.amber });
  const FEATS = ['animal', 'pet', 'small', 'furry', 'meows', 'whiskers', 'indoor', 'hunts', 'naps', 'curious'];
  const featTags = FEATS.map((f, i) => pill(WID, f, { size: 20, color: TILE[i % 8] }));
  // cost meters
  const meters = ['memory', 'compute'].map((n, i) => {
    const gg = g(WID);
    const mi = icon(gg, i === 0 ? 'doc' : 'gear', 0.42, C.red); move(mi, 0, 4, 0.42);
    txt(gg, 40, -18, n, { size: 24, weight: 700, fill: C.red, anchor: 'start' });
    rect(gg, 40, -4, 380, 22, { r: 8, fill: '#2a1418', stroke: 'none' });
    const bar = rect(gg, 40, -4, 0, 22, { r: 8, fill: C.red, stroke: 'none' });
    move(gg, 330, 720 + i * 90);
    return { g: gg, bar };
  });
  // every layer pays again: rows of nodes under the vector
  const LAYERS_N = 6;
  const layerRows = Array.from({ length: LAYERS_N }, (_, r) => {
    const gg = g(WID);
    const nodes = Array.from({ length: W_MAX }, (_, i) => el('circle', { cx: WX0 + i * (WCW + WGAP) + WCW / 2, cy: 0, r: 8, fill: C.violet, opacity: 0.8 }, gg));
    const lab = txt(gg, WX0 - 30, 2, `layer ${r + 1}`, { size: 20, weight: 700, fill: C.violet, anchor: 'end' });
    move(gg, 0, 560 + r * 70);
    return { g: gg, nodes };
  });
  const layerLinks = el('path', { d: '', fill: 'none', stroke: C.violet, 'stroke-width': 1, opacity: 0.25 }, WID);
  // three real models: width drawn as cells (1 cell = 128 numbers)
  const WM = [['GPT-2 small', 768, 0.55], ['gpt-oss-20b', 2880, 0.85], ['very large models', 12288, 1.25]];
  const wmRows = WM.map(([n, w, sz], i) => {
    const gg = g(WID);
    const mb = modelBox(gg, 150 * sz, 110 * sz, { layers: 4 }); move(mb.g, 0, 0);
    txt(gg, 0, 90, n, { size: 24, weight: 700, fill: C.dim });
    const nC = Math.round(w / 128);
    const cells = Array.from({ length: nC }, (_, k) => rect(gg, 150 + k * 14, -14, 11, 28, { r: 3, fill: TILE[i + 1], stroke: 'none' }));
    const num = txt(gg, 150, -40, w.toLocaleString('en-US') + ' numbers', { size: 26, weight: 800, fill: TILE[i + 1], anchor: 'start', mono: true });
    move(gg, 250, 300 + i * 240);
    return { g: gg, mb, cells, num };
  });
  const cellKey = txt(WID, 1840, 1010, '1 cell = 128 numbers', { size: 22, weight: 700, fill: C.dim, anchor: 'end' });

  // =============== I. prompt length vs width ===============
  const PL = g(root);
  const plCols = Array.from({ length: 50 }, (_, i) => {
    const gg = g(PL);
    const t0 = rect(gg, -14, -30, 28, 28, { r: 6, fill: mix('#0b1621', TILE[i % 8], 0.35), stroke: TILE[i % 8], sw: 2 });
    const v = vecStrip(gg, 14, { vert: true, cw: 18, ch: 18, gap: 3 });
    move(v.g, 0, 160); v.setVals(vecVals(i + 50, 14));
    return gg;
  });
  const plBrace = el('path', { d: '', fill: 'none', stroke: C.amber, 'stroke-width': 4 }, PL);
  const plW = txt(PL, 0, 0, 'same width', { size: 30, weight: 800, fill: C.amber, anchor: 'start' });
  const plCount = txt(PL, 960, 200, '', { size: 40, weight: 800, fill: C.ink, mono: true });

  // =============== J/K. the embedding table ===============
  const TAB = g(root);
  const TROWS = [0, 1, 2, 3, 4, 5, -1, 411, 412, 413, -1, 8415, -1, 201087];
  const tRows = TROWS.map((id, i) => {
    const gg = g(TAB);
    if (id < 0) { txt(gg, 0, 0, '⋮', { size: 40, weight: 800, fill: C.faint }); txt(gg, 360, 0, '⋮', { size: 40, weight: 800, fill: C.faint }); return { g: gg, id }; }
    const lab = txt(gg, -40, 2, String(id), { size: 26, weight: 700, fill: C.dim, anchor: 'end', mono: true });
    const v = vecStrip(gg, 24, { cw: 24, ch: 24, gap: 3 }); move(v.g, 360, 0);
    const hl = rect(gg, -170, -26, 880, 52, { r: 12, fill: 'none', stroke: C.amber, sw: 4 });
    return { g: gg, id, lab, v, hl, vals: vecVals(id + 7, 24) };
  });
  const tabTitle = txt(TAB, 0, 0, 'embedding table', { size: 32, weight: 800, fill: C.amber, ls: '0.06em' });
  const idTile = tile(root, 'ID 412', { size: 40, color: C.amber, mono: true });
  const outVec = vecStrip(root, 24, { cw: 34, ch: 24, gap: 3, vert: true });

  // =============== K–N. learned map with bank ===============
  const LM = g(root);
  const LWORDS = {
    cat: [C.teal, -0.62, 0.38], dog: [C.teal, -0.5, 0.5], kitten: [C.teal, -0.72, 0.52], lion: [C.teal, -0.58, 0.24], horse: [C.teal, -0.42, 0.34],
    Monday: [C.violet, 0.2, -0.62], Tuesday: [C.violet, 0.32, -0.55], Friday: [C.violet, 0.12, -0.5], Sunday: [C.violet, 0.26, -0.7],
    Taipei: [C.cyan, 0.6, 0.45], Tokyo: [C.cyan, 0.7, 0.55], Paris: [C.cyan, 0.52, 0.6], Seoul: [C.cyan, 0.76, 0.38],
    money: [C.amber, -0.25, -0.35], loan: [C.amber, -0.36, -0.24], account: [C.amber, -0.18, -0.2],
    river: [C.green, 0.05, 0.12], fish: [C.green, 0.16, 0.22], shore: [C.green, 0.08, 0.28],
    carburetor: [C.orange, 0.78, -0.1], bank: [C.rose, 0.06, -0.24],
  };
  const lpts = Object.entries(LWORDS).map(([k, [c, x, y]], i) => {
    const gg = g(LM);
    const halo = el('circle', { r: 24, fill: c, opacity: 0.12 }, gg);
    const dot = el('circle', { r: k === 'bank' ? 16 : 11, fill: c }, gg);
    const lab = txt(gg, 0, -34, k, { size: k === 'bank' ? 36 : 28, weight: 700, fill: k === 'bank' ? C.rose : C.ink });
    const rx = (hash(i * 3.1) - 0.5) * 1.8, ry = (hash(i * 5.7 + 2) - 0.5) * 1.6;
    return { k, g: gg, halo, dot, lab, c, x, y, rx, ry };
  });
  const LMAP = (x, y) => ({ x: 960 + x * 640, y: 560 - y * 420 });
  const threads = ['money', 'loan', 'account', 'river', 'fish', 'shore'].map(k => ({ k, path: el('path', { d: '', fill: 'none', stroke: ['money', 'loan', 'account'].includes(k) ? C.amber : C.green, 'stroke-width': 3, opacity: 0.8 }, LM) }));
  const distL = [0, 1].map(() => el('line', { stroke: C.dim, 'stroke-width': 3, 'stroke-dasharray': '8 8' }, LM));
  const distTx = [0, 1].map(() => txt(LM, 0, 0, 'same distance', { size: 24, weight: 700, fill: C.dim }));
  // backprop: a mini model sends red corrections into the bank row
  const BP = g(root);
  const bpModel = modelBox(BP, 260, 220, { layers: 5, color: C.teal });
  move(bpModel.g, 1580, 380);
  const bankRow = vecStrip(BP, 12, { cw: 44, ch: 44, gap: 4, numbers: true, numSize: 16 });
  move(bankRow.g, 1240, 860);
  const bankRowLab = txt(BP, 1240, 790, 'row for “bank”', { size: 28, weight: 700, fill: C.rose });
  const bpPath = el('path', { d: 'M 1580 500 C 1580 700 1500 760 1240 820', fill: 'none', stroke: C.red, 'stroke-width': 4, opacity: 0.5, 'stroke-dasharray': '6 10' }, BP);
  const bpDots = Array.from({ length: 6 }, () => el('circle', { r: 12, fill: C.red, filter: 'url(#glow)' }, BP));
  // sentences "bank" keeps appearing in
  const SNIPS = [['a loan from the bank', 0], ['money in the bank', 0], ['my bank account', 0], ['the river bank', 1], ['fish near the bank', 1], ['the bank by the shore', 1]];
  const snipG = SNIPS.map(([s0, side], i) => {
    const pp = pill(root, s0, { size: 26, color: side ? C.green : C.amber });
    return { ...pp, side, i };
  });
  const adjCount = txt(BP, 1240, 940, '', { size: 24, weight: 800, fill: C.red, mono: true });
  const bpBadge = pill(BP, '↺  same backpropagation as episode 2', { size: 26, color: C.red, weight: 800 });
  const predChip = pill(BP, 'predict next word', { size: 22, color: C.teal, weight: 700 });
  const quote = g(root);
  txt(quote, 960, 120, '“You shall know a word by the company it keeps.”', { size: 46, weight: 700, fill: C.ink, attrs: { 'font-style': 'italic' } });
  txt(quote, 960, 180, '— J. R. Firth, 1957', { size: 28, weight: 600, fill: C.dim });
  const illus = pill(root, 'illustration only · no labelled axes', { size: 26, color: C.dim });
  const flowDots = Array.from({ length: 6 }, () => el('circle', { r: 9, fill: C.amber, filter: 'url(#glow)' }, LM));
  const halfG = g(LM);
  el('circle', { r: 18, fill: 'none', stroke: C.dim, 'stroke-width': 3, 'stroke-dasharray': '5 6' }, halfG);
  txt(halfG, 0, -36, 'halfway?', { size: 24, weight: 700, fill: C.dim });
  const halfX = el('path', { d: 'M -16 -16 L 16 16 M 16 -16 L -16 16', stroke: C.red, 'stroke-width': 5, 'stroke-linecap': 'round' }, halfG);
  const bankLinks = [0, 1].map(i => el('path', { d: '', fill: 'none', stroke: i ? C.green : C.amber, 'stroke-width': 3, 'stroke-dasharray': '4 8', opacity: 0.8 }, LM));

  // =============== O. one row for bank, two sentences ===============
  const TWO = g(root);
  const sentA = ['the', 'river', 'bank'].map((w, i) => tile(TWO, w, { size: 38, color: w === 'bank' ? C.rose : C.green }));
  const sentB = ['money', 'in', 'the', 'bank'].map((w, i) => tile(TWO, w, { size: 38, color: w === 'bank' ? C.rose : C.amber }));
  const tblMini = g(TWO);
  rect(tblMini, -260, -110, 520, 220, { r: 20, fill: '#0b1722', stroke: '#2b4559', sw: 2 });
  for (let i = 0; i < 5; i++) { const v = vecStrip(tblMini, 12, { cw: 28, ch: 22, gap: 3 }); move(v.g, 30, -80 + i * 40); v.setVals(vecVals(i + 300, 12)); }
  const tblRowHL = rect(tblMini, -240, -20, 480, 40, { r: 10, fill: 'none', stroke: C.rose, sw: 4 });
  txt(tblMini, -200, 0, 'bank', { size: 22, weight: 800, fill: C.rose, mono: true });
  txt(tblMini, 0, -140, 'embedding table', { size: 26, weight: 800, fill: C.amber });
  const BANKV = vecVals(4242, 12);
  const vA = vecStrip(TWO, 12, { cw: 34, ch: 34, gap: 3 }), vB = vecStrip(TWO, 12, { cw: 34, ch: 34, gap: 3 });
  const eqSign = txt(TWO, 0, 0, '=', { size: 90, weight: 800, fill: C.ink });
  const qMark = txt(TWO, 960, 940, 'which meaning?', { size: 34, weight: 700, fill: C.dim });

  // =============== P/Q. transformer separates; summary ===============
  const TR = g(root);
  const trBox = g(TR);
  const trGlow = rect(trBox, -260, -170, 520, 340, { r: 36, fill: C.violet, stroke: 'none', attrs: { opacity: 0.12, filter: 'url(#glowBig)' } });
  rect(trBox, -250, -160, 500, 320, { r: 32, fill: '#140e22', stroke: C.violet, sw: 4 });
  const trLayers = Array.from({ length: 5 }, (_, i) => rect(trBox, -200, -110 + i * 52, 400, 26, { r: 10, fill: '#2a1d45', stroke: 'none' }));
  txt(trBox, 0, 210, 'TRANSFORMER', { size: 34, weight: 800, fill: C.violet, ls: '0.14em' });
  const vA2 = vecStrip(TR, 12, { cw: 30, ch: 30, gap: 3 }), vB2 = vecStrip(TR, 12, { cw: 30, ch: 30, gap: 3 });
  const ctxA = pill(TR, 'the river bank', { size: 28, color: C.green }), ctxB = pill(TR, 'money in the bank', { size: 28, color: C.amber });
  const RIV = vecVals(777, 12), MON = vecVals(888, 12);
  // mini meaning map: the two contextual "bank" vectors drift towards their neighbours
  const MM = g(TR);
  rect(MM, -380, -110, 760, 220, { r: 24, fill: '#0b1520', stroke: '#2b4559', sw: 2 });
  const mmC = [[-280, C.green, ['river', 'fish', 'shore']], [280, C.amber, ['money', 'loan', 'account']]].map(([x, c, ws]) => {
    ws.forEach((w, i) => { el('circle', { cx: x + (i - 1) * 46, cy: -20 + (i % 2) * 40, r: 9, fill: c, opacity: 0.8 }, MM); txt(MM, x + (i - 1) * 46, -44 + (i % 2) * 40 + (i % 2 ? 50 : 0), w, { size: 18, weight: 700, fill: C.dim }); });
    return { x, c };
  });
  const mmDots = [0, 1].map(i => { const gg = g(MM); el('circle', { r: 14, fill: C.rose, stroke: i ? C.amber : C.green, 'stroke-width': 4 }, gg); return gg; });
  const mmTrail = [0, 1].map(i => el('line', { x1: 0, y1: 0, x2: 0, y2: 0, stroke: i ? C.amber : C.green, 'stroke-width': 3, 'stroke-dasharray': '6 8' }, MM));
  const mmLab = txt(MM, 0, 88, 'same token, different vectors', { size: 22, weight: 800, fill: C.rose });
  const SUM = g(root);
  const sumTab = g(SUM);
  rect(sumTab, -230, -170, 460, 340, { r: 26, fill: '#0b1722', stroke: C.amber, sw: 3 });
  txt(sumTab, 0, -120, 'embedding table', { size: 30, weight: 800, fill: C.amber });
  const sumRow = vecStrip(sumTab, 10, { cw: 30, ch: 30, gap: 3 }); sumRow.setVals(BANKV.slice(0, 10));
  txt(sumTab, 0, 60, 'one row per token', { size: 26, weight: 700, fill: C.dim });
  const sumTr = g(SUM);
  rect(sumTr, -260, -200, 520, 400, { r: 26, fill: '#140e22', stroke: C.violet, sw: 3 });
  txt(sumTr, 0, -150, 'Transformer', { size: 30, weight: 800, fill: C.violet });
  const sumOuts = [RIV, MON, vecVals(999, 12)].map((vv, i) => { const v = vecStrip(sumTr, 10, { cw: 30, ch: 30, gap: 3 }); move(v.g, 0, -60 + i * 70); v.setVals(vv.slice(0, 10)); return v; });
  txt(sumTr, 0, 160, 'a version for each sentence', { size: 26, weight: 700, fill: C.dim });
  const sumDots = Array.from({ length: 6 }, () => el('circle', { r: 10, fill: C.red, filter: 'url(#glow)' }, SUM));
  const sumCtx = ['the river bank', 'money in the bank', 'a bank account'].map((s0, i) => pill(SUM, s0, { size: 24, color: [C.green, C.amber, C.amber][i] }));
  const sumArrow = el('path', { d: 'M 760 540 L 1000 540 M 975 518 L 1002 540 L 975 562', fill: 'none', stroke: C.dim, 'stroke-width': 6, 'stroke-linecap': 'round' }, SUM);

  return function update(t) {
    // ================= A =================
    const pA = vis(t, 0, T.build - 0.1, 0.5, 0.6);
    show(A, pA);
    if (pA > 0) {
      const xs = rowX(aTiles, 960, 30);
      const toId = p(t, T.row + 0.4, 1.0);
      const lineK = vis(t, T.nothing - 0.4, T.calc + 0.6, 0.6, 0.6);
      const emb = p(t, T.calc + 1.4, 1.4);
      aTiles.forEach((tt, i) => {
        move(tt.g, xs[i], lerp(340, 280, lineK)); show(tt.g, 1 - toId); show(tt.id, 1);
        const it = aIds[i]; show(it.g, toId); move(it.g, xs[i], lerp(340, 280, lineK) + (1 - toId) * 20);
        set(it.glow, { opacity: 0.3 * vis(t, T.label, T.nothing, 0.3, 0.4) });
        const v = aVecs[i]; show(v.g, emb * (1 - lineK)); move(v.g, xs[i], 560 + (1 - emb) * -80);
        v.setVals(vecVals(SENT[i][1], 8), clamp(emb * 1.3 - i * 0.05));
      });
      show(idLine, lineK); move(idLine, 960, 640);
      ID_PTS.forEach((pt, i) => show(pt, p(t, T.nothing + i * 0.4, 0.4)));
      draw(idX, p(t, T.nothing + 1.8, 0.5));
      set(idX, { transform: `translate(${-700 + 8700 * 0.14} 0)` });
      show(embLab.g, p(t, T.embedding, 0.5)); move(embLab.g, 960, 840);
    }

    // ================= B–G map =================
    const pM = vis(t, T.build - 0.1, T.noNum + 0.2, 0.6, 0.8);
    show(MAPG, pM);
    let showCounter = 0;
    if (pM > 0) {
      const twoK = p(t, T.two, 1.6);
      const threeK = p(t, T.third, 1.6);
      const orbit = Math.max(0, t - T.third - 1.6);
      const yaw = lerp(0, 0.75, threeK) + 0.55 * Math.sin(orbit * 0.22) + orbit * 0.04;
      const pitch = lerp(0, 0.52, threeK) + 0.06 * Math.sin(orbit * 0.31);
      const S = lerp(440, 320, threeK);
      // 1-D line keys
      const lk = t < T.kitten ? 's0' : t < T.lion ? 's1' : t < T.put ? 's2' : 's3';
      const lkPrev = { s0: 's0', s1: 's0', s2: 's1', s3: 's2' }[lk];
      const lkT = { s0: T.catDog, s1: T.kitten, s2: T.lion, s3: T.put + 1.2 }[lk];
      const lkK = p(t, lkT, 1.2, easeIO);
      const P3 = (k) => {
        const lx = lerp(LINE[lkPrev][k] ?? LINE[lk][k] ?? 0, LINE[lk][k] ?? 0, lkK);
        const m = MP[k];
        const x = lerp(lx, m[0], twoK), y = lerp(0, m[1], twoK), z = lerp(0, m[2], threeK);
        return proj(x, y, z, yaw, pitch, S, 960, 540, 3.0);
      };
      // axes
      const ax = (x, y, z) => proj(x, y, z, yaw, pitch, S, 960, 540, 3.0);
      const o = ax(0, 0, 0), xa = ax(-1, 0, 0), xb = ax(1, 0, 0), ya = ax(0, -1, 0), yb = ax(0, 1, 0), za = ax(0, 0, -1), zb = ax(0, 0, 1);
      // the 1-D line draws outwards from the centre
      const lineK = p(t, T.one + 0.4, 0.9, easeOut);
      set(axX, { x1: lerp(o.x, xa.x, lineK), y1: lerp(o.y, xa.y, lineK), x2: lerp(o.x, xb.x, lineK), y2: lerp(o.y, xb.y, lineK) }); show(axX, lineK > 0 ? 1 : 0);
      // a perspective floor appears with depth
      const fl = threeK * (1 - p(t, T.thousands, 1.5));
      const FY = -1.05;
      floorLines.forEach((ln, i) => {
        const v = -1 + (i % 9) * 0.25;
        const a1 = i < 9 ? ax(v, FY, -1) : ax(-1, FY, v), b1 = i < 9 ? ax(v, FY, 1) : ax(1, FY, v);
        set(ln, { x1: a1.x, y1: a1.y, x2: b1.x, y2: b1.y, opacity: 0.55 * fl });
      });
      const c1 = ax(-1, FY, -1), c2 = ax(1, FY, -1), c3 = ax(1, FY, 1), c4 = ax(-1, FY, 1);
      set(floorFill, { d: `M ${c1.x} ${c1.y} L ${c2.x} ${c2.y} L ${c3.x} ${c3.y} L ${c4.x} ${c4.y} Z`, opacity: 0.35 * fl });
      set(axY, { x1: lerp(o.x, ya.x, twoK), y1: lerp(o.y, ya.y, twoK), x2: lerp(o.x, yb.x, twoK), y2: lerp(o.y, yb.y, twoK) }); show(axY, twoK > 0 ? 1 : 0);
      set(axZ, { x1: lerp(o.x, za.x, threeK), y1: lerp(o.y, za.y, threeK), x2: lerp(o.x, zb.x, threeK), y2: lerp(o.y, zb.y, threeK) }); show(axZ, threeK > 0 ? 1 : 0);
      const labO = (1 - p(t, T.noLabel + 0.6, 1.2));
      [[xa, xb], [ya, yb], [za, zb]].forEach(([u, v], i) => {
        const on = [p(t, T.dir1 + 1.4, 0.5), p(t, T.dir2 + 1.2, 0.5), p(t, T.depth, 0.5)][i] * labO;
        move(axLab[i][0], u.x + (i === 0 ? -70 : 0), u.y + (i === 0 ? 0 : 36)); move(axLab[i][1], v.x + (i === 0 ? 80 : 0), v.y - (i === 0 ? 0 : 30));
        show(axLab[i][0], on); show(axLab[i][1], on);
      });
      // many directions fan out
      const fanAt = [T.living, T.big, T.friendly, T.thing, T.time, T.places, T.formal];
      const burst = p(t, T.thousands, 2.4);
      fan.forEach((ln, i) => {
        const ang = i < 7 ? -2.6 + i * 0.75 : hash(i * 1.37) * Math.PI * 2;
        const L = i < 7 ? 520 : 260 + hash(i * 2.9) * 420;
        const on = i < 7 ? p(t, fanAt[i] - 0.1, 0.5) : clamp(burst * 140 - (i - 7));
        const zz = Math.sin(ang * 1.7 + i);
        const end = ax(Math.cos(ang) * L / S, Math.sin(ang) * L / S * 0.8, zz * 0.6);
        set(ln, { x1: o.x, y1: o.y, x2: lerp(o.x, end.x, on), y2: lerp(o.y, end.y, on), opacity: (i < 7 ? 0.7 : 0.35) * on });
        if (i < 7) { move(fanLabs[i], clamp(end.x + Math.cos(ang) * 40, 60, 1860), clamp(end.y - Math.sin(ang) * 30, 40, 1040)); show(fanLabs[i], on * labO * (1 - 0.6 * burst)); }
      });
      // ---- step indicator ----
      const stepIdx = t < T.two ? 0 : t < T.third ? 1 : 2;
      steps.forEach((st, i) => { set(st.r, { fill: i === stepIdx ? '#3a2a08' : '#0c1b27', 'stroke-width': i === stepIdx ? 4 : 2 }); show(st.g, p(t, T.build + i * 0.2, 0.4) * (i <= stepIdx ? 1 : 0.4)); });
      show(stepG, (1 - p(t, T.sides - 0.5, 0.6)));
      // ---- word tray + one number each ----
      const LV = { cat: LINE.s0.cat, dog: LINE.s0.dog, kitten: LINE.s1.kitten, lion: LINE.s2.lion };
      const dropAt = { cat: T.catDog - 0.2, dog: T.catDog + 0.6, kitten: T.kitten + 1, lion: T.lion };
      trayG.forEach((tg, i) => {
        const inK = p(t, T.build + 0.3 + i * 0.15, 0.5, easeBack);
        const gone = p(t, dropAt[tg.w], 0.25);
        move(tg.g, 660 + i * 200, 250 + 6 * Math.sin(t * 2 + i), Math.max(0.01, inK));
        show(tg.g, clamp(inK * 1.5) * (1 - gone));
        show(tg.box, p(t, T.one + i * 0.2, 0.4)); show(tg.num, p(t, T.one + 0.3 + i * 0.2, 0.4));
        set(tg.num, { text: (LV[tg.w] >= 0 ? '+' : '') + LV[tg.w].toFixed(2) });
      });
      // ---- ruler ----
      const rul = p(t, T.line, 0.8) * (1 - twoK);
      ticks.forEach((tk, i) => { show(tk.ln, rul * clamp(lineK * 9 - Math.abs(i - 4) * 2)); if (tk.lb) show(tk.lb, rul * clamp(lineK * 9 - Math.abs(i - 4) * 2) * (1 - p(t, T.catDog - 0.4, 0.4))); });
      // ---- springs between words that should be close ----
      const springO = vis(t, T.kitten + 1.4, T.two + 0.3, 0.4, 0.5);
      const strain = p(t, T.room - 0.2, 1.0);
      ['kitten', 'lion', 'dog'].forEach((k, i) => {
        const at = [T.kitten + 1.4, T.lion + 0.6, T.room][i];
        const a1 = P3('cat'), b1 = P3(k);
        const dx = b1.x - a1.x, far = Math.abs(dx) > 150;
        const hgt = -40 - Math.abs(dx) * 0.25;
        const zig = Array.from({ length: 9 }, (_, j) => `${lerp(a1.x, b1.x, (j + 1) / 10)} ${a1.y + hgt * Math.sin(Math.PI * (j + 1) / 10) + (j % 2 ? 7 : -7) * (far ? 0.4 : 1)}`).join(' L ');
        set(springs[i], { d: `M ${a1.x} ${a1.y} L ${zig} L ${b1.x} ${b1.y}`, stroke: far || (strain > 0.5 && k === 'dog') ? C.red : C.green });
        show(springs[i], springO * p(t, at, 0.4) * (1 - twoK));
      });
      show(crowd.g, vis(t, T.room + 0.3, T.two, 0.4, 0.4)); move(crowd.g, 960, 700 + 4 * Math.sin(t * 9) * vis(t, T.room + 0.3, T.put, 0.2, 0.3));
      // points
      const vis1 = { cat: p(t, T.catDog - 0.2, 0.5), dog: p(t, T.catDog + 0.6, 0.5), kitten: p(t, T.kitten + 1, 0.5), lion: p(t, T.lion, 0.5),
        car: p(t, T.dir1 + 1.2, 0.5), truck: p(t, T.dir1 + 1.5, 0.5), scooter: p(t, T.dir1 + 1.8, 0.5) };
      const pos = {};
      const enterAt = { cat: T.catDog - 0.2, dog: T.catDog + 0.6, kitten: T.kitten + 1, lion: T.lion, car: T.dir1 + 1.2, truck: T.dir1 + 1.5, scooter: T.dir1 + 1.8 };
      mpts.forEach(m => {
        const q = P3(m.k); pos[m.k] = q;
        const ek = ['car', 'truck', 'scooter'].includes(m.k) ? p(t, enterAt[m.k], 0.8, easeBack) : p(t, enterAt[m.k], 0.7, easeIO);
        const machine = ['car', 'truck', 'scooter'].includes(m.k);
        // words drop onto the line (or glide in from the machine side) instead of fading in
        const ti = TRAY.indexOf(m.k);
        const ox = machine ? (1 - ek) * 420 : (660 + ti * 200 - q.x) * (1 - ek), oy = machine ? 0 : (250 - q.y) * (1 - ek);
        const depthS = lerp(1, q.f, threeK);
        move(m.g, q.x + ox, q.y + oy, (0.55 + 0.5 * depthS) * lerp(0.8, 1, ek));
        show(m.g, clamp(ek * 2) * (1 - 0.6 * burst) * lerp(1, 0.55 + 0.45 * clamp((q.f - 0.75) / 0.55), threeK));
        set(m.halo, { r: 26 + 6 * Math.sin(t * 2 + m.k.length) });
        set(m.lab, { y: lerp({ kitten: 58, lion: 58 }[m.k] ?? -40, -40, twoK) });
        const rk = p(t, enterAt[m.k] + 0.45, 0.7, easeOut);
        set(m.ripple, { cx: q.x, cy: q.y, r: 12 + 50 * rk, opacity: rk > 0 && rk < 1 ? (1 - rk) * 0.8 : 0 });
        // drop line + shadow on the floor once the map has depth
        const fpt = proj(MP[m.k][0] * twoK + (1 - twoK) * 0, -1.05, MP[m.k][2] * threeK, yaw, pitch, S, 960, 540, 3.0);
        set(m.drop, { x1: q.x, y1: q.y, x2: fpt.x, y2: fpt.y, opacity: 0.3 * fl * clamp(ek) * (1 - burst) });
        set(m.shadow, { cx: fpt.x, cy: fpt.y, rx: 18 * fpt.f, ry: 6 * fpt.f, opacity: 0.3 * fl * clamp(ek) * (1 - burst) });
        m.z = q.z;
      });
      // painter's order: far points first
      if (threeK > 0) mpts.slice().sort((u, v) => v.z - u.z).forEach(m => ptsLayer.appendChild(m.g));
      // cat-kitten / cat-lion links on the map
      const lkO = vis(t, T.catSit, T.third, 0.4, 0.5);
      set(linkCK, { x1: pos.cat.x, y1: pos.cat.y, x2: pos.kitten.x, y2: pos.kitten.y }); show(linkCK, lkO * p(t, T.catSit + 0.4, 0.4));
      set(linkCL, { x1: pos.cat.x, y1: pos.cat.y, x2: pos.lion.x, y2: pos.lion.y }); show(linkCL, lkO * p(t, T.inOther, 0.4));
      show(lineX, vis(t, T.pushed, T.two, 0.3, 0.4)); move(lineX, pos.dog.x, pos.dog.y - 90);
      showCounter = vis(t, T.inGpt, T.caution, 0.5, 0.6);
    }
    show(counterG, showCounter);
    move(counterG, 1540, 860);
    set(counter, { text: Math.round(2880 * p(t, T.inGpt + 0.4, 4.5, easeOut)).toLocaleString('en-US') });

    // ================= G. spread =================
    const pS = vis(t, T.noNum - 0.3, T.who - 0.1, 0.6, 0.6);
    show(SPREAD, pS);
    if (pS > 0) {
      move(SPREAD, 960, 560, 0.95);
      const hk = vis(t, T.spread, T.who, 0.6, 0.4);
      spCells.forEach((c, i) => set(c.el, { fill: c.hot && hk > 0 ? mix(valColor(c.v * 0.6), C.teal, hk * (0.6 + 0.4 * Math.sin(t * 3 + i))) : valColor(c.v * 0.6 * (1 - 0.6 * hk)) }));
      move(spLab.g, 0, -440); show(spLab.g, p(t, T.noNum + 0.4, 0.4));
    }

    // ================= H. width =================
    const pW = vis(t, T.who - 0.2, T.noGrow - 0.2, 0.6, 0.6);
    show(WID, pW);
    if (pW > 0) {
      const ph1 = 1 - p(t, T.match - 0.3, 0.6);          // designer / vector / cost
      // width value over time (in cells)
      const wobble = 12 + 8 * Math.sin((t - T.who) * 2.2) * (1 - p(t, T.width - 0.3, 0.6));
      const nW = t < T.wider ? wobble : lerp(12, 24, p(t, T.wider + 0.4, 2.2, easeIO));
      show(designer, p(t, T.people - 0.2, 0.5) * ph1); move(designer, 190, 400 + 6 * Math.sin(t * 1.5));
      const bpIn = p(t, T.people, 0.7, easeBack);
      show(BLU, clamp(bpIn * 1.5) * ph1); move(BLU, 530, 400 + (1 - bpIn) * 40, lerp(0.85, 1, bpIn));
      const knob = clamp(nW / W_MAX);
      set(bpKnob, { cx: -200 + 400 * knob }); set(bpFill, { width: 400 * knob });
      set(bpVal, { text: t < T.width ? '?' : (Math.round(nW * 120 / 64) * 64).toLocaleString('en-US') });
      show(bpStamp.g, p(t, T.choice + 0.6, 0.5));
      // the vector
      move(WCAT.g, WX0 - 70, 400); show(WCAT.g, p(t, T.who, 0.5) * ph1);
      wCells.forEach((c, i) => {
        const on = clamp(nW - i);
        set(c, { fill: on > 0 ? valColor(Math.sin(i * 1.7 + 0.5) * 0.9) : '#13202c', opacity: (0.15 + 0.85 * on) * p(t, T.who + 0.2, 0.5) * ph1, height: 32 * (0.4 + 0.6 * on), y: 400 - 16 * (0.4 + 0.6 * on) });
      });
      const bx0 = WX0, bx1 = WX0 + nW * (WCW + WGAP) - WGAP;
      set(wBrace, { d: `M ${bx0} 362 q 0 -14 14 -14 L ${(bx0 + bx1) / 2 - 12} 348 q 12 0 12 -14 q 0 14 12 14 L ${bx1 - 14} 348 q 14 0 14 14` });
      show(wBrace, p(t, T.who + 0.4, 0.5) * ph1);
      set(wBraceLab, { x: (bx0 + bx1) / 2, y: 312, text: t < T.width ? 'how many numbers?' : 'width' });
      show(wBraceLab, p(t, T.who + 0.4, 0.5) * ph1);
      // a wider vector holds more about the token
      featTags.forEach((f, i) => {
        const k = p(t, T.wider + 0.4 + i * 0.22, 0.4, easeBack);
        const fx = WX0 + 60 + (i % 5) * 160, fy = 200 + Math.floor(i / 5) * 56;
        move(f.g, fx, fy + (1 - k) * 30, Math.max(0.01, k)); show(f.g, clamp(k * 1.5) * ph1 * (i < 4 || t > T.wider + 1.5 ? 1 : 0));
      });
      // costs rise with the width
      const costK = clamp((nW - 8) / 18);
      meters.forEach((m, i) => { show(m.g, p(t, T.costs - 0.2 + i * 0.5, 0.5) * ph1); set(m.bar, { width: 380 * Math.max(0.12, costK) * p(t, T.costs - 0.2 + i * 0.5, 0.8) * (1 + 0.4 * p(t, T.again, 1.5)) / 1.4 }); });
      // ...and again in every layer
      let dl = '';
      layerRows.forEach((lr, r) => {
        const k = p(t, T.again + r * 0.25, 0.5, easeOut);
        show(lr.g, k * ph1);
        lr.nodes.forEach((n, i) => {
          const on = clamp(nW - i);
          set(n, { r: 7 * on, opacity: 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5 - r * 0.8 - i * 0.3)) });
        });
        if (r < LAYERS_N - 1 && k > 0.5) for (let i = 0; i < Math.floor(nW); i += 3) dl += `M ${WX0 + i * (WCW + WGAP) + WCW / 2} ${560 + r * 70 + 8} L ${WX0 + ((i + 5) % Math.floor(nW)) * (WCW + WGAP) + WCW / 2} ${560 + (r + 1) * 70 - 8} `;
      });
      set(layerLinks, { d: dl }); show(layerLinks, p(t, T.again + 0.8, 0.6) * ph1);
      // three real models
      const ph2 = p(t, T.match - 0.2, 0.6);
      wmRows.forEach((w, i) => {
        const at = [T.gpt2, T.oss, T.large][i];
        const k = p(t, T.match + i * 0.35, 0.6, easeBack);
        show(w.g, clamp(k * 1.4) * ph2); set(w.g, { transform: `translate(${250 + (1 - k) * -60} ${300 + i * 240})` });
        w.mb.think(t + i, 0.4 + 0.6 * vis(t, at, at + 4, 0.3, 0.8));
        const fill = p(t, at, 1.6, easeOut);
        w.cells.forEach((c, kk) => { const on = clamp(fill * w.cells.length - kk); set(c, { opacity: 0.12 + 0.88 * on, transform: `translate(0 ${(1 - on) * 10})` }); });
        show(w.num, p(t, at + 0.2, 0.4));
      });
      show(cellKey, p(t, T.gpt2 + 0.5, 0.5));
    }

    // ================= I. prompt length =================
    const pP = vis(t, T.noGrow - 0.2, T.table - 0.2, 0.6, 0.6);
    show(PL, pP);
    if (pP > 0) {
      const n = Math.round(lerp(5, 50, p(t, T.noGrow + 0.4, (T.fifty + 2) - (T.noGrow + 0.4), easeIO)));
      const sp = Math.min(70, 1500 / n);
      plCols.forEach((c, i) => {
        const x = 960 + (i - (n - 1) / 2) * sp;
        move(c, x, 330, Math.min(1, sp / 40) * 1.0);
        show(c, i < n ? 1 : 0);
      });
      set(plCount, { text: `${n} tokens → ${n} lists` });
      const lx = 960 + ((n - 1) / 2) * sp + 50;
      set(plBrace, { d: `M ${lx} ${330 + 160 - 160} q 22 0 22 22 L ${lx + 22} ${330 + 140} q 0 20 18 20 q -18 0 -18 20 L ${lx + 22} ${330 + 298} q 0 22 -22 22` });
      move(plW, lx - 20, 720); set(plW, { 'text-anchor': 'end', text: 'every list: the same width' });
      show(plBrace, p(t, T.noGrow + 1.2, 0.5)); show(plW, p(t, T.noGrow + 1.2, 0.5));
    }

    // ================= J/K. table =================
    const pT = vis(t, T.table - 0.2, T.onMap - 0.3, 0.6, 0.6);
    show(TAB, pT);
    show(idTile.g, vis(t, T.idSays - 0.3, T.how, 0.4, 0.5));
    show(outVec.g, vis(t, T.idSays + 0.8, T.how, 0.4, 0.5));
    if (pT > 0) {
      const tx = lerp(700, 520, p(t, T.how - 0.4, 1.0));
      move(TAB, tx, 0);
      set(tabTitle, { x: 360, y: 120 });
      const randK = p(t, T.random - 0.2, 0.6);
      tRows.forEach((r, i) => {
        move(r.g, 0, 190 + i * 58);
        show(r.g, p(t, T.table + i * 0.08, 0.4));
        if (r.id < 0) return;
        const vals = r.vals.map((v, j) => randK > 0 ? (hash(r.id + j * 13 + Math.floor(t * 4) * 0.37) * 2 - 1) * 0.5 * randK + v * (1 - randK) * 0.2 : v * 0.6);
        r.v.setVals(vals, clamp(p(t, T.table + 0.4, 1.4) * 1.2));
        show(r.hl, r.id === 412 ? vis(t, T.idSays + 0.3, T.how - 0.2, 0.3, 0.4) : 0);
      });
      move(idTile.g, lerp(120, tx - 270, p(t, T.idSays, 0.8)), 190 + 8 * 58);
      move(outVec.g, tx + 900, 560);
      outVec.setVals(tRows[8].vals.map(v => v * 0.6), p(t, T.idSays + 0.8, 1.2));
    }

    // ================= K–N. learned map =================
    const pL = Math.max(vis(t, T.onMap - 0.4, T.oneBank - 0.2, 0.6, 0.6), 0);
    show(LM, pL);
    show(BP, vis(t, T.eachTime - 0.5, T.context, 0.5, 0.6));
    // the sentences "bank" appears in, sliding in as the neighbours are named
    snipG.forEach(sn => {
      const j = sn.i % 3;
      const t0 = (sn.side ? T.river : T.money) + j * 0.6;
      const k = p(t, t0 - 0.2, 0.6, easeBack);
      const fl = t > T.eachTime ? Math.pow(Math.max(0, Math.sin((t - T.eachTime) * 1.6 - sn.i * 1.05)), 12) : 0;
      show(sn.g, Math.min(clamp(k * 2), 1 - p(t, T.nothing2 - 0.2, 0.6)));
      const x = lerp(-230, 250, k);
      move(sn.g, x, (sn.side ? 200 : 760) + j * 86, 1 + 0.08 * fl);
      set(sn.r, { 'stroke-width': 2 + 4 * fl, fill: fl > 0.3 ? mix('#0c1b27', C.red, 0.25 * fl) : '#0c1b27' });
    });
    if (pL > 0) {
      const cluster = p(t, T.after, 4.5, easeIO);
      const bankFocus = vis(t, T.bank - 0.4, T.context + 0.5, 0.6, 1);
      const bankSettle = p(t, T.eachTime, 18, easeOut);
      const wob = (1 - bankSettle) * 0.06;
      lpts.forEach((pt, i) => {
        let x = lerp(pt.rx, pt.x, cluster), y = lerp(pt.ry, pt.y, cluster);
        const ctxW = ['money', 'loan', 'account', 'river', 'fish', 'shore'].includes(pt.k);
        if (pt.k === 'bank') { x = lerp(pt.rx, pt.x, Math.max(cluster, bankSettle)) + wob * Math.sin(t * 7); y = lerp(pt.ry, pt.y, Math.max(cluster, bankSettle)) + wob * Math.cos(t * 9); }
        else if (ctxW && t < T.after) { x = lerp(pt.rx, pt.x, p(t, T.bank, 1.5)); y = lerp(pt.ry, pt.y, p(t, T.bank, 1.5)); }
        const q = LMAP(x + 0.01 * Math.sin(t * 0.7 + i), y + 0.01 * Math.cos(t * 0.6 + i));
        pt.q = q;
        move(pt.g, q.x, q.y);
        let o = 1;
        if (bankFocus > 0 && t < T.after) o = pt.k === 'bank' ? 1 : ctxW ? p(t, ctxW && ['money', 'loan', 'account'].includes(pt.k) ? T.money : T.river, 0.5) : 1 - 0.8 * bankFocus;
        const hlCD = (pt.k === 'cat' || pt.k === 'dog' || pt.k === 'carburetor') ? vis(t, T.onMap, T.begins, 0.3, 0.5) : 0;
        if (t < T.begins && t > T.onMap - 0.4) o = (pt.k === 'cat' || pt.k === 'dog' || pt.k === 'carburetor') ? 1 : 0.35;
        show(pt.g, o);
        set(pt.halo, { r: 22 + 14 * hlCD + 4 * Math.sin(t * 2 + i), opacity: 0.12 + 0.3 * hlCD });
        // after clustering, labels become dim (no axes / labels in the real space)
      });
      // equal distances cat–dog and cat–carburetor (random init)
      const P = k => lpts.find(q => q.k === k).q;
      const dk = vis(t, T.onMap + 0.6, T.begins, 0.4, 0.5);
      [['dog'], ['carburetor']].forEach(([k], i) => {
        const c0 = P('cat'), c1 = P(k);
        set(distL[i], { x1: c0.x, y1: c0.y, x2: c1.x, y2: c1.y }); show(distL[i], dk);
        move(distTx[i], (c0.x + c1.x) / 2, (c0.y + c1.y) / 2 - 24); show(distTx[i], dk * p(t, T.carb, 0.4));
      });
      // pulling threads
      const thO = vis(t, T.money - 0.2, T.nothing2 + 1.2, 0.5, 0.8);
      const b = P('bank');
      threads.forEach((th, i) => {
        const c = P(th.k);
        const on = p(t, i < 3 ? T.money + i * 0.6 : T.river + (i - 3) * 0.6, 0.6);
        const tug = 0.5 + 0.5 * Math.sin(t * 5 + i * 2);
        const mx = (b.x + c.x) / 2 + Math.sin(t * 3 + i) * 20 * tug, my = (b.y + c.y) / 2 + Math.cos(t * 3 + i) * 20 * tug;
        set(th.path, { d: `M ${c.x} ${c.y} Q ${mx} ${my} ${b.x} ${b.y}`, 'stroke-dasharray': t > T.nothing2 ? '4 10' : 'none' });
        show(th.path, thO * on);
      });
      // bank's links to both clusters at the end
      const blO = vis(t, T.look, T.oneBank, 0.6, 0.4);
      [['money', 'loan'], ['river', 'shore']].forEach(([k1, k2], i) => {
        const c1 = P(k1), c2 = P(k2);
        set(bankLinks[i], { d: `M ${b.x} ${b.y} Q ${(b.x + c1.x) / 2} ${(b.y + c2.y) / 2} ${(c1.x + c2.x) / 2} ${(c1.y + c2.y) / 2}` });
        show(bankLinks[i], blO);
      });
      // slow push-in while the map is discussed
      const zk = p(t, T.illus, T.oneBank - T.illus, easeIO);
      set(LM, { transform: `translate(${b.x} ${b.y}) scale(${1 + 0.18 * zk}) translate(${-b.x} ${-b.y})` });
      // traces of both uses flow into "bank"
      const fl = vis(t, T.adjBy, T.notNeat, 0.4, 0.5);
      flowDots.forEach((d, i) => {
        const pth = bankLinks[i % 2];
        const f = 1 - ((t * 0.45 + Math.floor(i / 2) / 3) % 1);
        const pt = pointOn(pth, f);
        set(d, { cx: pt.x, cy: pt.y, fill: i % 2 ? C.green : C.amber }); show(d, fl * Math.min(1, f * 5, (1 - f) * 5));
      });
      // not a neat halfway point
      const cA = ['money', 'loan', 'account'].map(P), cB = ['river', 'fish', 'shore'].map(P);
      const avg = (arr, k) => arr.reduce((s0, q) => s0 + q[k], 0) / arr.length;
      const hx = (avg(cA, 'x') + avg(cB, 'x')) / 2 - 20, hy = (avg(cA, 'y') + avg(cB, 'y')) / 2 - 30;
      const hk = vis(t, T.notNeat - 0.2, T.oneBank - 0.2, 0.5, 0.5);
      move(halfG, hx, hy, lerp(0.6, 1, p(t, T.notNeat - 0.2, 0.5, easeBack))); show(halfG, hk);
      draw(halfX, p(t, T.notNeat + 0.6, 0.4));
      // labels fade to a quieter look when "illustration only"
      const quiet = vis(t, T.illus, T.look, 0.6, 0.6);
      lpts.forEach(pt => set(pt.lab, { opacity: 1 - 0.55 * quiet }));
    }
    // backprop into bank row
    if (t > T.eachTime - 0.6 && t < T.context + 0.5) {
      bpModel.think(t, 0.8, t > T.backprop ? -1 : 1);
      bpDots.forEach((d, i) => {
        const f = ((t - T.eachTime) * 0.45 + i / bpDots.length) % 1;
        const pt = pointOn(bpPath, f);
        set(d, { cx: pt.x, cy: pt.y });
        show(d, t > T.eachTime + 0.6 ? 0.9 * Math.min(1, f * 8) : 0);
      });
      draw(bpPath, p(t, T.eachTime, 0.8));
      const nAdj = t > T.tiny ? Math.floor((t - T.tiny) * 2.2) + 1 : 0;
      set(adjCount, { text: nAdj ? `tiny adjustments: ${nAdj.toLocaleString('en-US')}` : '' });
      show(predChip.g, vis(t, T.eachTime - 0.2, T.backprop, 0.4, 0.4)); move(predChip.g, 1580, 226);
      const bb = p(t, T.backprop - 0.2, 0.6, easeBack);
      show(bpBadge.g, clamp(bb * 2)); move(bpBadge.g, 1480, 230, lerp(0.5, 1, bb));
      const bv = BANKV.map((v, j) => v * 0.6 + 0.25 * Math.sin(t * 2.2 + j * 1.3) * (t > T.rows ? 1 : 0.3));
      bankRow.setVals(bv, 1);
      set(bankRow.g, { transform: `translate(1240 860) scale(${1 + 0.04 * Math.sin(t * 6) * (t > T.rows ? 1 : 0)})` });
    }
    show(quote, vis(t, T.linguist - 0.2, T.illus, 0.6, 0.6));
    show(illus.g, vis(t, T.illus, T.look, 0.5, 0.5)); move(illus.g, 960, 980);

    // ================= O. two sentences, one row =================
    const pO = vis(t, T.oneBank - 0.3, T.next + 0.2, 0.6, 0.6);
    show(TWO, pO);
    if (pO > 0) {
      move(tblMini, 960, 300, 0.9);
      const ax = rowX(sentA, 480, 14), bx = rowX(sentB, 1440, 14);
      sentA.forEach((s, i) => { move(s.g, ax[i], 560); show(s.g, p(t, T.whether + i * 0.2, 0.4)); });
      sentB.forEach((s, i) => { move(s.g, bx[i], 560); show(s.g, p(t, T.whether + 1.4 + i * 0.2, 0.4)); });
      const pullA = p(t, T.whether + 2.6, 1.2, easeOut), pullB = p(t, T.whether + 3.2, 1.2, easeOut);
      move(vA.g, lerp(960, 480, pullA), lerp(300, 720, pullA), lerp(0.6, 1, pullA)); show(vA.g, pullA); vA.setVals(BANKV);
      move(vB.g, lerp(960, 1440, pullB), lerp(300, 720, pullB), lerp(0.6, 1, pullB)); show(vB.g, pullB); vB.setVals(BANKV);
      set(tblRowHL, { opacity: 0.4 + 0.6 * vis(t, T.whether + 2.4, T.next) });
      show(eqSign, p(t, T.same, 0.5)); move(eqSign, 960, 720);
      show(qMark, p(t, T.cant2 + 0.5, 0.5));
    }

    // ================= P. transformer separates =================
    const pP2 = vis(t, T.next - 0.2, T.short - 0.2, 0.6, 0.6);
    show(TR, pP2);
    if (pP2 > 0) {
      move(trBox, 960, 500);
      trLayers.forEach((L, i) => set(L, { fill: mix('#2a1d45', C.violet, 0.5 + 0.5 * Math.sin(t * 5 - i)) }));
      set(trGlow, { opacity: 0.1 + 0.1 * Math.sin(t * 3) });
      const go = p(t, T.next + 2.0, 3.5, easeIO);
      const outK = p(t, T.next + 5.8, 3.0, easeIO);
      const ya = t < T.next + 5.8 ? lerp(860, 520, go) : lerp(520, 200, outK);
      const xa = t < T.next + 5.8 ? lerp(520, 860, go) : lerp(860, 420, outK);
      const xb = t < T.next + 5.8 ? lerp(1400, 1060, go) : lerp(1060, 1500, outK);
      move(vA2.g, xa, ya, lerp(1, 0.55, go) * lerp(1, 1.8, outK)); move(vB2.g, xb, ya, lerp(1, 0.55, go) * lerp(1, 1.8, outK));
      const mixK = p(t, T.differ, 2.4);
      vA2.setVals(BANKV.map((v, j) => lerp(v, RIV[j], Math.max(outK, mixK)))); vB2.setVals(BANKV.map((v, j) => lerp(v, MON[j], Math.max(outK, mixK))));
      move(ctxA.g, xa, ya + 70); move(ctxB.g, xb, ya + 70);
      show(ctxA.g, 1 - go + outK); show(ctxB.g, 1 - go + outK);
      const mk = p(t, T.differ - 0.3, 0.6, easeBack), dk = p(t, T.differ + 0.6, 3.0, easeIO);
      move(MM, 960, 880, lerp(0.7, 1, mk)); show(MM, clamp(mk * 2));
      mmDots.forEach((d, i) => {
        const x = lerp(0, i ? 170 : -170, dk) + Math.sin(t * 2 + i) * 4, y = Math.cos(t * 1.7 + i) * 4;
        move(d, x, y); set(mmTrail[i], { x2: x, y2: y });
      });
      show(mmLab, p(t, T.differ + 2.5, 0.5));
    }

    // ================= Q. summary =================
    const pQ = p(t, T.short - 0.2, 0.6);
    show(SUM, pQ);
    if (pQ > 0) {
      move(sumTab, 480, 540, lerp(0.8, 1, p(t, T.tableGives - 0.2, 0.6, easeBack)));
      move(sumTr, 1340, 540, lerp(0.8, 1, p(t, T.then - 0.2, 0.6, easeBack)));
      show(sumTr, p(t, T.then - 0.4, 0.6));
      draw(sumArrow, p(t, T.then - 0.6, 0.6));
      sumOuts.forEach((v, i) => show(v.g, p(t, T.then + 1 + i * 0.6, 0.5)));
      // "adjusted through training examples": corrections stream into the row
      const adj = vis(t, T.tableGives + 1.2, T.then - 0.4, 0.5, 0.5);
      sumRow.setVals(BANKV.slice(0, 10).map((v, j) => v + 0.25 * adj * Math.sin(t * 2.4 + j)));
      sumDots.forEach((d, i) => {
        const f = ((t * 0.5 + i / sumDots.length) % 1);
        set(d, { cx: lerp(80, 330, f), cy: 540 + Math.sin(f * Math.PI * 2 + i) * 120 * (1 - f) });
        show(d, adj * Math.min(1, f * 5, (1 - f) * 5));
      });
      sumCtx.forEach((c, i) => { const k = p(t, T.tableGives + 1.0 + i * 0.4, 0.5, easeBack); show(c.g, clamp(k * 2) * (1 - p(t, T.then - 0.4, 0.5))); move(c.g, 480 + (i - 1) * 260, 320 - (i % 2) * 50, lerp(0.6, 1, k)); });
    }
  };
}
