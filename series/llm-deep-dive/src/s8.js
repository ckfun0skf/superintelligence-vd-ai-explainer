// Section 8 — From text predictor to assistant.
import { el, set, show, move, g, txt, rect, draw, dial, person, p, pl, vis, lerp, clamp, easeOut, easeBack, mix, hash, C } from './engine.js';
import { tile, rowX, modelBox, qSlot, icon, pill, TILE, SPECIAL } from './kit.js';

export function createS8(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    pre: a('A pretrained model'), notYet: a("but it isn't yet"), ask: a('Ask it a question'), more: a('more questions'),
    further: a('So it is trained further'), req: a('a request, followed'), called: a('This is called instruction'),
    often: a('Often, people also compare'), pick: a('and pick the better'), guides: a('that preference guides'),
    notice: a('But notice'), job: a("the job still hasn't"), turned: a('The conversation is turned'), special: a('including those special'), still: a('And the model still does'), predict: a('predict the next token'),
    end: cue.duration,
  };

  // ---------- A. pretrained model just continues ----------
  const A = g(root);
  const doc = g(A);
  rect(doc, -520, -260, 1040, 520, { r: 26, fill: '#0c1925', stroke: '#35546a', sw: 3 });
  txt(doc, -480, -210, 'pretrained model · continuing text', { size: 26, weight: 700, fill: C.dim, anchor: 'start' });
  const docLines = ['What is photosynthesis?', 'What is respiration?', 'What is a cell wall?', 'What is chlorophyll? What is…'].map((s, i) =>
    txt(doc, -460, -120 + i * 90, s, { size: 40, weight: 600, anchor: 'start', fill: i ? '#7f97a8' : C.ink }));
  const docQ = qSlot(doc, { size: 30 });
  const contTx = txt(doc, -460, -120, '', { size: 40, weight: 600, anchor: 'start', fill: C.ink });
  const contModel = modelBox(A, 200, 160, { layers: 4 });
  const docX = el('path', { d: 'M -100 -20 L 100 20', stroke: C.red, 'stroke-width': 0 }, doc);

  // ---------- B. instruction tuning ----------
  const B = g(root);
  const tuneModel = modelBox(B, 300, 260, { layers: 6, label: 'INSTRUCTION TUNING' });
  move(tuneModel.g, 1380, 520);
  const pairs = [['Explain gravity simply.', 'Gravity pulls things toward each other…'], ['Write a haiku about rain.', 'Soft rain on the roof…'], ['How do I boil an egg?', 'Place the egg in boiling water…']].map((pr, i) => {
    const gg = g(B);
    rect(gg, -340, -70, 680, 140, { r: 20, fill: '#0c1925', stroke: '#2b4559', sw: 2 });
    rect(gg, -320, -54, 640, 50, { r: 12, fill: '#10283a', stroke: C.cyan, sw: 2 });
    txt(gg, -300, -28, pr[0], { size: 26, weight: 700, anchor: 'start', fill: C.cyan });
    rect(gg, -320, 6, 640, 50, { r: 12, fill: '#0f2a22', stroke: C.green, sw: 2 });
    txt(gg, -300, 32, pr[1], { size: 26, weight: 600, anchor: 'start', fill: C.green });
    return gg;
  });
  const tDials = [0, 1, 2, 3].map(i => { const d = dial(B, 24); move(d.g, 1290 + i * 60, 760); return d; });
  // preference: two answers, a person picks one
  const PREF = g(root);
  const ansA = g(PREF), ansB = g(PREF);
  [ansA, ansB].forEach((gg, i) => {
    const bg = rect(gg, -300, -150, 600, 300, { r: 24, fill: '#0c1925', stroke: '#35546a', sw: 3 });
    txt(gg, 0, -100, i ? 'answer B' : 'answer A', { size: 28, weight: 800, fill: C.dim });
    for (let k = 0; k < 4; k++) rect(gg, -240, -40 + k * 44, 480 - (k === 3 ? 180 : 0) - (i ? 60 * (k % 2) : 0), 22, { r: 8, fill: '#1f3344', stroke: 'none' });
    gg.bg = bg;
  });
  move(ansA, 560, 480); move(ansB, 1360, 480);
  const human = person(PREF, 1.6, C.dim); move(human, 960, 860);
  const thumb = icon(PREF, 'thumb', 1, C.green);
  const prefArrow = el('path', { d: 'M 960 780 C 960 700 640 720 600 640', fill: 'none', stroke: C.green, 'stroke-width': 5, 'stroke-dasharray': '8 8' }, PREF);

  // ---------- C. a chat becomes tokens ----------
  const CH = g(root);
  const bubbles = [
    { who: 'user', text: 'What is photosynthesis?', x: 1200, c: C.cyan },
    { who: 'assistant', text: 'Plants turn sunlight into sugar…', x: 720, c: C.green },
  ].map((b, i) => {
    const gg = g(CH);
    rect(gg, -360, -55, 720, 110, { r: 40, fill: mix('#0c1925', b.c, 0.15), stroke: b.c, sw: 3 });
    txt(gg, -320, 2, b.text, { size: 34, weight: 600, anchor: 'start' });
    txt(gg, -320, -84, b.who, { size: 24, weight: 800, fill: b.c, anchor: 'start' });
    return { ...b, g: gg };
  });
  const TOK = ['‹user›', 'What', ' is', ' photo', 'synthesis', '?', '‹end›', '‹assistant›'];
  const tokTiles = TOK.map((w, i) => tile(CH, w.trim(), { size: 34, mono: true, color: w.startsWith('‹') ? SPECIAL : TILE[i % 8] }));
  const tSlot = qSlot(CH, { size: 34 });
  const tModel = modelBox(CH, 260, 200, { layers: 5 });

  return function update(t) {
    // ---------- A ----------
    const pA = vis(t, 0, T.further - 0.2, 0.5, 0.6);
    show(A, pA);
    if (pA > 0) {
      move(doc, 960, 520, lerp(0.85, 1, p(t, 0.1, 0.8, easeBack)));
      // first it just continues a story, word by word
      const story = 'The river flowed past the old mill, and the miller…';
      const nc = Math.floor(clamp((t - 0.6) / ((T.ask - 1.2) - 0.6)) * story.length);
      set(contTx, { text: story.slice(0, nc) }); show(contTx, 1 - p(t, T.ask - 0.8, 0.4));
      contModel.think(t, 0.7); move(contModel.g, 960, 900); show(contModel.g, vis(t, 0.2, T.further, 0.5, 0.4));
      docLines.forEach((l, i) => show(l, i === 0 ? p(t, T.ask - 0.4, 0.4) : p(t, T.ask + 0.8 + i * 0.7, 0.4)));
      move(docQ.g, 520, -120 + Math.min(3, Math.floor(Math.max(0, t - T.ask - 0.8) / 0.7) + 1) * 90 - 90);
      docQ.pulse(t); show(docQ.g, vis(t, T.ask, T.further, 0.3, 0.3) * 0);
      show(doc, p(t, 0.1, 0.5));
    }
    // ---------- B ----------
    const pB = vis(t, T.further - 0.2, T.often - 0.2, 0.6, 0.6);
    show(B, pB);
    if (pB > 0) {
      tuneModel.think(t, 0.8);
      pairs.forEach((pr, i) => {
        const k = ((t - T.further) * 0.22 + i * 0.33) % 1;
        const on = p(t, T.further + i * 0.6, 0.4);
        move(pr, lerp(260, 1100, k), 300 + i * 180 + Math.sin(k * Math.PI) * -20, lerp(1, 0.5, Math.max(0, k - 0.7) / 0.3));
        show(pr, on * clamp((1 - k) * 4) * clamp(k * 8));
      });
      tDials.forEach((d, i) => d.setValue(Math.sin(i * 2) + 0.5 * Math.sin(t * 1.6 + i)));
    }
    const pP = vis(t, T.often - 0.2, T.notice - 0.2, 0.6, 0.6);
    show(PREF, pP);
    if (pP > 0) {
      const pick = p(t, T.pick, 0.6);
      set(ansA.bg, { stroke: mix('#35546a', C.green, pick), 'stroke-width': 3 + 3 * pick });
      show(ansB, 1 - 0.5 * pick);
      draw(prefArrow, pick);
      move(thumb, 560, 300, 0.9 * p(t, T.pick + 0.4, 0.4, easeBack)); show(thumb, p(t, T.pick + 0.4, 0.4));
      move(ansA, 560, 480 - 8 * Math.sin(t * 3) * pick);
    }
    // ---------- C ----------
    const pC = p(t, T.notice - 0.2, 0.6);
    show(CH, pC);
    if (pC > 0) {
      const dis = p(t, T.turned + 0.6, 1.4);
      bubbles.forEach((b, i) => { show(b.g, (1 - dis) * (i === 0 ? 1 : 1)); move(b.g, b.x, 300 + i * 170 - dis * 30); });
      const xs = rowX([...tokTiles, tSlot], 960, 12);
      tokTiles.forEach((tt, i) => {
        const k = clamp(dis * 1.6 - i * 0.08);
        move(tt.g, lerp(1100, xs[i], k), lerp(300, 720, k)); show(tt.g, k);
        if (TOK[i].startsWith('‹')) set(tt.glow, { opacity: vis(t, T.special, T.still, 0.4, 0.6) * (0.3 + 0.3 * Math.sin(t * 5)) });
      });
      move(tSlot.g, xs[xs.length - 1], 720); tSlot.pulse(t); show(tSlot.g, p(t, T.still, 0.5));
      move(tModel.g, 960, 420); show(tModel.g, p(t, T.still - 0.3, 0.6)); tModel.think(t, 1);
      // a hint of the job: model looks at the row, points to the slot
      show(bubbles[1].g, (1 - dis) * 0.5);
    }
  };
}
