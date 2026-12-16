// Section 3 — How a tokenizer is trained (toy Byte Pair Encoding).
import { el, set, show, move, g, txt, rect, draw, pointOn, p, pl, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { tile, rowX, modelBox, icon, pill, lockBadge, TILE, SPECIAL, textW } from './kit.js';

const tokW = s => 34 + 27 * s.length;
const GAP = 10;

/** Apply merge rules to a word (array of symbols). */
function applyMerges(word, rules) {
  let toks = word.split('');
  for (const [x, y] of rules) {
    const out = [];
    for (let i = 0; i < toks.length; i++) {
      if (i < toks.length - 1 && toks[i] === x && toks[i + 1] === y) { out.push(x + y); i++; } else out.push(toks[i]);
    }
    toks = out;
  }
  return toks;
}
function pairCounts(words, rules) {
  const occ = [];
  words.forEach((w, r) => { const tk = applyMerges(w, rules); for (let i = 0; i < tk.length - 1; i++) occ.push({ r, i, key: `${tk[i]} ${tk[i + 1]}` }); });
  const order = [], cnt = {};
  occ.forEach(o => { if (!(o.key in cnt)) { cnt[o.key] = 0; order.push(o.key); } cnt[o.key]++; });
  const sorted = order.slice().sort((x, y) => cnt[y] - cnt[x]);
  return { occ, cnt, sorted };
}

/** A BPE corpus view: rows of tiles that merge over time. */
function corpus(parent, words, rules, x0, y0, dy, ci0 = 0) {
  const G = g(parent);
  const stages = [0, 1, 2, 3, 4, 5].slice(0, rules.length + 1).map(s => words.map(w => applyMerges(w, rules.slice(0, s))));
  const tiles = {}; // key r:start:len
  const layouts = stages.map(st => st.map(toks => {
    let x = x0, start = 0;
    return toks.map(tk => {
      const w = tokW(tk); const c = x + w / 2; x += w + GAP;
      const key = `${start}:${tk.length}`; start += tk.length;
      return { key, c, tk };
    });
  }));
  layouts.forEach(st => st.forEach((row, r) => row.forEach(it => {
    const k = `${r}:${it.key}`;
    if (!tiles[k]) tiles[k] = tile(G, it.tk, { w: tokW(it.tk), size: 38, color: it.tk.length > 1 ? TILE[(it.tk.length + 1 + ci0) % 8] : '#7f97a8', mono: true });
  })));
  return {
    g: G, layouts, tiles, words,
    /** stage s reached; k = merge animation progress into stage s. */
    render(s, k, o = 1) {
      for (const key in tiles) show(tiles[key].g, 0);
      const cur = layouts[s], prev = layouts[Math.max(0, s - 1)];
      cur.forEach((row, r) => {
        const y = y0 + r * dy;
        row.forEach(it => {
          const tl = tiles[`${r}:${it.key}`];
          const existed = prev[r].find(q => q.key === it.key);
          const [st, len] = it.key.split(':').map(Number);
          if (existed || s === 0) {
            move(tl.g, lerp(existed ? existed.c : it.c, it.c, easeIO(k)), y);
            show(tl.g, o);
          } else {
            // new merged tile: children slide together, then the merged tile pops in
            const kids = prev[r].filter(q => { const [a2, l2] = q.key.split(':').map(Number); return a2 >= st && a2 + l2 <= st + len; });
            kids.forEach(q => {
              const kt = tiles[`${r}:${q.key}`];
              move(kt.g, lerp(q.c, it.c + (q.c - (kids[0].c + kids[kids.length - 1].c) / 2) * 0.25, easeIO(clamp(k * 1.6))), y);
              show(kt.g, o * (1 - clamp((k - 0.55) * 4)));
            });
            move(tl.g, it.c, y, lerp(0.7, 1, easeBack(clamp((k - 0.5) * 2))));
            show(tl.g, o * clamp((k - 0.5) * 4));
            set(tl.glow, { opacity: 0.5 * (1 - clamp((k - 0.6) * 1.5)) * (k > 0.5 ? 1 : 0) });
          }
        });
      });
    },
    rowY: r => y0 + r * dy,
  };
}

export function createS3(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    where: a('So where does'), nobody: a('Nobody writes'), learned: a('It is learned from text'), counting: a('simple counting'),
    bpe: a('One popular version'), byte: a('Byte Pair Encoding'), pair: a('Pair Encoding'), enc: a('Encoding or BPE'), orBpe: a('or BPE'),
    tiny: a("Let's train a tiny"), lettersUse: a("We'll use letters"), bytes: a('called bytes'), smaller: a('even smaller units'), same: a('the idea is the same'),
    four: a('Our whole training text'), play: a('"play", "playing"'), split: a('We start by splitting'),
    count: a('Now we count every'), pl4: a('"p" next to "l" appears'), soDoes: a('So does "l"'),
    tied: a('Several pairs are tied'), choose: a('we\'ll choose "p"'),
    merge1: a('We merge that'), plpl: a('"p" plus "l" becomes'), rule1: a('We write that down'),
    again: a('Then we count again'), still: a('Some pairs are still'), pla: a('It becomes "pla"'), again2: a('We count again, then'), play2: a('to make "play"'),
    small: a('In our tiny example, the counts'), bigger: a('So imagine a bigger'), running: a('like "running"'),
    inEv: a('There, "i" next'), inG: a('and so is "in"'), mergeToo: a('Those merge too'), ingOwn: a('"ing" becomes'),
    heart: a('That is the heart'), cnt: a('count neighboring pairs'), mrg: a('merge a most-frequent'), rec: a('write down the rule'), rep: a('and repeat'),
    realAdd: a('Real tokenizers can add'), chunks: a('splitting text into chunks'), varies: a('the exact handling'), loop: a('But this loop shows'),
    large: a('A real tokenizer learns'), books: a('can include books'), sources: a('the exact sources'),
    keeps: a('It keeps merging'), chosen: a('reaches a chosen size'), example: a('For example, the published'), twoH: a('about two hundred thousand'),
    vocab: a('That list is the vocabulary'), contains: a('It contains whole words'), parts: a('word parts'), punct: a('punctuation, spaces'), special: a('a few special tokens'), remember: a('remember those'),
    two: a('Two important details'), frozen: a('the rules are frozen'), type: a('When you type a message'), noLearn: a('it does not learn'),
    second: a('Second, training the tokenizer'), built: a('The tokenizer is built first'), stays: a('stays the same'),
    end: cue.duration,
  };

  // ======== intro: where does the list come from ========
  const INTRO = g(root);
  const shelf = g(INTRO);
  rect(shelf, -330, -220, 660, 440, { r: 28, fill: '#0c1925', stroke: '#2b4559', sw: 2 });
  const shelfTiles = ['the', 'cat', 'ing', 'un', 'play', '.', ' ', 'ably', 'er', 'Tai', 'pei', 'mat', '(', 'ed', 'on'].map((w, i) => {
    const tt = tile(shelf, w === ' ' ? '␣' : w, { ci: i, size: 34, mono: true }); move(tt.g, -240 + (i % 5) * 120, -140 + Math.floor(i / 5) * 110); return tt;
  });
  const shelfQ = txt(shelf, 0, 0, '?', { size: 220, weight: 800, fill: C.teal, attrs: { opacity: 0.5 } });
  const hand = g(INTRO);
  el('path', { d: 'M -30 -60 L 40 40 L 26 54 L -44 -46 Z', fill: '#cbd5e1' }, hand);
  el('path', { d: 'M 40 40 L 58 74 L 26 54 Z', fill: '#475569' }, hand);
  const handX = el('path', { d: 'M -90 -90 L 90 90 M 90 -90 L -90 90', stroke: C.red, 'stroke-width': 12, 'stroke-linecap': 'round' }, INTRO);
  const pages = Array.from({ length: 10 }, (_, i) => {
    const gg = g(INTRO);
    rect(gg, -46, -60, 92, 120, { r: 8, fill: '#e8e4da', stroke: '#bfb8a6', sw: 2 });
    for (let k = 0; k < 5; k++) el('line', { x1: -32, y1: -38 + k * 18, x2: 32 - (k === 4 ? 30 : 0), y2: -38 + k * 18, stroke: '#7c8794', 'stroke-width': 4 }, gg);
    return gg;
  });
  const tally = g(INTRO);
  rect(tally, -150, -100, 300, 200, { r: 24, fill: '#14230f', stroke: C.green, sw: 3 });
  const tallyN = txt(tally, 0, 10, '0', { size: 90, weight: 800, fill: C.green, mono: true });
  // title from merging tiles
  const TITLE = g(root);
  const tWords = ['Byte', 'Pair', 'Encoding'];
  const tWhole = tWords.map((w, i) => tile(TITLE, w, { size: 56, ci: i + 1 }));
  const tInit = tWords.map((w, i) => tile(TITLE, w[0], { size: 72, w: 104, ci: i + 1 }));
  const bpeHalo = rect(TITLE, -200, -80, 400, 160, { r: 50, fill: 'none', stroke: C.amber, sw: 4, attrs: { filter: 'url(#glow)' } });

  // ======== a tiny, untrained tokenizer; letters vs bytes ========
  const BYTE = g(root);
  const tMach = g(BYTE);
  rect(tMach, -150, -90, 300, 180, { r: 30, fill: '#18140b', stroke: C.amber, sw: 4 });
  const tGear1 = icon(tMach, 'gear', 0.9, C.amber), tGear2 = icon(tMach, 'gear', 0.6, '#b8860b');
  txt(tMach, 0, 124, 'tiny tokenizer', { size: 28, weight: 800, fill: C.amber, ls: '0.06em' });
  const tRules = pill(tMach, '0 rules learned', { size: 22, color: '#8a7a55', weight: 800 });
  move(tRules.g, 0, -126);
  const BYTES = ['01110000', '01101100', '01100001', '01111001'];
  const lTiles = 'play'.split('').map((ch, i) => tile(BYTE, ch, { size: 64, w: 104, ci: i, mono: true }));
  const bTiles = BYTES.map((b, i) => tile(BYTE, b, { size: 30, w: 196, color: C.cyan, mono: true }));
  const bArrows = BYTES.map(() => el('path', { d: 'M 0 -26 L 0 26 M -12 12 L 0 26 L 12 12', stroke: C.dim, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, BYTE));
  const bLab1 = txt(BYTE, 0, 0, 'letters', { size: 30, weight: 800, fill: C.dim, anchor: 'end' });
  const bLab2 = txt(BYTE, 0, 0, 'bytes', { size: 30, weight: 800, fill: C.cyan, anchor: 'end' });
  const sameTag = pill(BYTE, 'same idea  ✓', { size: 28, color: C.green, weight: 800 });
  // the training text as a little document
  const DOC = g(root);
  rect(DOC, 0, 0, 560, 570, { r: 26, fill: '#0e1a24', stroke: '#35546a', sw: 3 });
  rect(DOC, 0, 0, 560, 62, { r: 26, fill: '#13283a', stroke: 'none' });
  const docTitle = txt(DOC, 40, 33, 'training text', { size: 26, weight: 800, fill: C.dim, anchor: 'start', ls: '0.06em' });
  const docLines = [0, 1, 2, 3].map(i => el('line', { x1: 40, y1: 0, x2: 500, y2: 0, stroke: '#24394b', 'stroke-width': 3, 'stroke-dasharray': '2 10', 'stroke-linecap': 'round' }, DOC));
  const docCount = txt(DOC, 520, 33, '', { size: 24, weight: 800, fill: C.amber, anchor: 'end', mono: true });

  // ======== corpus 1 ========
  const W1 = ['play', 'playing', 'player', 'played'];
  const R1 = [['p', 'l'], ['pl', 'a'], ['pla', 'y']];
  const CORP1 = corpus(root, W1, R1, 170, 330, 118);
  const wordLabels = W1.map((w, i) => txt(root, 0, 0, `“${w}”`, { size: 48, weight: 700, fill: C.ink, anchor: 'start' }));
  // ======== corpus 2 ========
  const W2 = ['running', 'jumping', 'singing', 'thinking'];
  const R2 = [['i', 'n'], ['in', 'g']];
  const CORP2 = corpus(root, W2, R2, 140, 330, 118, 3);

  // scanner bracket
  const scan = rect(root, 0, 0, 10, 86, { r: 14, fill: 'none', stroke: C.amber, sw: 4, attrs: { filter: 'url(#glow)' } });

  // ======== tally board ========
  const BOARD = g(root);
  const BX = 1180, BY = 250;
  rect(BOARD, BX - 30, BY - 70, 640, 470, { r: 24, fill: '#0b1722', stroke: '#2b4559', sw: 2 });
  txt(BOARD, BX + 290, BY - 30, 'pair counts', { size: 28, weight: 800, fill: C.amber, ls: '0.08em' });
  const boardRows = Array.from({ length: 6 }, (_, i) => {
    const y = BY + 20 + i * 62;
    const lab = txt(BOARD, BX + 150, y + 22, '', { size: 34, weight: 700, anchor: 'end', mono: true });
    rect(BOARD, BX + 180, y, 380, 44, { r: 10, fill: '#122230', stroke: 'none' });
    const bar = rect(BOARD, BX + 180, y, 0, 44, { r: 10, fill: C.amber, stroke: 'none' });
    const num = txt(BOARD, BX + 200, y + 23, '', { size: 28, weight: 800, anchor: 'start', mono: true, fill: '#1b1404' });
    const hl = rect(BOARD, BX - 10, y - 8, 600, 60, { r: 14, fill: 'none', stroke: C.amber, sw: 4 });
    return { lab, bar, num, hl, y };
  });
  // ======== rule book ========
  const BOOK = g(root);
  rect(BOOK, BX - 30, 760, 640, 290, { r: 24, fill: '#18140b', stroke: '#6b5a2e', sw: 2 });
  txt(BOOK, BX - 4, 796, 'RULE BOOK', { size: 26, weight: 800, fill: C.amber, anchor: 'start', ls: '0.12em' });
  const ruleLines = ['p + l → pl', 'pl + a → pla', 'pla + y → play', 'i + n → in', 'in + g → ing'].map((r, i) =>
    txt(BOOK, BX + (i < 3 ? 0 : 318), 846 + (i % 3) * 58, `${i + 1}. ${r}`, { size: 28, weight: 700, anchor: 'start', mono: true, fill: C.ink }));
  const bookLock = lockBadge(root, { r: 40 });
  const bookClip = el('clipPath', { id: 's3BookClip' }, BOOK);
  rect(bookClip, BX - 30, 760, 640, 290, { r: 24 });
  const bookSheen = el('rect', { x: -120, y: 700, width: 90, height: 420, fill: '#e0f7ff', opacity: 0.22, transform: 'skewX(-20)', 'clip-path': 'url(#s3BookClip)' }, BOOK);
  const bookFrost = rect(BOOK, BX - 30, 760, 640, 290, { r: 24, fill: '#7dd3fc', stroke: '#a5f3fc', sw: 4, attrs: { opacity: 0 } });
  const frozenTag = pill(BOOK, 'FROZEN · SAVED', { size: 20, color: '#a5f3fc', weight: 800 });
  move(frozenTag.g, BX + 410, 794);

  // ======== loop diagram (left) + what each step does (right) ========
  const LOOP = g(root);
  const LN = [['Count', C.amber], ['Merge', C.teal], ['Record', C.violet]];
  const LR = 190, LA = [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6];
  const loopArcs = LA.map((a0, i) => {
    const a1 = LA[(i + 1) % 3] + (i === 2 ? Math.PI * 2 : 0);
    const s0 = a0 + 0.42, s1 = a1 - 0.42;
    const d = `M ${Math.cos(s0) * LR} ${Math.sin(s0) * LR} A ${LR} ${LR} 0 0 1 ${Math.cos(s1) * LR} ${Math.sin(s1) * LR}`;
    const path = el('path', { d, fill: 'none', stroke: '#35546a', 'stroke-width': 6, 'stroke-linecap': 'round' }, LOOP);
    const hx = Math.cos(s1) * LR, hy = Math.sin(s1) * LR, ta = s1 + Math.PI / 2;
    const head = el('path', { d: `M ${hx + Math.cos(ta) * 4} ${hy + Math.sin(ta) * 4} L ${hx - Math.cos(ta) * 18 + Math.cos(ta - Math.PI / 2) * 12} ${hy - Math.sin(ta) * 18 + Math.sin(ta - Math.PI / 2) * 12} L ${hx - Math.cos(ta) * 18 - Math.cos(ta - Math.PI / 2) * 12} ${hy - Math.sin(ta) * 18 - Math.sin(ta - Math.PI / 2) * 12} Z`, fill: '#35546a' }, LOOP);
    return { path, head };
  });
  const loopNodes = LN.map(([n, c], i) => {
    const gg = g(LOOP);
    const halo = el('circle', { r: 96, fill: c, opacity: 0, filter: 'url(#glowBig)' }, gg);
    const bg = el('circle', { r: 80, fill: '#0c1925', stroke: c, 'stroke-width': 4 }, gg);
    txt(gg, 0, 2, n, { size: 32, weight: 800, fill: c });
    move(gg, Math.cos(LA[i]) * LR, Math.sin(LA[i]) * LR);
    return { g: gg, bg, halo, c };
  });
  const loopSpin = el('path', { d: 'M 34 -10 A 36 36 0 1 0 30 20', fill: 'none', stroke: C.dim, 'stroke-width': 6, 'stroke-linecap': 'round' }, LOOP);
  const loopSpinHead = el('path', { d: 'M 22 18 L 40 26 L 38 6 Z', fill: C.dim }, LOOP);
  const roundTx = txt(LOOP, 0, 80, '', { size: 26, weight: 700, fill: C.dim, mono: true });
  const loopDot = el('circle', { r: 14, fill: C.ink, filter: 'url(#glow)' }, LOOP);
  // the demo the loop drives
  const WL = ['playing', 'player', 'played', 'singing'];
  const RL = [['p', 'l'], ['pl', 'a'], ['pla', 'y'], ['i', 'n'], ['in', 'g']];
  const LPX = 1010, LPY = 230, LPS = 0.78;
  const LP = g(root, { transform: `translate(${LPX} ${LPY}) scale(${LPS})` });
  const CORPL = corpus(LP, WL, RL, 0, 0, 108, 5);
  const lpHL = Array.from({ length: 6 }, () => rect(LP, 0, 0, 10, 86, { r: 16, fill: 'none', stroke: C.amber, sw: 5, attrs: { filter: 'url(#glow)' } }));
  const stepTitle = txt(root, LPX - 10, 150, '', { size: 34, weight: 800, anchor: 'start' });
  const pairChip = pill(root, '', { size: 30, color: C.amber, w: 230, mono: true });
  const trayLab = txt(root, LPX - 10, 652, 'new tokens', { size: 28, weight: 800, fill: C.violet, anchor: 'start', ls: '0.06em' });
  const traySlots = RL.map((r, i) => {
    const gg = g(root);
    rect(gg, -66, -40, 132, 80, { r: 18, fill: '#120d1e', stroke: '#4c3a6e', sw: 2, attrs: { 'stroke-dasharray': '6 6' } });
    txt(gg, 0, -58, `#${i + 1}`, { size: 22, weight: 800, fill: C.violet, mono: true });
    move(gg, LPX + 56 + i * 156, 740);
    return gg;
  });
  const trayTiles = RL.map((r, i) => tile(root, r[0] + r[1], { size: 34, mono: true, color: C.violet }));
  const CH = g(root);
  const chunkWords = ['The', ' cat', ' sat', ' on', ' the', ' mat', '.'];
  const chunkTiles = chunkWords.map((w, i) => pill(CH, w.replace(' ', '␣'), { size: 30, color: TILE[i], mono: true }));
  const fullStr = txt(CH, 0, 0, 'The cat sat on the mat.', { size: 44, weight: 700, mono: true });

  // ======== big data: sources stream into the tokenizer, vocabulary grows ========
  const BIG = g(root);
  const SRC = [['book', 'books', C.amber], ['globe', 'websites', C.cyan], ['doc', 'articles', C.violet], ['code', 'code', C.green]];
  const SNIP = ['the', 'ing', ' and', 'http', 'def', '(', 'tion', ' of', '{', 'er', ' to', 'www', '.', 'ed', 'return', ' in'];
  const lanes = SRC.map(([ic, name, c], li) => {
    const y = 290 + li * 170;
    const gg = g(BIG);
    const badge = g(gg);
    el('circle', { r: 58, fill: '#0c1925', stroke: c, 'stroke-width': 3 }, badge);
    const icg = icon(badge, ic, 0.62, c); move(icg, 0, 0, 0.62);
    const lab = txt(gg, 0, 86, name, { size: 24, weight: 700, fill: c });
    move(badge, 0, 0); move(gg, 170, y);
    const path = el('path', { d: `M 240 ${y} C 470 ${y} 520 540 740 540`, fill: 'none', stroke: c, 'stroke-width': 3, opacity: 0.35, 'stroke-dasharray': '4 10' }, BIG);
    const parts = Array.from({ length: 7 }, (_, k) => {
      const pg = g(BIG);
      const w0 = SNIP[(li * 5 + k * 3) % SNIP.length];
      rect(pg, -(w0.length * 7 + 14), -15, w0.length * 14 + 28, 30, { r: 9, fill: mix('#0b1621', c, 0.2), stroke: c, sw: 2 });
      txt(pg, 0, 1, w0, { size: 20, weight: 700, mono: true, fill: '#eef5f8' });
      return pg;
    });
    return { g: gg, path, parts, c, lab };
  });
  const MACH = g(BIG);
  const machGlow = rect(MACH, -150, -140, 300, 280, { r: 34, fill: C.amber, stroke: 'none', attrs: { opacity: 0.1, filter: 'url(#glowBig)' } });
  rect(MACH, -150, -140, 300, 280, { r: 34, fill: '#18140b', stroke: C.amber, sw: 4 });
  const machGear = icon(MACH, 'gear', 1.3, C.amber);
  txt(MACH, 0, 108, 'TOKENIZER', { size: 28, weight: 800, fill: C.amber, ls: '0.12em' });
  move(MACH, 890, 540);
  const outPath = el('path', { d: 'M 1040 540 C 1100 540 1110 430 1170 430', fill: 'none', stroke: C.teal, 'stroke-width': 3, opacity: 0.4, 'stroke-dasharray': '4 10' }, BIG);
  const outParts = Array.from({ length: 5 }, (_, k) => tile(BIG, ['ing', 'the', 'er', 'tion', 'pl'][k], { size: 18, mono: true, color: C.teal }));
  // vocabulary panel
  const VX = 1180, VY = 250, VC = 10, VRw = 10, CW = 60, CHh = 40;
  const vocPanel = rect(BIG, VX - 24, VY - 70, VC * CW + 48, VRw * CHh + 100, { r: 24, fill: '#0b1520', stroke: C.teal, sw: 3 });
  const vocTitle = txt(BIG, VX + VC * CW / 2, VY - 30, 'VOCABULARY', { size: 28, weight: 800, fill: C.teal, ls: '0.12em' });
  const VTOK = ['the', 'ing', 'er', ' a', 'tion', 'ed', ' of', 'pl', 'in', '.', ',', ' to', 'play', 'un', 're', 'cat', 'http', ' is', '(', 'def', 'ly', 'es', 'at', 'on', 'Tai', ' be', 'ly', 'st', ' I', '":'];
  const vocCells = Array.from({ length: VC * VRw }, (_, i) => {
    const gg = g(BIG);
    const r0 = rect(gg, -CW / 2 + 3, -CHh / 2 + 3, CW - 6, CHh - 6, { r: 7, fill: '#0f2a2a', stroke: C.teal, sw: 1.5 });
    txt(gg, 0, 1, VTOK[(i * 7) % VTOK.length].replace(' ', '␣'), { size: 15, weight: 700, mono: true, fill: '#cfeee9' });
    move(gg, VX + (i % VC) * CW + CW / 2, VY + Math.floor(i / VC) * CHh + CHh / 2);
    return { g: gg, order: hash(i * 3.3) };
  });
  // the grid's cells live in their own layer so they can fly into the vocabulary shelf
  const VCELLS = g(root);
  vocCells.forEach(vc => VCELLS.appendChild(vc.g));
  const bigCounter = txt(BIG, VX + VC * CW / 2, VY + VRw * CHh + 82, '', { size: 64, weight: 800, fill: C.teal, mono: true });
  const bigSub = txt(BIG, VX + VC * CW / 2, VY + VRw * CHh + 128, 'entries', { size: 26, weight: 700, fill: C.dim });
  const ossBadge = g(BIG);
  rect(ossBadge, -250, -54, 500, 108, { r: 26, fill: '#0e1013', stroke: '#e5e7eb', sw: 3 });
  const ossIc = el('circle', { cx: -200, cy: 0, r: 30, fill: 'none', stroke: '#e5e7eb', 'stroke-width': 5 }, ossBadge);
  el('circle', { cx: -200, cy: 0, r: 12, fill: '#e5e7eb' }, ossBadge);
  txt(ossBadge, -150, -12, 'OpenAI gpt-oss', { size: 40, weight: 800, fill: '#f8fafc', anchor: 'start' });
  txt(ossBadge, -150, 30, 'tokenizer: o200k_harmony', { size: 20, weight: 700, fill: C.dim, mono: true, anchor: 'start' });
  const sizeLine = el('line', { x1: VX - 24, y1: 0, x2: VX + VC * CW + 24, y2: 0, stroke: C.amber, 'stroke-width': 4, 'stroke-dasharray': '12 8' }, BIG);
  const sizeLab = txt(BIG, VX + VC * CW + 30, 0, 'chosen size', { size: 22, weight: 800, fill: C.amber, anchor: 'start' });

  // ======== vocabulary shelf ========
  const VOC = g(root);
  const SECT = [
    { name: 'whole words', items: ['the', 'cat', 'bank', 'river', 'Taipei'], c: C.teal },
    { name: 'word parts', items: ['ing', 'un', 'ably', 'pei', 'er'], c: C.cyan },
    { name: 'punctuation', items: ['.', ',', '?', '(', '":'], c: C.violet },
    { name: 'spaces', items: ['␣', '␣␣', '↵', '⇥', '␣the'], c: '#94a3b8' },
    { name: 'special tokens', items: ['‹start›', '‹user›', '‹assistant›', '‹end›'], c: SPECIAL },
  ];
  const vocCols = SECT.map((s, i) => {
    const gg = g(VOC);
    const x = 200 + i * 380;
    const bg = rect(gg, x - 170, 230, 340, 640, { r: 24, fill: '#0c1925', stroke: s.c, sw: 2 });
    txt(gg, x, 280, s.name, { size: 30, weight: 800, fill: s.c });
    const items = s.items.map((it, j) => { const tt = tile(gg, it, { size: 34, color: s.c, mono: true }); move(tt.g, x, 370 + j * 110); return tt; });
    return { g: gg, bg, items };
  });

  const vocHead = pill(VOC, 'VOCABULARY  ·  201,088 entries', { size: 34, color: C.teal, weight: 800 });

  // ======== frozen + separate jobs ========
  const FRZ = g(root);
  const chat = g(FRZ);
  rect(chat, -360, -50, 720, 100, { r: 50, fill: '#0f1e2b', stroke: '#35546a', sw: 3 });
  const chatTx = txt(chat, -320, 2, '', { size: 38, weight: 600, anchor: 'start' });
  const chatOut = ['Hello', ',', ' play', 'ing', ' today', '?'].map((w, i) => tile(FRZ, w.trim(), { ci: i, size: 36, mono: true }));
  const stage1 = g(FRZ), stage2 = g(FRZ);
  rect(stage1, -230, -150, 460, 300, { r: 28, fill: '#18140b', stroke: C.amber, sw: 3 });
  txt(stage1, 0, -100, '1 · tokenizer training', { size: 32, weight: 800, fill: C.amber });
  const s1Book = icon(stage1, 'book', 1.3, C.amber); move(s1Book, 0, 30, 1.3);
  const s1Lock = lockBadge(root, { r: 38 });
  rect(stage2, -330, -200, 660, 400, { r: 28, fill: '#0b1a26', stroke: C.teal, sw: 3 });
  txt(stage2, 0, -150, '2 · neural-network training', { size: 32, weight: 800, fill: C.teal });
  const s2Box = modelBox(stage2, 240, 200, { layers: 5 }); move(s2Box.g, 0, 30);
  const sArrow = el('path', { d: 'M 0 0', fill: 'none', stroke: C.dim, 'stroke-width': 6, 'stroke-linecap': 'round' }, FRZ);

  return function update(t) {
    // ---------- intro ----------
    const pI = vis(t, 0, T.bpe + 0.2, 0.5, 0.6);
    show(INTRO, pI);
    if (pI > 0) {
      move(shelf, 960, 520, 0.9);
      set(shelfQ, { opacity: 0.5 * vis(t, 0.3, T.nobody + 0.5) });
      shelfTiles.forEach((tt, i) => show(tt.g, 0.25 + 0.75 * p(t, T.learned + 1.4 + i * 0.12, 0.4)));
      const hk = vis(t, T.nobody - 0.2, T.learned, 0.3, 0.4);
      show(hand, hk); move(hand, 1440 + Math.sin(t * 9) * 16, 470 + Math.cos(t * 7) * 8);
      show(handX, hk); move(handX, 1450, 480); draw(handX, p(t, T.nobody + 0.6, 0.5));
      // pages fly into a tally counter
      const pk = vis(t, T.learned - 0.2, T.bpe + 0.2, 0.4, 0.5);
      pages.forEach((pg, i) => {
        const k = ((t - T.learned) * 0.6 + i / pages.length) % 1;
        show(pg, pk * (t > T.learned ? clamp(1.2 - k) : 0));
        move(pg, lerp(180, 520, k), 300 + (i % 5) * 110 + Math.sin(i) * 20, lerp(1, 0.4, k), (hash(i) - 0.5) * 30);
      });
      show(tally, p(t, T.counting - 0.3, 0.5)); move(tally, 520, 860);
      set(tallyN, { text: String(Math.floor(Math.max(0, t - T.counting) * 37)) });
    }
    // ---------- BPE title ----------
    const pT = vis(t, T.bpe - 0.2, T.tiny + 0.2, 0.5, 0.6);
    show(TITLE, pT);
    if (pT > 0) {
      // three word tokens appear as they are spoken, then each collapses to its first letter: B · P · E
      const gapW = 40;
      const wholeW = tWhole.map(x => x.w);
      const totalW = wholeW.reduce((s2, w) => s2 + w, 0) + gapW * 2;
      let x = 960 - totalW / 2;
      const say = [T.byte, T.pair, T.enc];
      const col = p(t, T.orBpe - 0.1, 0.7, easeIO);
      const join = p(t, T.orBpe + 0.5, 0.8, easeOut);
      tWords.forEach((w, wi) => {
        const cx = x + wholeW[wi] / 2;
        const inK = p(t, say[wi] - 0.15, 0.45, easeBack);
        set(tWhole[wi].g, { transform: `translate(${cx} 480) scale(${Math.max(0.01, lerp(0.6, 1, inK) * (1 - col))} ${Math.max(0.01, lerp(0.6, 1, inK))})` });
        show(tWhole[wi].g, p(t, say[wi] - 0.15, 0.3) * (1 - clamp(col * 1.6)));
        const fx = 960 + (wi - 1) * 116;
        move(tInit[wi].g, lerp(cx, fx, join), 480, lerp(0.7, 1, clamp(col * 1.3)));
        show(tInit[wi].g, clamp(col * 2 - 0.5));
        set(tInit[wi].glow, { opacity: 0.35 * vis(t, T.orBpe + 1.1, T.tiny, 0.3, 0.4) });
        x += wholeW[wi] + gapW;
      });
      set(bpeHalo, { transform: 'translate(960 480)' }); show(bpeHalo, p(t, T.orBpe + 1.1, 0.4)); draw(bpeHalo, p(t, T.orBpe + 1.1, 0.7));
    }
    // ---------- tiny tokenizer, letters vs bytes ----------
    const pB = vis(t, T.tiny - 0.4, T.four - 0.1, 0.5, 0.6);
    show(BYTE, pB);
    if (pB > 0) {
      const up = p(t, T.lettersUse - 0.4, 0.9, easeIO);
      move(tMach, 960, lerp(500, 250, up), lerp(0.4, 1, p(t, T.tiny - 0.4, 0.7, easeBack)) * lerp(1.3, 1, up));
      move(tGear1, -40, 0, 0.9, t * 30); move(tGear2, 52, 20, 0.6, -t * 45);
      const ld = p(t, T.lettersUse + 0.2, 1.4, x => x);
      lTiles.forEach((tt, i) => {
        const k = p(t, T.lettersUse + 0.2 + i * 0.25, 0.55, easeBack);
        // letters drop out of the machine into a row
        move(tt.g, lerp(960, 960 + (i - 1.5) * 220, k), lerp(300, 540, k), lerp(0.3, 1, k));
        show(tt.g, clamp(k * 3));
        set(tt.glow, { opacity: 0.3 * vis(t, T.same - 0.2, T.four, 0.3, 0.4) });
      });
      bTiles.forEach((bt, i) => {
        const k = p(t, T.smaller - 0.3 + i * 0.3, 0.6, easeBack);
        const flick = t < T.smaller + 0.3 + i * 0.3 + 0.6;
        // bits flicker as each letter is converted, then settle
        if (flick && k > 0) set(bt.tx, { text: BYTES[i].split('').map((b, j) => hash(i * 9 + j + Math.floor(t * 14)) > 0.5 ? '1' : '0').join('') });
        else set(bt.tx, { text: BYTES[i] });
        move(bt.g, 960 + (i - 1.5) * 220, lerp(620, 740, k), lerp(0.5, 1, k));
        show(bt.g, clamp(k * 2));
        set(bt.glow, { opacity: 0.3 * vis(t, T.same - 0.2, T.four, 0.3, 0.4) });
        const ak = p(t, T.smaller - 0.5 + i * 0.3, 0.4);
        show(bArrows[i], ak); move(bArrows[i], 960 + (i - 1.5) * 220, 640);
      });
      show(bLab1, p(t, T.lettersUse + 0.8, 0.5)); set(bLab1, { x: 510, y: 542 });
      show(bLab2, p(t, T.smaller, 0.5)); set(bLab2, { x: 510, y: 742 });
      show(sameTag.g, p(t, T.same - 0.1, 0.4)); move(sameTag.g, 960, 880, lerp(0.6, 1, p(t, T.same - 0.1, 0.5, easeBack)));
      void ld;
    }
    // ---------- training text document ----------
    const pD = vis(t, T.four - 0.3, T.split + 0.3, 0.6, 0.5);
    show(DOC, pD);
    if (pD > 0) {
      const dk = p(t, T.four - 0.3, 0.8, easeBack);
      set(DOC, { transform: `translate(${lerp(400, 120, dk)} ${CORP1.rowY(0) - 130}) scale(${lerp(0.7, 1, dk)})` });
      docLines.forEach((ln, i) => { set(ln, { y1: CORP1.rowY(i) - CORP1.rowY(0) + 158, y2: CORP1.rowY(i) - CORP1.rowY(0) + 158 }); draw(ln, p(t, T.four + 0.2 + i * 0.15, 0.6)); });
      const nW = [0, 1, 2, 3].filter(i => t >= T.play + i * 0.8).length;
      set(docCount, { text: nW ? `${nW} / 4 words` : '' });
    }
    // ---------- corpus 1: words → letters → merges ----------
    const p1 = vis(t, T.four - 0.2, T.bigger + 0.6, 0.6, 0.7);
    const spl = p(t, T.split, 1.2);
    wordLabels.forEach((wl, i) => {
      const w = W1[i], nch = Math.floor(clamp((t - T.play - i * 0.8) / 0.5) * (w.length + 2));
      set(wl, { text: `“${w}”`.slice(0, Math.max(0, nch)) });
      show(wl, Math.min(nch > 0 ? 1 : 0, 1 - spl));
      move(wl, 170, CORP1.rowY(i));
    });
    show(CORP1.g, p1 * spl);
    const m1 = [T.plpl - 0.3, T.pla - 0.6, T.play2 - 0.8];
    let s1 = 0; m1.forEach((x, i) => { if (t >= x) s1 = i + 1; });
    if (p1 * spl > 0) CORP1.render(s1, s1 ? p(t, m1[s1 - 1], 1.1, x => x) : 1, 1);
    // ---------- corpus 2 ----------
    const p2 = vis(t, T.bigger + 0.4, T.heart - 0.2, 0.7, 0.6);
    show(CORP2.g, p2);
    const m2 = [T.inEv + 2.2, T.mergeToo + 0.6];
    let s2 = 0; m2.forEach((x, i) => { if (t >= x) s2 = i + 1; });
    if (p2 > 0) CORP2.render(s2, s2 ? p(t, m2[s2 - 1], 1.1, x => x) : 1, 1);

    // ---------- tally board ----------
    const boardO = Math.min(p(t, T.count - 0.4, 0.6), 1 - p(t, T.heart - 0.4, 0.6));
    show(BOARD, boardO);
    let scanO = 0;
    if (boardO > 0) {
      const useC2 = t >= T.bigger + 0.4;
      const W = useC2 ? W2 : W1, R = useC2 ? R2 : R1;
      // the board shows the last recount (it lags the merge until "count again")
      const stage = useC2 ? (t >= m2[1] ? 2 : t >= m2[0] ? 1 : 0) : (t >= T.small - 1 ? 3 : t >= T.again2 ? 2 : t >= T.again ? 1 : 0);
      const pc = pairCounts(W, R.slice(0, stage));
      // counting pass: occurrences are tallied as the scanner passes
      const scanStart = useC2 ? T.running + 1.0 : [T.count + 0.3, T.again, T.again2][Math.min(stage, 2)];
      const scanDur = useC2 ? 3.0 : [3.0, 1.8, 1.4][Math.min(stage, 2)];
      const sk = pl(t, scanStart, scanDur);
      const nSeen = stage >= 3 && !useC2 ? pc.occ.length : Math.floor(sk * pc.occ.length + 0.0001);
      const counts = {};
      pc.occ.slice(0, nSeen).forEach(o => { counts[o.key] = (counts[o.key] || 0) + 1; });
      const maxC = useC2 ? 6 : 4;
      const selKey = useC2 ? (stage === 0 ? 'i n' : stage === 1 ? 'in g' : '') : ['p l', 'pl a', 'pla y', ''][stage];
      const selT = useC2 ? (stage === 0 ? T.inEv + 0.6 : T.inG) : [T.choose + 0.4, T.still + 2.4, T.again2 + 1.4, 0][stage];
      boardRows.forEach((br, i) => {
        const key = pc.sorted[i];
        if (!key) { show(br.lab, 0); show(br.bar, 0); show(br.num, 0); show(br.hl, 0); return; }
        const c = counts[key] || 0;
        show(br.lab, 1); show(br.bar, 1); show(br.num, 1);
        set(br.lab, { text: key.replace(' ', ' + ') });
        set(br.bar, { width: 380 * c / maxC });
        set(br.num, { text: c ? String(c) : '' });
        const top = pc.cnt[key] === pc.cnt[pc.sorted[0]] && !useC2 && stage === 0;
        const said = !useC2 && stage === 0 ? (key === 'p l' ? vis(t, T.pl4, T.soDoes, 0.2, 0.3) : (key === 'l a' || key === 'a y') ? vis(t, T.soDoes, T.tied, 0.2, 0.3) : 0) : 0;
        const tiedGlow = Math.max(top ? vis(t, T.tied, T.choose + 0.4, 0.3, 0.3) : 0, said);
        const sel = key === selKey ? p(t, selT, 0.4) : 0;
        show(br.hl, Math.max(tiedGlow * (0.5 + 0.5 * Math.sin(t * 6)), sel));
        set(br.hl, { stroke: sel > 0.5 ? C.teal : C.amber });
      });
      // scanner over the corpus
      if (sk > 0 && sk < 1 && nSeen < pc.occ.length) {
        const o = pc.occ[nSeen];
        const C2 = useC2 ? CORP2 : CORP1;
        const row = C2.layouts[stage][o.r];
        const x0 = row[o.i].c - tokW(row[o.i].tk) / 2 - 8, x1 = row[o.i + 1].c + tokW(row[o.i + 1].tk) / 2 + 8;
        set(scan, { x: x0, y: C2.rowY(o.r) - 43, width: x1 - x0 });
        scanO = boardO;
      }
    }
    show(scan, scanO);
    // rule book
    const bookO = Math.min(p(t, T.rule1 - 0.6, 0.6), 1 - p(t, T.heart - 0.4, 0.6)) + vis(t, T.two - 0.4, T.second + 0.6, 0.5, 0.5);
    show(BOOK, bookO);
    const ruleT = [T.rule1, T.pla - 0.3, T.play2, T.inEv + 2.6, T.ingOwn];
    ruleLines.forEach((rl, i) => show(rl, p(t, ruleT[i], 0.5)));
    // frozen: an icy sheen sweeps the book, the rules turn ice-blue, a lock badge snaps shut on the corner
    const frz = p(t, T.frozen + 0.2, 0.8);
    set(bookSheen, { x: lerp(BX - 200, BX + 900, p(t, T.frozen + 0.2, 1.1)), opacity: 0.25 * vis(t, T.frozen + 0.2, T.frozen + 1.3, 0.1, 0.3) });
    set(bookFrost, { opacity: 0.07 * frz });
    ruleLines.forEach((rl, i) => set(rl, { fill: mix(C.ink, '#bae6fd', frz) }));
    show(frozenTag.g, p(t, T.frozen + 0.9, 0.4));
    const bookShift = t > T.two - 0.4 ? -650 : 0;
    bookLock.update(t, T.frozen + 0.5, BX + 610 + bookShift, (t > T.two - 0.4 ? 560 : 760), 1);
    if (bookO <= 0.01 || t < T.frozen) show(bookLock.g, 0); else if (t > T.second - 0.2) show(bookLock.g, Math.min(bookO, 1 - p(t, T.second - 0.2, 0.8)));
    set(BOOK, { transform: t > T.two - 0.4 ? `translate(${lerp(0, -650, p(t, T.two - 0.4, 0.01))} ${-200})` : '' });

    // ---------- loop (left) driving the step demo (right) ----------
    const pL = vis(t, T.heart - 0.2, T.large - 0.2, 0.6, 0.6);
    show(LOOP, pL); show(LP, pL); show(stepTitle, pL); show(trayLab, pL);
    move(LOOP, 470, 520);
    if (pL > 0) {
      // round schedule: the first round follows the narration, later rounds run on their own
      const RS = [{ c: T.cnt, m: T.mrg, d: T.rec, e: T.rep + 0.6 }];
      for (let r = 1; r < RL.length; r++) { const st = T.rep + 0.8 + (r - 1) * 2.9; RS.push({ c: st, m: st + 1.1, d: st + 1.9, e: st + 2.8 }); }
      let r = -1; RS.forEach((q, k) => { if (t >= q.c) r = k; });
      const q = r >= 0 ? RS[r] : null;
      const phase = !q ? -1 : t < q.m ? 0 : t < q.d ? 1 : t < q.e ? 2 : 3;
      const done = RS.filter(x => t >= x.e).length;               // rounds fully recorded
      loopNodes.forEach((n, i) => {
        const on = phase === i ? 1 : 0;
        const kOn = on ? p(t, [q.c, q.m, q.d][i] - 0.05, 0.25) : 0;
        set(n.bg, { fill: mix('#0c1925', n.c, 0.3 * kOn), 'stroke-width': 3 + 4 * kOn });
        set(n.halo, { opacity: 0.25 * kOn });
        show(n.g, 0.4 + 0.6 * Math.max(kOn, p(t, [T.cnt, T.mrg, T.rec][i] - 0.1, 0.4) * 0.5));
        set(n.g, { transform: `translate(${Math.cos(LA[i]) * LR} ${Math.sin(LA[i]) * LR}) scale(${1 + 0.1 * kOn})` });
      });
      loopArcs.forEach((a, i) => { set(a.path, { stroke: phase === i ? LN[i][1] : '#35546a' }); set(a.head, { fill: phase === i ? LN[(i + 1) % 3][1] : '#35546a' }); });
      // dot travels round the ring, one lap per round
      let ang = LA[0];
      if (q && phase >= 0 && phase < 3) {
        const seg = [[q.c, q.m], [q.m, q.d], [q.d, q.e]][phase];
        const f = clamp((t - seg[0]) / (seg[1] - seg[0]));
        const a0 = LA[phase], a1 = LA[(phase + 1) % 3] + (phase === 2 ? Math.PI * 2 : 0);
        ang = lerp(a0, a1, easeIO(f));
      }
      set(loopDot, { cx: Math.cos(ang) * LR, cy: Math.sin(ang) * LR });
      show(loopDot, q ? p(t, T.cnt, 0.3) : 0);
      set(loopSpin, { transform: `rotate(${t * 60})` }); set(loopSpinHead, { transform: `rotate(${t * 60})` });
      set(roundTx, { text: q ? `round ${r + 1}` : '' });
      // ---- right: what the current step is doing ----
      const s0 = Math.min(done, RL.length);
      if (phase === 1) CORPL.render(r + 1, p(t, q.m, 0.75));
      else CORPL.render(phase === 2 ? r + 1 : s0, 1);
      const key = q && phase <= 1 ? RL[r].join(' ') : '';
      const pc = pairCounts(WL, RL.slice(0, r < 0 ? 0 : r));
      const occ = key ? pc.occ.filter(o => o.key === key) : [];
      lpHL.forEach((h, i) => {
        const o = occ[i];
        if (!o || phase !== 0) { show(h, 0); return; }
        const row = CORPL.layouts[r][o.r];
        const x0 = row[o.i].c - tokW(row[o.i].tk) / 2 - 10, x1 = row[o.i + 1].c + tokW(row[o.i + 1].tk) / 2 + 10;
        set(h, { x: x0, y: CORPL.rowY(o.r) - 46, width: x1 - x0, height: 92 });
        show(h, p(t, q.c + 0.15 + i * 0.18, 0.2));
      });
      const titles = ['① count every neighbouring pair', '② merge the most frequent pair', '③ record it as a new token'];
      set(stepTitle, { text: phase >= 0 && phase < 3 ? titles[phase] : '', fill: phase >= 0 && phase < 3 ? LN[phase][1] : C.ink });
      const nSeen = occ.filter((_, i) => t >= q.c + 0.15 + i * 0.18).length;
      set(pairChip.tx, { text: key ? `${RL[r][0]} + ${RL[r][1]}  ×${phase === 0 ? nSeen : occ.length}` : '' });
      move(pairChip.g, LPX + 690, 150); show(pairChip.g, pL * (phase === 0 || phase === 1 ? 1 : 0));
      // record: the merged token flies into its numbered box
      trayTiles.forEach((tt, i) => {
        const slotX = LPX + 56 + i * 156, slotY = 740;
        if (t >= RS[i].d) {
          const k = p(t, RS[i].d, 0.7, easeOut);
          const pc2 = pairCounts(WL, RL.slice(0, i));
          const first = pc2.occ.find(o => o.key === RL[i].join(' '));
          const lay = CORPL.layouts[i + 1][first.r].find(it => it.tk === RL[i][0] + RL[i][1]) || CORPL.layouts[i + 1][first.r][0];
          const sx = LPX + lay.c * LPS, sy = LPY + CORPL.rowY(first.r) * LPS;
          move(tt.g, lerp(sx, slotX, k), lerp(sy, slotY, k) - Math.sin(Math.PI * k) * 60, lerp(0.8, 1, k));
          show(tt.g, pL); set(tt.glow, { opacity: 0.5 * vis(t, RS[i].d, RS[i].d + 1.4, 0.2, 0.6) });
        } else show(tt.g, 0);
      });
      traySlots.forEach(sl => show(sl, pL));
    } else { trayTiles.forEach(tt => show(tt.g, 0)); traySlots.forEach(sl => show(sl, 0)); show(pairChip.g, 0); }
    // chunks before counting
    const pC = vis(t, T.chunks - 0.4, T.loop + 0.3, 0.5, 0.5);
    show(CH, Math.min(pC, pL));
    const ck = p(t, T.chunks + 0.6, 1.0, easeOut);
    show(fullStr, 1 - p(t, T.chunks + 0.4, 0.3)); move(fullStr, 960, 940);
    const cxs = rowX(chunkTiles, 960, lerp(0, 26, ck));
    chunkTiles.forEach((c, i) => { move(c.g, cxs[i], 940 - 10 * Math.sin(ck * Math.PI)); show(c.g, p(t, T.chunks + 0.5, 0.3)); });

    // ---------- sources stream into the tokenizer; the vocabulary grows ----------
    const pG = vis(t, T.large - 0.3, T.special + 0.4, 0.6, 0.3);
    const fly = p(t, T.vocab - 0.4, 1.8, easeIO);
    show(BIG, pG * (1 - fly)); show(VCELLS, pG);
    if (pG > 0) {
      const named = [T.books, T.books + 0.9, T.books + 2.1, T.books + 2.9];
      lanes.forEach((ln, li) => {
        const on = p(t, T.large + li * 0.25, 0.6);
        const lit = p(t, named[li] - 0.1, 0.4);
        show(ln.g, on * (0.5 + 0.5 * lit)); show(ln.path, on * (0.4 + 0.6 * lit));
        set(ln.lab, { 'font-size': 24 + 4 * vis(t, named[li] - 0.1, named[li] + 1.0, 0.2, 0.4) });
        ln.parts.forEach((pg, k) => {
          const f = ((t - T.large) * (0.16 + 0.03 * li) + k / ln.parts.length + hash(li) * 0.3) % 1;
          const pt = pointOn(ln.path, f);
          move(pg, pt.x, pt.y, lerp(1, 0.55, f));
          show(pg, on * Math.min(1, f * 6, (1 - f) * 5) * (t > T.large ? 1 : 0));
        });
      });
      outParts.forEach((op, k) => {
        const f = ((t - T.large) * 0.5 + k / outParts.length) % 1;
        const pt = pointOn(outPath, f); move(op.g, pt.x, pt.y, lerp(0.8, 1, f));
        show(op.g, (t > T.large + 1 ? 1 : 0) * Math.min(1, f * 6, (1 - f) * 6) * (1 - p(t, T.twoH + 0.8, 0.5)));
      });
      set(machGear, { transform: `scale(1.3) rotate(${(t - T.large) * 70})` });
      set(machGlow, { opacity: 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(t * 5)) });
      // vocabulary grows towards the chosen size
      const grow = p(t, T.large + 1.5, (T.twoH + 1.2) - (T.large + 1.5), x => x);
      const shownN = 1 - Math.pow(1 - grow, 1.6);
      vocCells.forEach((vc, i) => {
        const k = clamp((shownN * 1.08 - vc.order) * 8);
        // "that list is the vocabulary": every cell flies into the shelf below
        const ci = i % 5, rj = Math.floor(i / 5) % 5;
        const fk = clamp((fly * 1.4 - vc.order * 0.4));
        const fe = easeIO(fk);
        const x = lerp(VX + (i % VC) * CW + CW / 2, 200 + ci * 380, fe), y = lerp(VY + Math.floor(i / VC) * CHh + CHh / 2, 370 + rj * 110, fe) - Math.sin(fe * Math.PI) * 120;
        show(vc.g, k * (1 - p(t, [T.contains, T.parts, T.punct, T.punct + 0.8, T.special][ci] - 0.4, 0.4)));
        set(vc.g, { transform: `translate(${x} ${y}) scale(${lerp(1.6, 1, k) * lerp(1, 1.5, fe)})` });
      });
      const n = Math.round(201088 * shownN);
      set(bigCounter, { text: n.toLocaleString('en-US') });
      show(bigCounter, p(t, T.large + 1.5, 0.5)); show(bigSub, p(t, T.large + 1.5, 0.5));
      set(bigSub, { text: t >= T.twoH ? 'entries · about two hundred thousand' : 'entries' });
      // the chosen size: a target line the vocabulary fills up to
      const ly = VY - 8;
      set(sizeLine, { y1: ly, y2: ly }); set(sizeLab, { x: VX + VC * CW + 16, y: ly - 18, 'text-anchor': 'end' });
      show(sizeLine, vis(t, T.chosen - 0.3, T.example + 0.5, 0.4, 0.5)); show(sizeLab, vis(t, T.chosen - 0.3, T.example + 0.5, 0.4, 0.5));
      set(vocPanel, { 'stroke-width': 3 + 4 * vis(t, T.twoH, T.twoH + 1.6, 0.2, 0.6), stroke: t > T.chosen ? mix(C.teal, C.amber, vis(t, T.chosen, T.example, 0.4, 0.6)) : C.teal });
      // gpt-oss: the real example
      const ob = p(t, T.example + 1.0, 0.6, easeBack);
      move(ossBadge, VX + VC * CW / 2, 110, Math.max(0.01, ob)); show(ossBadge, clamp(ob * 1.5));
      set(ossIc, { transform: `rotate(${t * 40} -200 0)` });
      show(vocTitle, 1 - ob);
    }

    // ---------- vocabulary shelf ----------
    const pV = vis(t, T.vocab - 0.3, T.two - 0.3, 0.6, 0.6);
    show(VOC, pV);
    if (pV > 0) {
      show(vocHead.g, p(t, T.vocab - 0.1, 0.5)); move(vocHead.g, 960, 150, lerp(0.6, 1, p(t, T.vocab - 0.1, 0.6, easeBack)));
      const at = [T.contains, T.parts, T.punct, T.punct + 0.8, T.special];
      vocCols.forEach((vc, i) => {
        const o = p(t, at[i] - 0.2, 0.5);
        show(vc.g, 0.15 * p(t, T.vocab + 0.4, 0.6) + 0.85 * o);
        move(vc.g, 0, (1 - o) * 40);
        vc.items.forEach((it, j) => show(it.g, p(t, at[i] + j * 0.1, 0.3)));
        if (i === 4) vc.items.forEach(it => set(it.glow, { opacity: vis(t, T.special, T.two) * (0.3 + 0.3 * Math.sin(t * 4)) }));
        set(vc.bg, { 'stroke-width': i === 4 ? 2 + 4 * vis(t, T.remember - 0.3, T.two) : 2 });
      });
    }

    // ---------- frozen rules, then separate jobs ----------
    const pF = p(t, T.two - 0.3, 0.6);
    show(FRZ, pF);
    if (pF > 0) {
      const ck3 = vis(t, T.type - 0.3, T.second - 0.2, 0.5, 0.6);
      show(chat, ck3); move(chat, 1260, 300);
      const typed = 'Hello, playing today?';
      set(chatTx, { text: typed.slice(0, Math.floor(pl(t, T.type, 1.8) * typed.length)) });
      const oxs = rowX(chatOut, 1260, 12);
      chatOut.forEach((c, i) => { show(c.g, Math.min(ck3, p(t, T.type + 2.2 + i * 0.12, 0.4))); move(c.g, oxs[i], 480); });
      const sepK = p(t, T.second - 0.2, 0.8);
      show(stage1, sepK); show(stage2, p(t, T.second + 1.6, 0.8));
      move(stage1, 440, 560, lerp(0.8, 1, sepK));
      move(stage2, 1320, 560, lerp(0.8, 1, p(t, T.second + 1.6, 0.8, easeBack)));
      s2Box.think(t, 0.8);
      set(sArrow, { d: 'M 690 560 L 960 560 M 935 538 L 962 560 L 935 582' });
      draw(sArrow, p(t, T.built, 0.8));
      s1Lock.update(t, T.stays - 0.4, 440 + 230 * lerp(0.8, 1, sepK), 560 - 150 * lerp(0.8, 1, sepK), 1);
      set(BOOK, { transform: `translate(${-650 - 400 * sepK} ${-200})` });
      show(BOOK, Math.min(bookO, 1 - sepK));
    }
  };
}
