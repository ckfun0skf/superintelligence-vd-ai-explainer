// Section 5 — The Transformer: letting tokens look at each other.
import { el, set, show, move, g, txt, rect, draw, pointOn, neuron, p, pl, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, fmt, C } from './engine.js';
import { tile, rowX, vecStrip, vecVals, valColor, weightGrid, scoreBars, icon, pill, proj, TILE, Q, K, V, textW } from './kit.js';

const SENT = ['The', 'cat', 'was', 'tired', ',', 'so', 'it', 'slept', '.'];
const IT = 6;
const ATT = [0.03, 0.65, 0.02, 0.25, 0.01, 0.02, 0.02]; // illustrative attention of "it"
const X5 = [0.8, -0.3, 0.5, 0.1, -0.6];
const matW = (seed) => Array.from({ length: 5 }, (_, r) => [0, 1].map(c => +(hash(seed * 7.7 + r * 3.1 + c * 1.3) * 2 - 1).toFixed(1)));
const mul = (x, W) => [0, 1].map(c => x.reduce((s, v, r) => s + v * W[r][c], 0));

/** A labelled 2-number vector with values written in the cells. */
function vec2(parent, color, label) {
  const gg = g(parent);
  const fr = rect(gg, -70, -30, 140, 60, { r: 12, fill: mix('#0a141d', color, 0.18), stroke: color, sw: 3 });
  const n = [0, 1].map(i => txt(gg, -32 + i * 64, 2, '', { size: 24, weight: 800, mono: true, fill: '#fff' }));
  const lab = txt(gg, 0, -52, label, { size: 26, weight: 800, fill: color });
  return { g: gg, n, lab, setVals(v) { n.forEach((e, i) => set(e, { text: fmt(v[i], 1) })); } };
}

