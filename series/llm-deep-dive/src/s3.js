// Section 3 — How a tokenizer is trained (toy Byte Pair Encoding).
import { el, set, show, move, g, txt, rect, draw, pointOn, p, pl, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { tile, rowX, modelBox, icon, pill, TILE, SPECIAL, textW } from './kit.js';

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
    tiny: a("Let's train a tiny"), lettersUse: a("We'll use letters"), bytes: a('called bytes'), same: a('the idea is the same'),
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

  // ======== letters vs bytes ========
  const BYTE = g(root);
  const pTile = tile(BYTE, 'p', { size: 70, w: 120, color: '#7f97a8', mono: true });
  const bTile = tile(BYTE, '01110000', { size: 52, color: C.cyan, mono: true });
  const bArrow = el('path', { d: 'M -60 0 L 60 0 M 40 -16 L 60 0 L 40 16', stroke: C.dim, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, BYTE);
  const bLab1 = txt(BYTE, -260, 110, 'letter', { size: 30, weight: 700, fill: C.dim });
  const bLab2 = txt(BYTE, 260, 110, 'byte', { size: 30, weight: 700, fill: C.cyan });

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
  const bookLock = icon(BOOK, 'lock', 1, C.amber);

  // ======== loop diagram ========
  const LOOP = g(root);
  const LN = [['Count', C.amber], ['Merge', C.teal], ['Record', C.violet], ['Repeat', C.cyan]];
  const loopRing = el('circle', { r: 230, fill: 'none', stroke: '#2b4559', 'stroke-width': 6, 'stroke-dasharray': '4 14' }, LOOP);
  const loopNodes = LN.map(([n, c], i) => {
    const ang = -Math.PI / 2 + i * Math.PI / 2;
    const gg = g(LOOP);
    const bg = el('circle', { r: 92, fill: '#0c1925', stroke: c, 'stroke-width': 4 }, gg);
    txt(gg, 0, 2, n, { size: 34, weight: 800, fill: c });
    move(gg, Math.cos(ang) * 230, Math.sin(ang) * 230);
    return { g: gg, bg, c, ang };
  });
  const loopDot = el('circle', { r: 16, fill: C.ink, filter: 'url(#glow)' }, LOOP);
  const CH = g(root);
  const chunkWords = ['The', ' cat', ' sat', ' on', ' the', ' mat', '.'];
  const chunkTiles = chunkWords.map((w, i) => pill(CH, w.replace(' ', '␣'), { size: 30, color: TILE[i], mono: true }));
  const fullStr = txt(CH, 0, 0, 'The cat sat on the mat.', { size: 44, weight: 700, mono: true });

  // ======== big data → library → counter ========
  const BIG = g(root);
  const bookIcons = Array.from({ length: 28 }, (_, i) => {
    const gg = g(BIG);
    const kinds = ['book', 'globe', 'chat', 'gear'];
    icon(gg, kinds[i % 4], 0.5, TILE[i % 8]);
    return gg;
  });
  const lib = g(BIG);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 14; j++) rect(lib, -330 + j * 47, -170 + i * 92, 38, 80, { r: 5, fill: mix('#3a2c10', TILE[(i * 3 + j) % 8], 0.35), stroke: '#00000055', sw: 2 });
  const libShelves = [0, 1, 2, 3].map(i => el('rect', { x: -350, y: -86 + i * 92, width: 700, height: 8, fill: '#6b5a2e' }, lib));
  const bigCounter = txt(BIG, 960, 860, '', { size: 96, weight: 800, fill: C.amber, mono: true });
  const bigSub = txt(BIG, 960, 940, 'tokens in the gpt-oss vocabulary', { size: 30, weight: 700, fill: C.dim });
  const dial = g(BIG);
  el('circle', { r: 70, fill: '#1d1a10', stroke: C.amber, 'stroke-width': 5 }, dial);
  const dialNeedle = el('line', { x1: 0, y1: 0, x2: 0, y2: -56, stroke: C.amber, 'stroke-width': 8, 'stroke-linecap': 'round' }, dial);
  txt(dial, 0, 104, 'vocabulary size', { size: 26, weight: 700, fill: C.amber });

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

  // ======== frozen + separate jobs ========
  const FRZ = g(root);
  const chat = g(FRZ);
  rect(chat, -360, -50, 720, 100, { r: 50, fill: '#0f1e2b', stroke: '#35546a', sw: 3 });
  const chatTx = txt(chat, -320, 2, '', { size: 38, weight: 600, anchor: 'start' });
  const chatOut = ['Hello', ',', ' play', 'ing', ' today', '?'].map((w, i) => tile(FRZ, w.trim(), { ci: i, size: 36, mono: true }));
  const stage1 = g(FRZ), stage2 = g(FRZ);
  rect(stage1, -230, -150, 460, 300, { r: 28, fill: '#18140b', stroke: C.amber, sw: 3 });
  txt(stage1, 0, -100, '1 · tokenizer training', { size: 32, weight: 800, fill: C.amber });
  const s1Book = icon(stage1, 'book', 1, C.amber); move(s1Book, -40, 30, 1);
  const s1Lock = icon(stage1, 'lock', 0.9, C.amber); move(s1Lock, 80, 30, 0.9);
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
    // ---------- letters vs bytes ----------
    const pB = vis(t, T.lettersUse - 0.3, T.four - 0.2, 0.5, 0.6);
    show(BYTE, pB);
    move(BYTE, 960, 500);
    move(pTile.g, lerp(0, -260, p(t, T.bytes - 0.8, 0.8)), 0);
    show(bTile.g, p(t, T.bytes - 0.2, 0.6)); move(bTile.g, 260, 0, lerp(0.6, 1, p(t, T.bytes - 0.2, 0.6, easeBack)));
    show(bArrow, p(t, T.bytes - 0.5, 0.5)); show(bLab1, p(t, T.bytes - 0.5, 0.5)); show(bLab2, p(t, T.bytes, 0.5));

    // ---------- corpus 1: words → letters → merges ----------
    const p1 = vis(t, T.four - 0.2, T.bigger + 0.6, 0.6, 0.7);
    const spl = p(t, T.split, 1.2);
    wordLabels.forEach((wl, i) => {
      show(wl, Math.min(p(t, T.play + i * 0.8, 0.4), 1 - spl));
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
    const lockK = p(t, T.frozen + 0.4, 0.6, easeBack);
    show(bookLock, lockK); move(bookLock, BX + 540, 830, 1.3 * lockK);
    set(BOOK, { transform: t > T.two - 0.4 ? `translate(${lerp(0, -650, p(t, T.two - 0.4, 0.01))} ${-200})` : '' });

    // ---------- loop ----------
    const pL = vis(t, T.heart - 0.2, T.large - 0.2, 0.6, 0.6);
    show(LOOP, pL);
    move(LOOP, 960, 520, lerp(1, 0.7, p(t, T.realAdd - 0.3, 0.8)));
    if (pL > 0) {
      const lit = [T.cnt, T.mrg, T.rec, T.rep];
      loopNodes.forEach((n, i) => {
        const on = p(t, lit[i] - 0.1, 0.4);
        set(n.bg, { fill: mix('#0c1925', n.c, 0.25 * on), 'stroke-width': 3 + 4 * on });
        show(n.g, 0.35 + 0.65 * on);
      });
      const ang = -Math.PI / 2 + Math.max(0, t - T.cnt) * 1.6;
      set(loopDot, { cx: Math.cos(ang) * 230, cy: Math.sin(ang) * 230 });
      show(loopDot, p(t, T.cnt, 0.4));
      set(loopRing, { 'stroke-dashoffset': -t * 30 });
    }
    // chunks before counting
    const pC = vis(t, T.chunks - 0.4, T.loop + 0.3, 0.5, 0.5);
    show(CH, Math.min(pC, pL));
    const ck = p(t, T.chunks + 0.6, 1.0, easeOut);
    show(fullStr, 1 - p(t, T.chunks + 0.4, 0.3)); move(fullStr, 960, 940);
    const cxs = rowX(chunkTiles, 960, lerp(0, 26, ck));
    chunkTiles.forEach((c, i) => { move(c.g, cxs[i], 940 - 10 * Math.sin(ck * Math.PI)); show(c.g, p(t, T.chunks + 0.5, 0.3)); });

    // ---------- big data, library, vocabulary size ----------
    const pG = vis(t, T.large - 0.3, T.vocab - 0.2, 0.6, 0.6);
    show(BIG, pG);
    if (pG > 0) {
      const into = p(t, T.keeps - 0.5, 1.6);
      bookIcons.forEach((b, i) => {
        const ang = hash(i + 3) * Math.PI * 2, r = 380 + hash(i + 7) * 180;
        const k = ((t - T.large) * 0.25 + hash(i)) % 1;
        const x = 960 + Math.cos(ang + t * 0.15) * r * (1 - into * 0.9) * (1 - k * 0.3);
        const y = 460 + Math.sin(ang + t * 0.15) * r * 0.55 * (1 - into * 0.9);
        move(b, x, y, 0.9 * (1 - into * 0.7));
        show(b, p(t, T.large + i * 0.08, 0.5) * (1 - into) * (i >= 12 && t < T.books ? 0 : 1));
      });
      show(lib, p(t, T.keeps, 0.8)); move(lib, 960, 430, lerp(0.4, 1, p(t, T.keeps, 1.2, easeOut)));
      const ck2 = p(t, T.chosen - 0.4, (T.twoH + 1.5) - (T.chosen - 0.4), x => x);
      const n = Math.round(201088 * (1 - Math.pow(1 - ck2, 2.2)));
      set(bigCounter, { text: n.toLocaleString('en-US') });
      show(bigCounter, p(t, T.chosen - 0.4, 0.5)); show(bigSub, p(t, T.example, 0.6));
      show(dial, p(t, T.chosen - 0.4, 0.5)); move(dial, 1560, 820, 0.9);
      set(dialNeedle, { transform: `rotate(${-130 + 260 * ck2})` });
    }

    // ---------- vocabulary shelf ----------
    const pV = vis(t, T.vocab - 0.3, T.two - 0.3, 0.6, 0.6);
    show(VOC, pV);
    if (pV > 0) {
      const at = [T.contains, T.parts, T.punct, T.punct + 0.8, T.special];
      vocCols.forEach((vc, i) => {
        const o = p(t, at[i] - 0.2, 0.5);
        show(vc.g, 0.15 + 0.85 * o);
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
      show(s1Lock, p(t, T.stays - 0.4, 0.5));
      set(BOOK, { transform: `translate(${-650 - 400 * sepK} ${-200})` });
      show(BOOK, Math.min(bookO, 1 - sepK));
    }
  };
}
