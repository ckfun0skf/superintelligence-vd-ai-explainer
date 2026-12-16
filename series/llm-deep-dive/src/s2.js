// Section 2 — The tokenizer: cutting text into pieces.
import { el, set, show, move, g, txt, rect, draw, p, pl, vis, lerp, clamp, easeOut, easeBack, mix, hash, C, MONO } from './engine.js';
import { tile, rowX, modelBox, icon, pill, TILE, textW } from './kit.js';

export function createS2(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    only: a('A neural network can only'), numbers: a('work with numbers'), before: a('So before anything'), cut: a('cut into pieces'), getNum: a('each piece has to get'),
    tool: a('The tool that does this'), tokenizer: a('called a tokenizer'), eachPiece: a('and each piece is called'), token: a('a token', 12),
    whole: a('Why not just use whole'), tooMany: a('far too many'), names: a('names, typos'), never: a('A list of every'), finished: a('never be finished'),
    letters: a('Why not single letters'), chain: a('becomes a very long'), harder: a('has to work much harder'),
    middle: a('Tokenizers find a middle'), common: a('Common words stay'), rarer: a('Rarer words are split'),
    playing: a('So "playing" might'), plus: a('plus "ing"'), unseen: a('and a word the'), smaller: a('smaller pieces it knows'),
    id: a('Each piece then gets'), label: a('That number is just'), ticket: a('like a ticket'), t412: a('Token 412'), bigger: a('is not "bigger"'), t7: a('than token 7'),
    end: cue.duration,
  };

  const SENT = ['The', ' cat', ' sat', ' on', ' the', ' mat', '.'];
  const IDS = [791, 8415, 7731, 389, 279, 5634, 13];

  // ---------- model and tokenizer machine ----------
  const MB = modelBox(root, 300, 260, { layers: 6, label: 'MODEL' });
  const textStr = txt(root, 0, 0, 'The cat sat on the mat.', { size: 56, weight: 700, fill: C.ink });
  const bump = txt(root, 0, 0, '✕', { size: 70, weight: 800, fill: C.red });
  const MACH = g(root);
  const machGlow = rect(MACH, -190, -150, 380, 300, { r: 40, fill: C.amber, stroke: 'none', attrs: { opacity: 0.1, filter: 'url(#glowBig)' } });
  rect(MACH, -180, -140, 360, 280, { r: 36, fill: '#1a1508', stroke: C.amber, sw: 4 });
  const blade = el('path', { d: 'M 0 -110 L 0 110', stroke: C.amber, 'stroke-width': 5, 'stroke-dasharray': '14 10' }, MACH);
  const gearA = icon(MACH, 'gear', 1, C.amber); move(gearA, -80, -30, 0.9);
  const gearB = icon(MACH, 'gear', 1, C.amber); move(gearB, 70, 40, 0.7);
  const machLabel = txt(MACH, 0, 190, 'TOKENIZER', { size: 38, weight: 800, fill: C.amber, ls: '0.14em' });
  const outTiles = SENT.map((w, i) => tile(root, w.trim(), { ci: i, size: 42, id: String(IDS[i]) }));
  const tokBrace = g(root);
  el('path', { d: 'M -60 0 Q -60 -24 -30 -24 L -8 -24 L 0 -40 L 8 -24 L 30 -24 Q 60 -24 60 0', fill: 'none', stroke: C.teal, 'stroke-width': 4 }, tokBrace);
  txt(tokBrace, 0, -70, 'token', { size: 34, weight: 800, fill: C.teal });

  // ---------- endless word list ----------
  const LIST = g(root);
  const clipId = 'clipList';
  const cp = el('clipPath', { id: clipId }, root);
  rect(cp, 660, 150, 600, 760, { r: 24 });
  rect(LIST, 660, 150, 600, 760, { r: 24, fill: '#0c1925', stroke: '#2b4559', sw: 2 });
  const listInner = g(LIST, { 'clip-path': `url(#${clipId})` });
  const WORDS = ['aardvark', 'apple', 'bank', 'bonjour', 'café', 'cat', 'ChatGPT', 'def main():', 'dog', 'gonna', 'hello', 'Hsinchu', 'kitten', 'lol', 'naïve', 'Ollie', 'playing',
    'Taipei101', 'teh', 'thx', 'unbelievably', 'yeet', 'x += 1', 'zebra', 'zzz', 'Zürich', '#hashtag', 'covid-19', 'iPhone', 'brb', 'Kaohsiung', 'selfie', 'u2', 'sus', 'GPT-5'];
  const listRows = Array.from({ length: 16 }, (_, i) => txt(listInner, 700, 0, '', { size: 36, weight: 600, anchor: 'start', fill: C.dim, mono: true }));
  const counter = txt(LIST, 960, 960, '', { size: 40, weight: 800, fill: C.amber, mono: true });
  const flyers = ['Taipei101', 'lol', 'def main():', 'teh', 'yeet', 'bonjour'].map((w, i) => pill(root, w, { size: 30, color: TILE[i + 1], mono: true }));

  // ---------- letters chain ----------
  const LET = g(root);
  const letters = 'The cat sat on the mat.'.split('').map((c, i) => tile(LET, c === ' ' ? '␣' : c, { size: 34, w: 54, color: c === ' ' ? '#475569' : TILE[i % 8], mono: true }));
  const arcs = Array.from({ length: 26 }, () => el('path', { d: '', fill: 'none', stroke: C.violet, 'stroke-width': 2.5, opacity: 0.5 }, LET));

  // ---------- slider: words ↔ letters ----------
  const SL = g(root);
  el('line', { x1: -420, y1: 0, x2: 420, y2: 0, stroke: '#35546a', 'stroke-width': 8, 'stroke-linecap': 'round' }, SL);
  txt(SL, -420, -50, 'whole words', { size: 28, weight: 700, fill: C.dim });
  txt(SL, 420, -50, 'single letters', { size: 28, weight: 700, fill: C.dim });
  const knob = el('circle', { r: 24, fill: C.teal, filter: 'url(#glow)' }, SL);
  const mid = txt(SL, 0, 60, 'tokens', { size: 30, weight: 800, fill: C.teal });

  // ---------- word splits ----------
  const SPL = [
    { w: 'the', parts: ['the'] }, { w: 'cat', parts: ['cat'] },
    { w: 'unbelievably', parts: ['un', 'believ', 'ably'] },
    { w: 'playing', parts: ['play', 'ing'] },
    { w: 'snorkeling', parts: ['snor', 'kel', 'ing'] },
  ].map((s, i) => {
    const whole = tile(root, s.w, { ci: i, size: 44 });
    const parts = s.parts.map((pp, j) => tile(root, pp, { ci: i + j * 3, size: 44 }));
    return { ...s, whole, parts };
  });
  const newBadge = pill(root, 'never seen', { size: 24, color: C.rose });

  // ---------- IDs, tickets, scale ----------
  const ID_T = [['play', 1363], ['ing', 278], ['un', 359], ['believ', 33585], ['ably', 2925]].map(([w, id], i) => tile(root, w, { ci: i + 2, size: 44, id: String(id) }));
  const TICK = g(root);
  rect(TICK, -150, -170, 300, 300, { r: 26, fill: '#101c27', stroke: '#3b5568', sw: 3 });
  rect(TICK, -100, -130, 200, 70, { r: 10, fill: '#04090e', stroke: '#2b4559', sw: 2 });
  const tickNow = txt(TICK, 0, -94, '', { size: 44, weight: 800, fill: C.red, mono: true });
  rect(TICK, -80, 96, 160, 16, { r: 6, fill: '#04090e', stroke: 'none' });
  const ticket = g(TICK);
  rect(ticket, -70, 0, 140, 120, { r: 8, fill: '#f1e9d6', stroke: '#c8b98f', sw: 2 });
  const ticketNum = txt(ticket, 0, 64, '', { size: 46, weight: 800, fill: '#1b2530', mono: true });
  const SCALE = g(root);
  el('path', { d: 'M -10 120 L 10 120 L 6 -60 L -6 -60 Z', fill: '#4b6578' }, SCALE);
  el('path', { d: 'M -80 130 L 80 130', stroke: '#4b6578', 'stroke-width': 10, 'stroke-linecap': 'round' }, SCALE);
  const beam = g(SCALE);
  el('line', { x1: -260, y1: 0, x2: 260, y2: 0, stroke: '#7f97a8', 'stroke-width': 8, 'stroke-linecap': 'round' }, beam);
  const panL = g(beam), panR = g(beam);
  [panL, panR].forEach((pn, i) => {
    el('path', { d: 'M 0 0 L -60 90 M 0 0 L 60 90', stroke: '#7f97a8', 'stroke-width': 3 }, pn);
    el('path', { d: 'M -80 90 L 80 90 Q 60 120 0 120 Q -60 120 -80 90 Z', fill: '#2b3f4e', stroke: '#7f97a8', 'stroke-width': 3 }, pn);
    move(pn, i ? 240 : -240, 0);
  });
  const w412 = tile(panL, '412', { size: 40, color: C.cyan, mono: true }); move(w412.g, 0, 60);
  const w7 = tile(panR, '7', { size: 40, color: C.violet, mono: true }); move(w7.g, 0, 60);
  const cmp = txt(root, 960, 210, '412  >  7 ?', { size: 64, weight: 800, fill: C.ink, mono: true });
  const cmpX = el('path', { d: 'M 760 170 L 1160 250 M 1160 170 L 760 250', stroke: C.red, 'stroke-width': 8, 'stroke-linecap': 'round' }, root);

  return function update(t) {
    // ===== 1. text bounces off the model, then goes through the tokenizer =====
    const p1 = vis(t, 0, T.whole - 0.2, 0.5, 0.6);
    show(MB.g, p1);
    move(MB.g, 1640, 480, 0.9);
    MB.think(t, 0.3 + 0.7 * vis(t, T.eachPiece + 1.2, T.whole));
    const tryK = p(t, T.only + 0.2, 1.4, easeOut);
    const back = p(t, T.numbers + 0.3, 0.5);
    const intoMach = p(t, T.before + 0.6, 1.6);
    const sx = lerp(lerp(420, 1220, tryK), 520, back);
    move(textStr, lerp(sx, 960, intoMach), 480);
    set(textStr, { 'font-size': 56 * (1 - 0.7 * intoMach) });
    show(textStr, p1 * (1 - p(t, T.before + 2.0, 0.3)));
    show(bump, vis(t, T.numbers - 0.1, T.numbers + 0.9, 0.15, 0.3));
    move(bump, 1450, 480, 1 + 0.2 * Math.sin(t * 20) * vis(t, T.numbers - 0.1, T.numbers + 0.9));
    const machO = Math.min(p(t, T.before - 0.2, 0.7, easeBack), 1 - p(t, T.whole - 0.6, 0.6));
    show(MACH, machO);
    move(MACH, 960, 480, 0.85 * machO + 0.15);
    set(gearA, { transform: `translate(-80 -30) scale(0.9) rotate(${t * 90})` });
    set(gearB, { transform: `translate(70 40) scale(0.7) rotate(${-t * 120})` });
    set(machGlow, { opacity: 0.08 + 0.2 * vis(t, T.tool, T.eachPiece, 0.3, 0.6) });
    set(machLabel, { fill: mix(C.amber, '#fff', vis(t, T.tokenizer, T.eachPiece, 0.2, 0.6)) });
    draw(blade, 1);
    set(blade, { 'stroke-dashoffset': -t * 60 });
    // pieces come out, get IDs, then flow into the model
    const xs = rowX(outTiles, 960, 12);
    const toModel = p(t, T.eachPiece + 1.2, 1.4);
    outTiles.forEach((tt, i) => {
      const k = p(t, T.cut + 0.2 + i * 0.22, 0.7, easeOut);
      const x0 = 960, y0 = 480;
      let x = lerp(x0, xs[i], k), y = lerp(y0, 760, k);
      const mk = clamp(toModel * 1.6 - i * 0.1);
      x = lerp(x, 1640, mk); y = lerp(y, 480, mk);
      move(tt.g, x, y, lerp(0.6, 1, k) * (1 - 0.7 * mk));
      show(tt.g, Math.min(k, p1) * (1 - p(t, T.eachPiece + 1.8 + i * 0.1, 0.4) * (mk > 0.95 ? 1 : 0)));
      show(tt.id, p(t, T.getNum + 0.2 + i * 0.12, 0.4));
      set(tt.glow, { opacity: 0.4 * vis(t, T.token - 0.1, T.token + 1.4) * (i === 1 ? 1 : 0) });
    });
    show(tokBrace, vis(t, T.token - 0.2, T.eachPiece + 1.5, 0.3, 0.3));
    move(tokBrace, xs[1], 700);

    // ===== 2. whole words: endless list =====
    const p2 = vis(t, T.whole - 0.2, T.letters - 0.2, 0.6, 0.6);
    show(LIST, p2);
    if (p2 > 0) {
      const speed = lerp(60, 520, p(t, T.names, 3)) ;
      const scroll = (t - T.whole) * 60 + Math.max(0, t - T.names) * speed;
      listRows.forEach((r, i) => {
        const pos = (i * 52 - scroll) % (16 * 52);
        const yy = 170 + ((pos + 16 * 52) % (16 * 52));
        const wi = Math.floor((i * 52 - scroll) / (16 * 52)) * 16 + i;
        set(r, { y: yy, text: WORDS[((wi % WORDS.length) + WORDS.length * 100) % WORDS.length] });
      });
      const n = Math.floor(lerp(50000, 1900000, pl(t, T.tooMany, 12)) + Math.max(0, t - T.never) * 91873);
      set(counter, { text: t >= T.finished ? `${n.toLocaleString('en-US')}+ … ∞` : `${n.toLocaleString('en-US')} words` });
    }
    flyers.forEach((f, i) => {
      const st = T.names + i * 0.7;
      const k = pl(t, st, 2.6);
      show(f.g, Math.min(vis(t, st, st + 2.6, 0.3, 0.4), p2));
      const side = i % 2 ? 1 : -1;
      move(f.g, 960 + side * lerp(700, 380, easeOut(k)), 220 + i * 110, 1);
    });

    // ===== 3. single letters: long chain =====
    const p3 = vis(t, T.letters - 0.2, T.middle + 0.4, 0.6, 0.6);
    show(LET, p3);
    if (p3 > 0) {
      const ex = p(t, T.letters + 0.6, 1.4, easeOut);
      letters.forEach((lt, i) => {
        const row = Math.floor(i / 12), col = i % 12;
        const x = 960 - 6 * 70 + col * 70 + 35, y = 470 + row * 110;
        const cx = 960 + (i - 11) * 18, cy = 480;
        move(lt.g, lerp(cx, x, ex), lerp(cy, y, ex), lerp(0.4, 1, ex));
      });
      // "which letters belong together": many arcs
      const ak = pl(t, T.harder, 4);
      arcs.forEach((ar, k) => {
        const i = Math.floor(hash(k) * 22), j = Math.min(22, i + 1 + Math.floor(hash(k + 9) * 5));
        const ri = Math.floor(i / 12), rj = Math.floor(j / 12);
        const xi = 960 - 6 * 70 + (i % 12) * 70 + 35, xj = 960 - 6 * 70 + (j % 12) * 70 + 35;
        const yi = 470 + ri * 110 - 40, yj = 470 + rj * 110 - 40;
        set(ar, { d: `M ${xi} ${yi} C ${xi} ${yi - 90 - k * 3} ${xj} ${yj - 90 - k * 3} ${xj} ${yj}` });
        draw(ar, clamp(ak * 26 - k));
      });
    }

    // ===== 4. middle ground slider + splits =====
    const p4 = vis(t, T.middle - 0.2, T.id - 0.2, 0.6, 0.6);
    show(SL, p4);
    move(SL, 960, 180);
    const sw = p(t, T.middle, 1.6);
    set(knob, { cx: lerp(-420, 0, sw) + Math.sin(t * 2) * 6 * (1 - sw) * 0 + (sw < 1 ? Math.sin(sw * 9) * 120 * (1 - sw) : 0) });
    show(mid, p(t, T.middle + 1.2, 0.5));
    SPL.forEach((s, i) => {
      const at = i < 2 ? T.common + i * 0.25 : i === 2 ? T.rarer : i === 3 ? T.playing : T.unseen + 0.4;
      const splitAt = i < 2 ? Infinity : i === 2 ? T.rarer + 1.2 : i === 3 ? T.plus - 0.5 : T.smaller - 0.3;
      const o = Math.min(p(t, at - 0.1, 0.5), p4);
      const y = 380 + i * 128;
      const sk = p(t, splitAt, 0.8, easeBack);
      show(s.whole.g, o * (1 - clamp(sk * 3)));
      move(s.whole.g, 960, y, 1 + 0.15 * vis(t, splitAt - 0.4, splitAt + 0.2, 0.2, 0.2));
      const px = rowX(s.parts, 960, 26);
      s.parts.forEach((pt, j) => {
        show(pt.g, s.parts.length > 1 ? o * clamp(sk * 3) : 0);
        move(pt.g, lerp(960, px[j], sk), y);
      });
      if (i < 2) set(s.whole.glow, { opacity: 0.3 * vis(t, T.common, T.rarer, 0.3, 0.5) });
    });
    show(newBadge.g, Math.min(vis(t, T.unseen + 0.6, T.id - 0.3, 0.4, 0.4), p4));
    move(newBadge.g, 1260, 380 + 4 * 128);

    // ===== 5. IDs are labels: ticket machine and level scale =====
    const p5 = p(t, T.id - 0.2, 0.6);
    show(TICK, p5 * (1 - p(t, T.t412 - 0.3, 0.5)));
    move(TICK, 1420, 500);
    const idx = rowX(ID_T, 640, 18);
    ID_T.forEach((tt, i) => {
      show(tt.g, Math.min(p(t, T.id - 0.2 + i * 0.1, 0.5), 1 - p(t, T.t412 - 0.4, 0.5)));
      move(tt.g, idx[i], 500);
      const fl = p(t, T.id + 0.6 + i * 0.18, 0.5);
      set(tt.g, { transform: `translate(${idx[i]} 500) scale(1 ${Math.abs(Math.cos(fl * Math.PI)) * 0.9 + 0.1})` });
      show(tt.id, fl > 0.5 ? 1 : 0);
      set(tt.glow, { opacity: i === 0 ? 0.35 * vis(t, T.ticket + 0.6, T.t412 - 0.4) : 0 });
    });
    const tk = pl(t, T.ticket, 1.4);
    move(ticket, 0, lerp(0, 160, easeOut(tk)));
    set(ticketNum, { text: '412' });
    set(tickNow, { text: t > T.ticket + 0.8 ? '412' : '411' });
    show(ticket, p(t, T.ticket - 0.2, 0.3));
    // the IDs flip on a small row of tiles first
    const sOn = p(t, T.t412 - 0.3, 0.6);
    show(SCALE, sOn);
    move(SCALE, 960, 600);
    const tip = Math.sin(clamp((t - T.t412) / 2.4) * Math.PI * 3) * 10 * (1 - pl(t, T.t412, 3.2));
    set(beam, { transform: `rotate(${tip})` });
    set(panL, { transform: `translate(-240 0) rotate(${-tip})` });
    set(panR, { transform: `translate(240 0) rotate(${-tip})` });
    show(cmp, p(t, T.bigger - 0.3, 0.5));
    draw(cmpX, p(t, T.t7 - 0.2, 0.6));
  };
}