export function createS5(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    main: a('A Transformer is the main'), takes: a('It takes the row'), updates: a('updates each one'), key: a('The key step'), attention: a('called attention'),
    take: a('Take the sentence'), sent: a('"The cat was tired'), when: a('When the model updates'), lookBack: a('look back at "cat"'), lets: a('Attention lets each'), howMuch: a('and how much'),
    toDo: a('To do this'), three: a('three learned sets'), called: a('They are called the Query'),
    library: a('Think of it, loosely'), qIs: a('The Query is what'), kIs: a('The Key is what'), spine: a("the label on a book's"), vIs: a('The Value is the information'),
    only: a("But that's only"), nobody: a('Nobody writes'), shrink: a("Let's shrink"), imagine: a('Imagine each token'), twoHeads: a('two attention heads'),
    inEach: a('In each head'), grids: a('three small grids'), outCome: a('Out come three'), thatsQ: a("that's the Query"), second: a('The second head'),
    just: a('So Query, Key and Value are just'), mean: a('What they come to'),
    compares: a('The model compares'), every: a('with the Key of every'), multiplying: a('by multiplying their'), score: a('and gets a score'), higher: a('Higher scores mean'),
    pct: a('Those scores are turned'), imagine65: a('Here, imagine sixty-five'), blended: a('Then the Values are blended'), result: a('The result is a new vector'), keepTrack: a('That can help the model'), rarely: a('Real attention patterns'),
    many: a('A real model does this with many'), eachHead: a('Each of these "attention heads"'), different: a('different kinds of relationships'),
    tinyEx: a('In our tiny example, each head'), join: a('The two results join'), mapsBack: a('maps them back to five'), combined: a('Their combined result'),
    twoMore: a('Two more details'), onlyLooks: a('Each token only looks'), never: a('never ahead'), matters: a('That matters, because'), cheating: a('would be cheating'),
    position: a('And the model is also told'), dogBites: a('"dog bites man"'), manBites: a('"man bites dog"'),
    after: a('After attention, each'), mixes: a('Attention mixes information'), processes: a('this step processes'), together: a('Together they make'),
    stacked: a('Then the blocks are stacked'), twentyFour: a('has twenty-four'), refines: a('Each block refines'), bank: a('This is where the two copies'), riverside: a('one clearly means'),
    finally: a('Finally, the vector'), compared: a('is compared against'), vocab: a('against every token in the vocabulary'), producing: a('producing a score'), scores: a("Those scores are the model's"),
    end: cue.duration,
  };

  // ---------- shared sentence row ----------
  const ROW = g(root);
  const rowTiles = SENT.map((w, i) => tile(ROW, w, { ci: i, size: 40 }));
  const beams = SENT.map((_, i) => el('path', { d: '', fill: 'none', stroke: C.teal, 'stroke-linecap': 'round' }, ROW));
  const allBeams = []; // faint beams from every token
  for (let i = 1; i < SENT.length; i++) for (let j = 0; j < i; j++) allBeams.push({ i, j, el: el('path', { d: '', fill: 'none', stroke: TILE[i % 8], 'stroke-width': 2 }, ROW) });
  const curtain = rect(ROW, 0, -60, 10, 140, { r: 18, fill: '#05090f', stroke: '#2b4559', sw: 2, attrs: { opacity: 0.85 } });
  const posBadges = SENT.map((_, i) => pill(ROW, String(i + 1), { size: 22, color: C.amber, mono: true }));

  // ---------- A. tower of blocks ----------
  const TOWER = g(root);
  const blocks = Array.from({ length: 6 }, (_, i) => {
    const gg = g(TOWER);
    el('path', { d: 'M -300 0 L 0 -60 L 300 0 L 0 60 Z', fill: '#140e22', stroke: C.violet, 'stroke-width': 3 }, gg);
    el('path', { d: 'M -300 0 L -300 34 L 0 94 L 0 60 Z', fill: '#1d1430', stroke: C.violet, 'stroke-width': 2 }, gg);
    el('path', { d: 'M 300 0 L 300 34 L 0 94 L 0 60 Z', fill: '#251a3d', stroke: C.violet, 'stroke-width': 2 }, gg);
    const glow = el('path', { d: 'M -300 0 L 0 -60 L 300 0 L 0 60 Z', fill: C.violet, opacity: 0 }, gg);
    move(gg, 960, 860 - i * 112);
    return { g: gg, glow };
  });
  const attnLab = pill(TOWER, 'attention', { size: 30, color: C.teal, weight: 800 });
  const towerVecs = Array.from({ length: 5 }, (_, i) => vecStrip(TOWER, 6, { vert: true, cw: 26, ch: 20, gap: 3 }));

  // ---------- C. split into Q/K/V ----------
  const SPLIT = g(root);
  const itVec = vecStrip(SPLIT, 8, { vert: true, cw: 40, ch: 34, gap: 4 });
  const itLab = tile(SPLIT, 'it', { size: 40, ci: IT });
  const sGrids = [Q, K, V].map((c, i) => weightGrid(SPLIT, 8, 4, 11 + i, { cs: 24, stroke: c }));
  const sOuts = [Q, K, V].map(c => vecStrip(SPLIT, 4, { vert: true, cw: 40, ch: 34, gap: 4, stroke: c }));
  const sLabs = ['Query', 'Key', 'Value'].map((s, i) => txt(SPLIT, 0, 0, s, { size: 36, weight: 800, fill: [Q, K, V][i] }));
  const sPaths = [0, 1, 2].map(i => el('path', { d: '', fill: 'none', stroke: [Q, K, V][i], 'stroke-width': 4, opacity: 0.7 }, SPLIT));

  // ---------- D. library ----------
  const LIB = g(root);
  const shelfLine = el('rect', { x: 250, y: 640, width: 1100, height: 14, fill: '#6b5a2e', rx: 4 }, LIB);
  const books = SENT.slice(0, IT).map((w, i) => {
    const gg = g(LIB);
    const h = 230 + hash(i) * 60;
    rect(gg, -60, -h, 120, h, { r: 8, fill: mix('#1a2633', TILE[i % 8], 0.35), stroke: TILE[i % 8], sw: 3 });
    const tag = g(gg);
    rect(tag, -46, -h + 26, 92, 54, { r: 8, fill: '#0c1925', stroke: K, sw: 3 });
    txt(tag, 0, -h + 54, w, { size: 26, weight: 800, fill: K });
    const page = g(gg);
    rect(page, -40, -100, 80, 70, { r: 6, fill: '#efe7d2', stroke: V, sw: 3 });
    for (let k = 0; k < 3; k++) el('line', { x1: -28, y1: -84 + k * 18, x2: 28, y2: -84 + k * 18, stroke: '#7c6fa0', 'stroke-width': 4 }, page);
    move(gg, 330 + i * 165, 640);
    return { g: gg, tag, page };
  });
  const reader = g(LIB);
  tile(reader, 'it', { size: 48, ci: IT });
  const qCard = g(reader);
  rect(qCard, -110, -200, 220, 110, { r: 16, fill: '#221a06', stroke: Q, sw: 4 });
  const qIcon = icon(qCard, 'search', 0.6, Q); move(qIcon, -50, -146, 0.6);
  txt(qCard, 30, -146, '?', { size: 60, weight: 800, fill: Q });
  const libStamp = g(root);
  rect(libStamp, -260, -70, 520, 140, { r: 18, fill: 'none', stroke: C.red, sw: 8 });
  txt(libStamp, 0, 4, 'ONLY AN ANALOGY', { size: 52, weight: 800, fill: C.red, ls: '0.08em' });

  // ---------- F. tiny worked example ----------
  const TINY = g(root);
  const xStrip = vecStrip(TINY, 5, { vert: true, cw: 70, ch: 56, gap: 6, numbers: true, numSize: 22 });
  const xLab = tile(TINY, 'it', { size: 36, ci: IT });
  const HEADS = [0, 1].map(h => {
    const gg = g(TINY);
    const lane = rect(gg, -40, -190, 1300, 380, { r: 30, fill: '#0b1520', stroke: '#2b4559', sw: 2 });
    const name = txt(gg, 20, -150, `head ${h + 1}`, { size: 30, weight: 800, fill: C.dim, anchor: 'start' });
    const Ws = [Q, K, V].map((c, i) => matW(h * 10 + i + 1));
    const grids = [Q, K, V].map((c, i) => {
      const wg = g(gg);
      rect(wg, -62, -150, 124, 300, { r: 12, fill: '#0a141d', stroke: c, sw: 3 });
      const cells = Ws[i].map((row, r) => row.map((v, cc) => {
        const ce = rect(wg, -52 + cc * 54, -140 + r * 57, 50, 52, { r: 6, fill: valColor(v), stroke: 'none' });
        const tx = txt(wg, -27 + cc * 54, -112 + r * 57, fmt(v, 1), { size: 18, weight: 700, mono: true, fill: '#fff' });
        return { ce, tx, v };
      }));
      move(wg, 240 + i * 360, 0);
      return { g: wg, cells };
    });
    const outs = [Q, K, V].map((c, i) => { const v = vec2(gg, c, ['Query', 'Key', 'Value'][i]); move(v.g, 400 + i * 360, 0); return v; });
    const arrows = [0, 1, 2].map(i => el('path', { d: `M ${306 + i * 360} 0 L ${322 + i * 360} 0`, stroke: C.dim, 'stroke-width': 4 }, gg));
    const vals = Ws.map(W => mul(X5, W));
    return { g: gg, grids, outs, vals, lane, name };
  });
  const feedLines = [0, 1].map(h => [0, 1, 2].map(i => el('path', { d: '', fill: 'none', stroke: [Q, K, V][i], 'stroke-width': 3, opacity: 0.55 }, TINY)));
  const feedDots = [0, 1].map(h => [0, 1, 2].map(i => Array.from({ length: 3 }, () => el('circle', { r: 8, fill: [Q, K, V][i], filter: 'url(#glow)' }, TINY))));
  const trainTag = pill(TINY, '↺  values set by training', { size: 26, color: C.red, weight: 800 });
  // ---------- shrink: a real token vector and many heads collapse to the toy ----------
  const SHR = g(root);
  const bigCells = Array.from({ length: 48 }, (_, i) => rect(SHR, -35, 0, 70, 12, { r: 3, fill: valColor(hash(i * 2.7) * 2 - 1), stroke: 'none' }));
  const bigLab = txt(SHR, 0, 0, 'real token: 2,880 numbers', { size: 30, weight: 800, fill: C.ink });
  const headSq = Array.from({ length: 48 }, (_, i) => rect(SHR, -22, -22, 44, 44, { r: 8, fill: i < 2 ? '#0b1520' : '#0b1520', stroke: i < 2 ? C.violet : '#3b4f63', sw: 3, attrs: { 'vector-effect': 'non-scaling-stroke' } }));
  const headLab = txt(SHR, 0, 0, 'many attention heads', { size: 30, weight: 800, fill: C.violet });

  // ---------- G. scores, percentages, blending ----------
  const ATTG = g(root);
  const kVecs = SENT.slice(0, IT + 1).map((_, i) => { const v = vec2(ATTG, K, ''); return v; });
  const vVecs = SENT.slice(0, IT + 1).map((_, i) => { const v = vec2(ATTG, V, ''); return v; });
  const qVec = vec2(ATTG, Q, 'Query of “it”');
  const scoreBarsG = SENT.slice(0, IT + 1).map(() => rect(ATTG, 0, 0, 60, 0, { r: 8, fill: C.teal, stroke: 'none' }));
  const scoreTx = SENT.slice(0, IT + 1).map(() => txt(ATTG, 0, 0, '', { size: 24, weight: 800, fill: C.teal, mono: true }));
  const dotG = g(ATTG);
  const dotTx = txt(dotG, 0, 0, '', { size: 34, weight: 800, mono: true, fill: C.ink });
  const pie = g(ATTG);
  const pieSlices = SENT.slice(0, IT + 1).map((_, i) => el('path', { d: '', fill: TILE[i % 8], stroke: '#07101a', 'stroke-width': 3 }, pie));
  const pieLabs = [txt(pie, 0, 0, 'cat 65%', { size: 30, weight: 800, fill: TILE[1] }), txt(pie, 0, 0, 'tired 25%', { size: 30, weight: 800, fill: TILE[3] })];
  const flowDots = SENT.slice(0, IT).map(() => el('circle', { r: 10, fill: V, filter: 'url(#glow)' }, ATTG));
  const newIt = vecStrip(ATTG, 5, { vert: false, cw: 46, ch: 46, gap: 4 });
  const newItLab = txt(ATTG, 0, 0, 'new vector for “it”', { size: 28, weight: 700, fill: C.ink });

  // ---------- H. many heads + combine ----------
  const MH = g(root);
  const headPanels = Array.from({ length: 6 }, (_, h) => {
    const gg = g(MH);
    rect(gg, -270, -100, 540, 200, { r: 20, fill: '#0b1520', stroke: '#2b4559', sw: 2 });
    txt(gg, -250, -76, `head ${h + 1}`, { size: 20, weight: 800, fill: C.dim, anchor: 'start' });
    const dots = SENT.map((_, i) => { const d = el('circle', { cx: -220 + i * 55, cy: 60, r: 9, fill: TILE[i % 8] }, gg); return d; });
    const arcs = [];
    for (let i = 1; i < SENT.length; i++) {
      const j = Math.floor(hash(h * 13 + i * 3) * i);
      const j2 = h === 0 ? (i === IT ? 1 : i - 1) : h === 1 ? i - 1 : h === 2 ? 0 : j;
      const x1 = -220 + i * 55, x2 = -220 + j2 * 55;
      arcs.push(el('path', { d: `M ${x1} 50 Q ${(x1 + x2) / 2} ${50 - 30 - Math.abs(x1 - x2) * 0.35} ${x2} 50`, fill: 'none', stroke: TILE[(h + 2) % 8], 'stroke-width': 3, opacity: 0.8 }, gg));
    }
    return { g: gg, arcs };
  });
  const COMB = g(root);
  const h1o = vec2(COMB, C.teal, 'head 1'), h2o = vec2(COMB, C.violet, 'head 2');
  h1o.setVals(mul(X5, matW(3))); h2o.setVals(mul(X5, matW(13)));
  const joined = vecStrip(COMB, 4, { cw: 56, ch: 56, gap: 4 });
  const outGrid = weightGrid(COMB, 4, 5, 77, { cs: 30 });
  const back5 = vecStrip(COMB, 5, { cw: 56, ch: 56, gap: 4 });
  const plusTx = txt(COMB, 0, 0, '+', { size: 60, weight: 800, fill: C.ink });
  const tokVec5 = vecStrip(COMB, 5, { cw: 56, ch: 56, gap: 4 });
  const combLabs = ['joined: 4 numbers', 'output weights', 'back to 5', 'token\'s vector, updated'].map(s => txt(COMB, 0, 0, s, { size: 24, weight: 700, fill: C.dim }));

  // ---------- I. dog bites man ----------
  const DBM = g(root);
  const dbm = ['dog', 'bites', 'man'].map((w, i) => tile(DBM, w, { size: 44, color: [C.teal, C.amber, C.cyan][i] }));
  const dbmPos = [1, 2, 3].map(n => pill(DBM, String(n), { size: 24, color: C.amber, mono: true }));

  // ---------- J. inside one block ----------
  const BLK = g(root);
  const blkFrame = rect(BLK, -820, -330, 1640, 660, { r: 36, fill: '#0e0a1a', stroke: C.violet, sw: 4 });
  const blkTitle = txt(BLK, 0, -290, 'one Transformer block', { size: 34, weight: 800, fill: C.violet });
  const stA = g(BLK), stF = g(BLK);
  rect(stA, -760, -230, 700, 460, { r: 26, fill: '#0b1520', stroke: C.teal, sw: 3 });
  txt(stA, -410, -190, 'attention', { size: 32, weight: 800, fill: C.teal });
  txt(stA, -410, 190, 'mixes information between tokens', { size: 24, weight: 600, fill: C.dim });
  const aDots = SENT.map((_, i) => { const d = el('circle', { cx: -700 + i * 72, cy: 60, r: 14, fill: TILE[i % 8] }, stA); return d; });
  const aArcs = [];
  for (let i = 1; i < SENT.length; i++) for (let j = 0; j < i; j += 2) aArcs.push(el('path', { d: `M ${-700 + i * 72} 44 Q ${-700 + (i + j) * 36} ${-40 - (i - j) * 14} ${-700 + j * 72} 44`, fill: 'none', stroke: C.teal, 'stroke-width': 2, opacity: 0.5 }, stA));
  rect(stF, 60, -230, 700, 460, { r: 26, fill: '#0b1520', stroke: C.amber, sw: 3 });
  txt(stF, 410, -190, 'feed-forward', { size: 32, weight: 800, fill: C.amber });
  txt(stF, 410, 190, 'processes each token further', { size: 24, weight: 600, fill: C.dim });
  const ffNodes = [];
  [[-1, 0, 1], [-1.5, -0.5, 0.5, 1.5], [-1, 0, 1]].forEach((col, ci) => col.forEach(y => { const n = neuron(stF, 24, { symbol: '', color: C.amber }); move(n.g, 260 + ci * 150, y * 70); ffNodes.push({ n, ci, y }); }));
  const ffIn = [-1, 0, 1].map((y, i) => txt(stF, 222, y * 70 + 2, '', { size: 24, weight: 700, mono: true, fill: C.cyan, anchor: 'end' }));
  const ffOut = [-1, 0, 1].map((y, i) => txt(stF, 598, y * 70 + 2, '', { size: 24, weight: 700, mono: true, fill: C.amber, anchor: 'start' }));
  const ffLinks = [];
  ffNodes.forEach(a1 => ffNodes.forEach(b1 => { if (b1.ci === a1.ci + 1) ffLinks.push(el('line', { x1: 260 + a1.ci * 150, y1: a1.y * 70, x2: 260 + b1.ci * 150, y2: b1.y * 70, stroke: C.amber, 'stroke-width': 2, opacity: 0.35 }, stF)); }));
  const blkArrow = el('path', { d: 'M -50 0 L 50 0 M 30 -16 L 52 0 L 30 16', fill: 'none', stroke: C.dim, 'stroke-width': 6, 'stroke-linecap': 'round' }, BLK);

  // ---------- K. stack of 24 ----------
  const STK = g(root);
  const slabs = Array.from({ length: 24 }, (_, i) => {
    const gg = g(STK);
    el('path', { d: 'M -240 0 L 0 -40 L 240 0 L 0 40 Z', fill: '#140e22', stroke: C.violet, 'stroke-width': 2 }, gg);
    el('path', { d: 'M -240 0 L -240 10 L 0 50 L 0 40 Z M 240 0 L 240 10 L 0 50 L 0 40 Z', fill: '#221838', stroke: 'none' }, gg);
    const gl = el('path', { d: 'M -240 0 L 0 -40 L 240 0 L 0 40 Z', fill: C.violet, opacity: 0 }, gg);
    move(gg, 760, 960 - i * 34);
    return { g: gg, gl };
  });
  const stkCount = txt(STK, 760, 120, '', { size: 48, weight: 800, fill: C.violet, mono: true });
  const bankA = pill(STK, 'bank · river', { size: 26, color: C.green }), bankB = pill(STK, 'bank · money', { size: 26, color: C.amber });
  const mini = g(STK);
  rect(mini, -260, -220, 520, 440, { r: 26, fill: '#0b1520', stroke: '#2b4559', sw: 2 });
  const cl1 = el('circle', { cx: -130, cy: -100, r: 70, fill: C.green, opacity: 0.12 }, mini);
  txt(mini, -130, -190, 'river words', { size: 24, weight: 700, fill: C.green });
  const cl2 = el('circle', { cx: 130, cy: 110, r: 70, fill: C.amber, opacity: 0.12 }, mini);
  txt(mini, 130, 200, 'money words', { size: 24, weight: 700, fill: C.amber });
  const mA = el('circle', { r: 14, fill: C.green }, mini), mB = el('circle', { r: 14, fill: C.amber }, mini);
  const trailA = el('path', { d: '', fill: 'none', stroke: C.green, 'stroke-width': 3, 'stroke-dasharray': '4 6' }, mini);
  const trailB = el('path', { d: '', fill: 'none', stroke: C.amber, 'stroke-width': 3, 'stroke-dasharray': '4 6' }, mini);

  // ---------- L. final scores: the output layer as a neural network ----------
  const FIN = g(root);
  const finRow = ['The', 'cat', 'sat', 'on', 'the'].map((w, i) => tile(FIN, w, { size: 34, ci: i }));
  const IN_V = [0.8, -0.3, 0.5, 0.1, -0.6, 0.9, null, 0.4];
  const OUT = [
    { w: 'a', s: 1.2, pc: '0.3%' }, { w: 'cat', s: 0.4, pc: '0.1%' }, { w: 'mat', s: 7.1, pc: '62%' }, { w: 'sofa', s: 6.0, pc: '21%' },
    { w: 'floor', s: 5.2, pc: '9%' }, { w: 'roof', s: 4.3, pc: '4%' }, null, { w: 'zebra', s: -3.0, pc: '0%' },
  ];
  const NX0 = 640, NX1 = 1160, NY = i => 200 + i * 82;
  const finLinks = [];
  IN_V.forEach((v, i) => OUT.forEach((o, j) => {
    if (v === null || o === null) return;
    const wv = hash(i * 9.1 + j * 3.7) * 2 - 1;
    finLinks.push({ path: el('path', { d: `M ${NX0 + 24} ${NY(i)} C ${NX0 + 240} ${NY(i)} ${NX1 - 240} ${NY(j)} ${NX1 - 24} ${NY(j)}`, fill: 'none', stroke: wv > 0 ? C.amber : '#3b82f6', 'stroke-width': 1.5 + Math.abs(wv) * 2, opacity: 0.35 }, FIN), i, j, wv });
  }));
  const finPulses = finLinks.filter((_, k) => k % 3 === 0).map(l => ({ l, d: el('circle', { r: 6, fill: C.teal, filter: 'url(#glow)' }, FIN) }));
  const inNodes = IN_V.map((v, i) => {
    if (v === null) return { g: txt(FIN, NX0, NY(i) + 4, '⋮', { size: 46, weight: 800, fill: C.dim }), dots: true };
    const n = neuron(FIN, 22, { color: C.cyan }); move(n.g, NX0, NY(i));
    const num = txt(FIN, NX0 - 44, NY(i) + 2, fmt(v, 1), { size: 26, weight: 700, mono: true, fill: valColor(v) === '#13202c' ? C.ink : C.cyan, anchor: 'end' });
    return { ...n, num };
  });
  const outNodes = OUT.map((o, j) => {
    if (o === null) return { g: txt(FIN, NX1, NY(j) + 4, '⋮', { size: 46, weight: 800, fill: C.dim }), dots: true };
    const n = neuron(FIN, 22, { color: C.teal }); move(n.g, NX1, NY(j));
    const word = tile(FIN, o.w, { size: 26, mono: true, color: C.teal }); move(word.g, NX1 + 48 + word.w / 2, NY(j));
    const bar = rect(FIN, NX1 + 150, NY(j) - 14, 0, 28, { r: 8, fill: C.teal, stroke: 'none' });
    const sc = txt(FIN, NX1 + 166, NY(j) + 2, '', { size: 26, weight: 800, mono: true, fill: C.ink, anchor: 'start' });
    return { ...n, word, bar, sc, o };
  });
  const inLab = txt(FIN, NX0, 110, 'input', { size: 30, weight: 800, fill: C.cyan, ls: '0.1em' });
  const inCount = txt(FIN, NX0, 150, '', { size: 26, weight: 700, fill: C.dim });
  const outLab = txt(FIN, NX1 + 120, 110, 'output', { size: 30, weight: 800, fill: C.teal, ls: '0.1em' });
  const outCount = txt(FIN, NX1 + 120, 150, '', { size: 26, weight: 700, fill: C.dim });
  const finLift = el('path', { d: '', fill: 'none', stroke: C.cyan, 'stroke-width': 4, 'stroke-dasharray': '6 8', opacity: 0.7 }, FIN);
  const finSlot = pill(FIN, '← next token', { size: 26, color: C.teal });

  return function update(t) {
    // ================= A. tower =================
    const pA = vis(t, 0, T.take - 0.2, 0.5, 0.6);
    show(TOWER, pA);
    if (pA > 0) {
      const att = p(t, T.key, 0.8);
      blocks.forEach((b, i) => {
        const wave = 0.5 + 0.5 * Math.sin(t * 4 - i * 0.8);
        set(b.glow, { opacity: 0.08 + 0.18 * wave * p(t, T.takes, 1) + (i === 2 ? 0.35 * vis(t, T.key, T.take) : 0) });
        move(b.g, 960 + (i === 2 ? 0 : 0), 860 - i * 112 - (i > 2 ? 40 * att : 0) + (i === 2 ? 0 : 0), 1);
      });
      show(attnLab.g, p(t, T.attention - 0.2, 0.5)); move(attnLab.g, 1380, 860 - 2 * 112);
      towerVecs.forEach((v, i) => {
        const k = ((t - T.takes) * 0.12 + i * 0.2) % 1;
        const on = t > T.takes ? 1 : 0;
        move(v.g, 960 - 200 + i * 100, lerp(1020, 160, k));
        show(v.g, on * clamp(Math.min(k * 6, (1 - k) * 6)) * pA);
        v.setVals(vecVals(i + 3, 6).map((x, j) => lerp(x, vecVals(i + 30, 6)[j], k)));
      });
    }

    // ================= B. row + beams (and reused later) =================
    const rowO = Math.max(vis(t, T.take - 0.2, T.toDo + 0.4, 0.5, 0.6), vis(t, T.compares - 0.6, T.many - 0.3, 0.6, 0.6), vis(t, T.twoMore - 0.2, T.dogBites, 0.5, 0.5));
    show(ROW, rowO);
    const rowY = t < T.compares - 0.8 ? 640 : t < T.many ? 520 : 600;
    const xs = rowX(rowTiles, 960, 18);
    rowTiles.forEach((tt, i) => {
      const dk = t < T.compares - 0.8 ? p(t, T.take - 0.1 + i * 0.28, 0.5, easeBack) : 1;
      move(tt.g, xs[i], rowY - (1 - dk) * 90);
      const showN = t < T.compares - 0.8 ? clamp(dk * 2) : (t < T.many ? (i <= IT ? 1 : 0.25) : 1);
      show(tt.g, showN);
      set(tt.glow, { opacity: i === IT ? 0.35 * vis(t, T.when, T.toDo) : 0 });
    });
    // "it" looks back
    const beamO = t < T.toDo ? vis(t, T.when + 0.3, T.toDo + 0.2, 0.5, 0.4) : 0;
    beams.forEach((b, j) => {
      if (j >= IT) { show(b, 0); return; }
      const x1 = xs[IT], x2 = xs[j];
      set(b, { d: `M ${x1} ${rowY - 44} Q ${(x1 + x2) / 2} ${rowY - 120 - (x1 - x2) * 0.35} ${x2} ${rowY - 44}`, 'stroke-width': 2 + 18 * ATT[j], opacity: 0.25 + 0.75 * ATT[j] });
      draw(b, p(t, T.when + 0.6 + (IT - j) * 0.15, 0.6));
      show(b, beamO * (j === 1 ? 1 : lerp(1, 0.6, p(t, T.lookBack, 0.5))));
    });
    // every token looks back (during "lets each token decide"), and causal rule later
    const causalO = vis(t, T.onlyLooks - 0.2, T.position, 0.5, 0.5);
    const allO = Math.max(vis(t, T.lets, T.toDo, 0.4, 0.4), causalO);
    allBeams.forEach(b => {
      const x1 = xs[b.i], x2 = xs[b.j];
      set(b.el, { d: `M ${x1} ${rowY - 44} Q ${(x1 + x2) / 2} ${rowY - 80 - (x1 - x2) * 0.3} ${x2} ${rowY - 44}`, opacity: 0.35 * allO * (0.5 + 0.5 * hash(b.i * 9 + b.j)) });
    });
    // curtain over future tokens (for "it")
    const cur = vis(t, T.never - 0.2, T.position, 0.5, 0.5);
    set(curtain, { x: xs[IT + 1] - rowTiles[IT + 1].w / 2 - 14, y: rowY - 70, width: xs[8] + rowTiles[8].w / 2 - xs[IT + 1] + rowTiles[IT + 1].w / 2 + 28, height: 140 });
    show(curtain, cur * 0.9);
    posBadges.forEach((b, i) => { show(b.g, vis(t, T.position + 0.3 + i * 0.1, T.dogBites - 0.2, 0.3, 0.4)); move(b.g, xs[i], rowY + 80); });

    // ================= C. split into Q, K, V =================
    const pC = vis(t, T.toDo - 0.2, T.library - 0.2, 0.6, 0.6);
    show(SPLIT, pC);
    if (pC > 0) {
      move(itLab.g, 360, 300); move(itVec.g, 360, 560);
      itVec.setVals(vecVals(66, 8));
      [0, 1, 2].forEach(i => {
        const y = 300 + i * 260;
        move(sGrids[i].g, 900, y, 1); show(sGrids[i].g, p(t, T.three - 0.6 + i * 0.3, 0.5));
        sGrids[i].nudge(t, 0.15);
        move(sOuts[i].g, 1360, y); show(sOuts[i].g, p(t, T.three + 0.8 + i * 0.3, 0.5));
        sOuts[i].setVals(vecVals(70 + i, 4), p(t, T.three + 0.8 + i * 0.3, 0.8));
        move(sLabs[i], 1520, y); set(sLabs[i], { 'text-anchor': 'start' }); show(sLabs[i], p(t, T.called + i * 0.7, 0.4));
        set(sPaths[i], { d: `M 400 560 C 600 560 640 ${y} 830 ${y} M 970 ${y} L 1320 ${y}` });
        draw(sPaths[i], p(t, T.toDo + 1.2 + i * 0.3, 1.0));
      });
    }

    // ================= D. library =================
    const pD = vis(t, T.library - 0.2, T.shrink - 0.2, 0.6, 0.6);
    show(LIB, pD);
    if (pD > 0) {
      set(LIB, { transform: 'translate(-230 -260) scale(1.25)' });
      books.forEach((b, i) => {
        show(b.g, p(t, T.library + i * 0.12, 0.4));
        show(b.tag, p(t, T.kIs + i * 0.1, 0.4));
        show(b.page, p(t, T.vIs + i * 0.1, 0.4));
        set(b.tag, { transform: `translate(0 ${-6 * Math.sin(t * 3 + i) * vis(t, T.kIs, T.vIs)})` });
      });
      move(reader, 1580, 600 + Math.sin(t * 2) * 6);
      show(qCard, p(t, T.qIs - 0.1, 0.5));
      show(libStamp, p(t, T.only, 0.4, easeBack));
      move(libStamp, 960, 400, lerp(1.6, 1, p(t, T.only, 0.4, easeBack)), -8);
      show(LIB, pD * (1 - 0.6 * p(t, T.nobody, 0.6)));
    } else show(libStamp, 0);

    // ================= shrink =================
    const pS = vis(t, T.shrink - 0.3, T.twoHeads + 0.6, 0.5, 0.5);
    show(SHR, pS);
    if (pS > 0) {
      const sk = p(t, T.shrink + 1.3, 1.6, easeIO);
      bigCells.forEach((c, i) => {
        // a tall column of thin cells squeezes into the toy's 5 numbers
        const tgt = Math.min(4, Math.floor(i / 10));
        const x = lerp(700, 170, sk), y = lerp(200 + i * 14, 560 + (tgt - 2) * 62 - 6, sk);
        set(c, { x: x - 35, y, height: lerp(12, 12, sk) });
        show(c, p(t, T.shrink - 0.2 + i * 0.012, 0.3) * (1 - p(t, T.imagine + 0.2, 0.5)));
      });
      set(bigLab, { x: lerp(700, 170, sk), y: lerp(170, 500, sk) }); show(bigLab, p(t, T.shrink, 0.4) * (1 - sk));
      headSq.forEach((h, i) => {
        const hx = 1080 + (i % 8) * 70, hy = 260 + Math.floor(i / 8) * 70;
        const keep = i < 2;
        // the two kept heads stretch into the two head lanes
        const k2 = p(t, T.shrink + 1.6, 1.4, easeIO), k3 = p(t, T.twoHeads - 1.2, 1.0, easeIO);
        const tx = keep ? lerp(1300, 970, k3) : hx, ty = keep ? lerp(330 + i * 400, 330 + i * 400, k3) : hy;
        const s0 = keep ? lerp(1, 3, k2) : lerp(1, 0.2, k2);
        const w = keep ? lerp(44 * s0, 1300, k3) : 44 * s0, hh = keep ? lerp(44 * s0, 380, k3) : 44 * s0;
        set(h, { x: -w / 2, y: -hh / 2, width: w, height: hh, rx: keep ? lerp(8 * s0, 30, k3) : 8 * s0, transform: `translate(${lerp(hx, tx, k2)} ${lerp(hy, ty, k2)})` });
        show(h, p(t, T.shrink + i * 0.015, 0.3) * (keep ? 1 - p(t, T.twoHeads + 0.1, 0.5) : 1 - k2));
      });
      set(headLab, { x: 1325, y: 220, text: t > T.shrink + 2.4 ? 'two heads' : 'many attention heads' }); show(headLab, p(t, T.shrink + 0.3, 0.4) * (1 - p(t, T.twoHeads - 1.3, 0.4)));
    }

    // ================= F. tiny worked example =================
    const pF = vis(t, T.shrink - 0.2, T.compares - 0.6, 0.6, 0.6);
    show(TINY, pF);
    if (pF > 0) {
      const xk = p(t, T.imagine, 0.8);
      move(xLab.g, 170, 260); move(xStrip.g, 170, 560);
      xStrip.setVals(X5, xk);
      HEADS.forEach((H, h) => {
        const on = h === 0 ? p(t, T.twoHeads - 0.3, 0.6) : p(t, T.twoHeads + 0.3, 0.6);
        move(H.g, 360, 330 + h * 440 - (h === 1 ? 40 : 0));
        show(H.g, on * (h === 1 ? lerp(0.35, 1, p(t, T.second - 0.3, 0.6)) : 1));
        H.grids.forEach((gr, i) => {
          const gOn = h === 0 ? p(t, T.grids - 0.3 + i * 0.35, 0.5) : p(t, T.second + i * 0.3, 0.5);
          show(gr.g, gOn);
          gr.cells.forEach((row, r) => row.forEach(c => show(c.tx, gOn > 0.9 ? 1 : 0)));
        });
        H.outs.forEach((o, i) => {
          const oOn = h === 0 ? p(t, T.outCome + i * 0.3, 0.5) : p(t, T.second + 1.6 + i * 0.3, 0.5);
          show(o.g, oOn); o.setVals(H.vals[i]);
          show(o.lab, h === 0 ? p(t, T.thatsQ + i * 0.6, 0.4) : 1);
          set(o.g, { transform: `translate(${400 + i * 360} 0) scale(${1 + 0.12 * vis(t, T.just + i * 0.5, T.just + i * 0.5 + 1.2, 0.3, 0.4)})` });
        });
        // "shaped by training": the learned weights shimmer
        const tr = vis(t, T.mean - 0.2, T.compares - 0.6, 0.4, 0.4);
        if (tr > 0) H.grids.forEach((gr, gi) => gr.cells.forEach((row, r) => row.forEach((c, cc) => set(c.ce, { fill: valColor(c.v + tr * 0.5 * Math.sin(t * 2.6 + r * 1.3 + cc * 2.1 + gi + h * 3)) }))));
        // feed lines from x to every grid; numbers travel along them
        feedLines[h].forEach((ln, i) => {
          const gy = 330 + h * 440 - (h === 1 ? 40 : 0);
          set(ln, { d: `M 220 560 C 300 560 360 ${gy} ${360 + 240 + i * 360 - 70} ${gy}` });
          draw(ln, h === 0 ? p(t, T.inEach + i * 0.3, 0.8) : p(t, T.second + i * 0.3, 0.8));
          const flow = Math.max(h === 0 ? vis(t, T.inEach + 0.8, T.outCome + 1, 0.3, 0.4) : 0, vis(t, T.just, T.mean, 0.4, 0.4), h === 1 ? vis(t, T.second + 0.6, T.second + 3.2, 0.3, 0.4) : 0);
          feedDots[h][i].forEach((d, k) => {
            const f = ((t * 0.55 + k / 3 + i * 0.13) % 1);
            const pt = pointOn(ln, f);
            set(d, { cx: pt.x, cy: pt.y }); show(d, flow * Math.min(1, f * 6, (1 - f) * 6));
          });
        });
      });
    }

    { const tk = p(t, T.mean - 0.2, 0.6, easeBack); show(trainTag.g, clamp(tk * 2) * pF); move(trainTag.g, 1160, 960, lerp(0.6, 1, tk)); }
    // ================= G. scores → percentages → blend =================
    const pG = vis(t, T.compares - 0.6, T.many - 0.3, 0.6, 0.6);
    show(ATTG, pG);
    if (pG > 0) {
      const qv = [0.9, 0.4];
      const kv = SENT.slice(0, IT + 1).map((_, j) => j === 1 ? [0.8, 0.7] : j === 3 ? [0.6, 0.3] : [(hash(j) - 0.5) * 0.6, (hash(j + 4) - 0.5) * 0.6]);
      const sc = kv.map(k2 => qv[0] * k2[0] + qv[1] * k2[1]);
      move(qVec.g, xs[IT], 760); qVec.setVals(qv); show(qVec.g, p(t, T.compares, 0.5));
      kVecs.forEach((kk, j) => {
        move(kk.g, xs[j], 660); kk.setVals(kv[j]); set(kk.lab, { text: j === 0 ? 'Keys' : '' });
        show(kk.g, p(t, T.every + j * 0.15, 0.4) * (1 - p(t, T.blended - 0.4, 0.5)));
        set(kk.g, { transform: `translate(${xs[j]} 660) scale(0.72)` });
      });
      // the dot product written out for "cat"
      show(dotG, vis(t, T.multiplying - 0.2, T.higher + 0.5, 0.4, 0.5));
      set(dotTx, { x: 960, y: 960, text: `cat:  ${qv[0]}×${kv[1][0]}  +  ${qv[1]}×${kv[1][1]}  =  ${sc[1].toFixed(2)}` });
      // score bars above tokens
      const sk = p(t, T.score, 1.2);
      const pk = p(t, T.pct, 1.0);
      scoreBarsG.forEach((b, j) => {
        const v = lerp(Math.max(0.05, sc[j]) / 1.0, ATT[j] / 0.65, pk);
        const h = 200 * v * sk;
        set(b, { x: xs[j] - 30, y: 440 - h, height: h, fill: j === 1 ? C.teal : mix(C.teal, '#35546a', 0.5) });
        show(b, sk * (1 - p(t, T.blended - 0.2, 0.6)));
        set(scoreTx[j], { x: xs[j], y: 420 - h, text: pk > 0.5 ? `${Math.round(ATT[j] * 100)}%` : sc[j].toFixed(2) });
        show(scoreTx[j], sk * (1 - p(t, T.blended - 0.2, 0.6)));
      });
      // pie
      const pieO = vis(t, T.pct + 0.6, T.blended + 1.2, 0.6, 0.6);
      show(pie, pieO);
      move(pie, 1640, 250);
      let acc = -Math.PI / 2;
      ATT.forEach((v, j) => {
        const a0 = acc, a1 = acc + v * Math.PI * 2 * p(t, T.pct + 0.6, 1.2); acc = a1;
        const r = 120;
        set(pieSlices[j], { d: `M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z` });
      });
      move(pieLabs[0], -230, -40); move(pieLabs[1], -230, 20);
      show(pieLabs[0], p(t, T.imagine65 + 0.4, 0.4)); show(pieLabs[1], p(t, T.imagine65 + 2.4, 0.4));
      // values flow into "it"
      const bk = p(t, T.blended, 2.2);
      vVecs.forEach((vv, j) => {
        vv.setVals([hash(j + 40) - 0.5, hash(j + 50) - 0.5].map(x => x * 2));
        set(vv.lab, { text: j === 0 ? 'Values' : '' });
        set(vv.g, { transform: `translate(${xs[j]} 660) scale(0.72)` });
        show(vv.g, vis(t, T.blended - 0.4, T.result + 1, 0.5, 0.5) * (j < IT ? 1 : 0));
      });
      flowDots.forEach((d, j) => {
        const k = clamp(bk * 1.4 - j * 0.06);
        set(d, { cx: lerp(xs[j], xs[IT], easeIO(k)), cy: 660 - Math.sin(k * Math.PI) * 140, r: 6 + 26 * ATT[j] });
        show(d, k > 0 && k < 1 ? 0.9 : 0);
      });
      const nk = p(t, T.result, 1.0);
      move(newIt.g, xs[IT], 850); show(newIt.g, nk); move(newItLab, xs[IT], 920); show(newItLab, nk);
      newIt.setVals(vecVals(66, 5).map((v, j) => lerp(v, vecVals(8415, 5)[j], 0.6 * p(t, T.result + 0.6, 1.4))));
      rowTiles[IT].r && set(rowTiles[IT].r, { stroke: mix(TILE[IT], TILE[1], p(t, T.result + 0.4, 1.2)) });
      set(rowTiles[1].glow, { opacity: 0.35 * vis(t, T.keepTrack, T.rarely, 0.4, 0.4) });
    }

    // ================= H. many heads + combine =================
    const pH = vis(t, T.many - 0.3, T.tinyEx - 0.2, 0.6, 0.6);
    show(MH, pH);
    if (pH > 0) {
      headPanels.forEach((hp, h) => {
        const on = p(t, T.many + h * 0.3, 0.5);
        move(hp.g, 380 + (h % 3) * 580, 360 + Math.floor(h / 3) * 300, lerp(0.85, 1, on));
        show(hp.g, on);
        hp.arcs.forEach((ar, i) => draw(ar, p(t, T.many + 0.4 + h * 0.3 + i * 0.05, 0.6)));
      });
    }
    const pCo = vis(t, T.tinyEx - 0.2, T.twoMore - 0.2, 0.6, 0.6);
    show(COMB, pCo);
    if (pCo > 0) {
      set(COMB, { transform: `translate(${960 - 820 * 1.3} ${560 - 650 * 1.3}) scale(1.3)` });
      const hk = [p(t, T.tinyEx + 0.3, 0.6, easeBack), p(t, T.tinyEx + 0.7, 0.6, easeBack)];
      move(h1o.g, lerp(-200, 260, hk[0]), 440); move(h2o.g, lerp(-200, 260, hk[1]), 620);
      // the two heads' outputs slide into the joined strip
      const jm = p(t, T.join - 0.2, 0.9, easeIO);
      if (jm > 0 && jm < 1) { move(h1o.g, lerp(260, 640, jm), lerp(440, 540, jm), lerp(1, 0.6, jm)); move(h2o.g, lerp(260, 720, jm), lerp(620, 540, jm), lerp(1, 0.6, jm)); }
      show(h1o.g, 1 - (jm >= 1 ? 0.6 : 0)); show(h2o.g, 1 - (jm >= 1 ? 0.6 : 0));
      const jk = p(t, T.join, 1.0);
      move(joined.g, 680, 540); show(joined.g, jk);
      joined.setVals([...mul(X5, matW(3)), ...mul(X5, matW(13))].map(v => clamp(v, -1, 1)), jk);
      move(outGrid.g, 1000, 540); show(outGrid.g, p(t, T.join + 2.0, 0.6)); outGrid.nudge(t, 0.1);
      move(back5.g, 1380, 540); show(back5.g, p(t, T.mapsBack, 0.6)); back5.setVals(vecVals(505, 5), p(t, T.mapsBack, 0.8));
      move(tokVec5.g, 1380, 800); show(tokVec5.g, p(t, T.combined - 0.4, 0.6));
      tokVec5.setVals(vecVals(66, 5).map((v, j) => lerp(v, v + vecVals(505, 5)[j] * 0.5, p(t, T.combined + 0.6, 1.2))));
      move(plusTx, 1380, 680); show(plusTx, p(t, T.combined, 0.5));
      [[680, 450], [1000, 410], [1380, 450], [1380, 890]].forEach(([x, y], i) => { move(combLabs[i], x, y); show(combLabs[i], [jk, p(t, T.join + 2.0, 0.6), p(t, T.mapsBack, 0.6), p(t, T.combined, 0.6)][i]); });
    }

    // ================= I. positions: dog bites man =================
    const pI = vis(t, T.dogBites - 0.4, T.after - 0.2, 0.5, 0.6);
    show(DBM, pI);
    if (pI > 0) {
      const sw = p(t, T.manBites - 0.2, 1.0, easeIO);
      const px = [760, 960, 1160];
      const order = [lerp(px[0], px[2], sw), px[1], lerp(px[2], px[0], sw)];
      dbm.forEach((d, i) => move(d.g, order[i], 420 + (i !== 1 ? -60 * Math.sin(sw * Math.PI) * (i === 0 ? 1 : -1) : 0)));
      dbmPos.forEach((b, i) => { move(b.g, px[i], 500); });
      // the row (sentence) gives way while this plays
    }
    if (pI > 0) show(ROW, Math.min(rowO, 1 - pI));

    // ================= J. inside one block =================
    const pJ = vis(t, T.after - 0.3, T.stacked - 0.2, 0.6, 0.6);
    show(BLK, pJ);
    if (pJ > 0) {
      move(BLK, 960, 560, lerp(0.9, 1, p(t, T.after - 0.3, 0.8)));
      show(stA, 0.4 + 0.6 * Math.max(vis(t, T.after - 0.3, T.after + 1.2), vis(t, T.mixes - 0.2, T.processes, 0.3, 0.4), p(t, T.together, 0.5)));
      show(stF, 0.4 + 0.6 * Math.max(p(t, T.after + 0.8, 0.6) * (1 - p(t, T.mixes - 0.2, 0.3)), vis(t, T.processes - 0.2, T.together + 3, 0.3, 0.4)));
      aArcs.forEach((ar, i) => set(ar, { opacity: 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(t * 4 + i)) }));
      ffNodes.forEach((n, i) => set(n.n.core, { opacity: 0.6 * (0.5 + 0.5 * Math.sin(t * 5 - n.ci * 1.5 + i)) }));
      // numbers in → numbers out, like the Part 02 network
      const tok = Math.floor(Math.max(0, t - T.after) / 1.6);
      ffIn.forEach((tx, i) => set(tx, { text: fmt(hash(tok * 5.3 + i) * 2 - 1, 1) }));
      ffOut.forEach((tx, i) => set(tx, { text: fmt(hash(tok * 7.1 + i + 40) * 2 - 1, 1), opacity: clamp(((t - T.after) % 1.6) / 0.5) }));
      set(blkFrame, { 'stroke-width': 3 + 4 * p(t, T.together, 0.5) });
      show(blkTitle, p(t, T.together - 0.2, 0.5));
      draw(blkArrow, p(t, T.after + 0.6, 0.6));
    }

    // ================= K. stack of 24, bank drifts =================
    const pK = vis(t, T.stacked - 0.3, T.finally - 0.2, 0.6, 0.6);
    show(STK, pK);
    if (pK > 0) {
      const nShown = Math.round(lerp(1, 24, p(t, T.stacked, (T.twentyFour + 1.5) - T.stacked)));
      slabs.forEach((s, i) => { show(s.g, i < nShown ? 1 : 0); });
      set(stkCount, { text: `${nShown} block${nShown > 1 ? 's' : ''}`, y: 960 - nShown * 34 - 90 });
      const climb = p(t, T.bank, 9, easeIO);
      const lvl = climb * 23;
      slabs.forEach((s, i) => set(s.gl, { opacity: Math.max(0, 0.6 - Math.abs(i - lvl) * 0.25) * (t > T.bank ? 1 : 0) + 0.1 * (0.5 + 0.5 * Math.sin(t * 3 - i * 0.5)) * p(t, T.refines, 1) }));
      const yb = 960 - lvl * 34;
      move(bankA.g, 520, yb); move(bankB.g, 1000, yb);
      show(bankA.g, p(t, T.bank, 0.5)); show(bankB.g, p(t, T.bank, 0.5));
      move(mini, 1540, 540); show(mini, p(t, T.bank, 0.6));
      const ax = lerp(0, -130, climb) + 8 * Math.sin(t * 2), ay = lerp(0, -100, climb);
      const bx = lerp(0, 130, climb) + 8 * Math.cos(t * 2), by = lerp(0, 110, climb);
      set(mA, { cx: ax, cy: ay }); set(mB, { cx: bx, cy: by });
      set(trailA, { d: `M 0 0 L ${ax} ${ay}` }); set(trailB, { d: `M 0 0 L ${bx} ${by}` });
      set(cl1, { opacity: 0.12 + 0.15 * vis(t, T.riverside, T.finally) }); set(cl2, { opacity: 0.12 + 0.15 * vis(t, T.riverside, T.finally) });
    }

    // ================= L. final scores =================
    const pL = p(t, T.finally - 0.3, 0.6);
    show(FIN, pL);
    if (pL > 0) {
      const fx = rowX(finRow, 300, 10);
      finRow.forEach((f, i) => { move(f.g, fx[i], 900); });
      set(finRow[4].glow, { opacity: 0.45 * vis(t, T.finally, T.compared + 1) });
      set(finLift, { d: `M ${fx[4]} 860 C ${fx[4]} 700 ${NX0 - 160} ${NY(7)} ${NX0 - 110} ${NY(7)}` });
      show(finLift, vis(t, T.finally + 0.2, T.scores, 0.3, 0.5)); draw(finLift, p(t, T.finally + 0.2, 0.6));
      // input layer: the last token's vector, one number per node
      const inK = p(t, T.finally + 0.6, 1.4);
      inNodes.forEach((n, i) => {
        const k = clamp(inK * IN_V.length - (IN_V.length - 1 - i));
        show(n.g, k); if (n.num) { show(n.num, k); set(n.core, { opacity: 0.2 + 0.6 * Math.abs(IN_V[i]) * k }); }
      });
      show(inLab, p(t, T.finally + 0.6, 0.4));
      set(inCount, { text: `${Math.round(2880 * p(t, T.finally + 1.0, 1.6, easeOut)).toLocaleString('en-US')} numbers` });
      show(inCount, p(t, T.finally + 1.0, 0.4));
      // connections
      const linkK = p(t, T.compared, 1.2);
      finLinks.forEach((l, k) => { draw(l.path, clamp(linkK * 1.5 - (k % 7) * 0.07)); });
      // output layer: one node per vocabulary token
      const outK = p(t, T.vocab - 0.2, 1.6);
      outNodes.forEach((n, j) => {
        const k = clamp(outK * OUT.length - j);
        show(n.g, k);
        if (n.word) { show(n.word.g, k); show(n.bar, k); show(n.sc, k); }
      });
      show(outLab, p(t, T.vocab - 0.2, 0.4));
      set(outCount, { text: `${Math.round(201088 * p(t, T.vocab + 0.2, 2.2, easeOut)).toLocaleString('en-US')} tokens` });
      show(outCount, p(t, T.vocab + 0.2, 0.4));
      // signal flows, scores appear
      const flow = vis(t, T.producing - 0.6, T.scores + 1.5, 0.3, 0.6);
      finPulses.forEach(({ l, d }, k) => {
        const f = ((t - T.producing) * 0.9 + hash(k) ) % 1;
        const pt = pointOn(l.path, f < 0 ? f + 1 : f);
        set(d, { cx: pt.x, cy: pt.y }); show(d, flow * 0.9);
      });
      const scK = p(t, T.producing + 0.3, 1.0);
      const pcK = p(t, T.scores, 0.8);
      outNodes.forEach(n => {
        if (!n.o) return;
        const raw = n.o.s;
        set(n.sc, { text: scK <= 0 ? '' : pcK < 0.5 ? (raw >= 0 ? '+' : '') + fmt(raw * scK, 1) : n.o.pc });
        const pcv = parseFloat(n.o.pc) / 100;
        set(n.bar, { width: Math.max(0, lerp(Math.max(0, raw) * 14 * scK, pcv * 380, pcK)) });
        set(n.sc, { x: NX1 + 166 + Math.max(0, lerp(Math.max(0, raw) * 14 * scK, pcv * 380, pcK)) });
        set(n.core, { opacity: 0.1 + 0.8 * clamp(raw / 7.1) * scK });
        const isMat = n.o.w === 'mat';
        set(n.word.glow, { opacity: isMat ? 0.45 * pcK : 0 });
        show(n.word.g, clamp(outK * OUT.length - OUT.indexOf(n.o)) * (isMat ? 1 : lerp(1, 0.55, pcK)));
      });
      move(finSlot.g, NX1 + 560, NY(2)); show(finSlot.g, p(t, T.scores + 0.6, 0.5));
    }
  };
}
