// Section 9 — Cutting the tail (top-k, top-p), the full journey of one token,
// who sets the dials, and the ChatGPT app vs an API order form.
import { el, set, show, move, g, txt, rect, draw, p, vis, lerp, clamp, easeOut, easeBack, easeIO, mix, hash, C } from './engine.js';
import { modelBox, pill, icon, lockBadge } from './kit.js';
import { TOP, TAIL, probs, topP } from './model.js';
import { wheel, probStrip, tempGauge, chatWindow, COLORS, LABELS, fmtPct } from './kit4.js';

const P1 = probs(1);

/** A labelled slider: set(v) with v in 0..1, readout text. */
function slider(parent, label, w, color) {
  const gg = g(parent);
  txt(gg, -w / 2, -30, label, { size: 26, weight: 800, fill: color, anchor: 'start' });
  rect(gg, -w / 2, -6, w, 12, { r: 6, fill: '#1c2f3e', stroke: 'none' });
  const fill = rect(gg, -w / 2, -6, 0, 12, { r: 6, fill: color, stroke: 'none' });
  const halo = el('circle', { r: 16, fill: 'none', stroke: color, 'stroke-width': 3, opacity: 0 }, gg);
  const knob = el('circle', { r: 16, fill: C.ink, stroke: color, 'stroke-width': 4 }, gg);
  const read = txt(gg, w / 2, -30, '', { size: 26, weight: 800, fill: C.ink, anchor: 'end', mono: true });
  return {
    g: gg, read, knob, fill, halo,
    set(v, text) { set(fill, { width: w * clamp(v) }); set(knob, { cx: -w / 2 + w * clamp(v) }); set(halo, { cx: -w / 2 + w * clamp(v) }); set(read, { text }); },
    // expanding ripple around the knob (ph in 0..1), k = overall strength
    ripple(ph, k) { set(halo, { r: 16 + 26 * ph, opacity: k * (1 - ph) * 0.8 }); },
  };
}

export function createS9(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    because: a('Because that long crowd'), trim: a('many apps trim'), before: a('before the wheel is spun'), two: a('Two common ways'),
    topk: a('Top-k is the simplest'), keepK: a('keep only the k'), forty: a('say the top forty'), drop: a('and drop the rest'),
    topp: a('Top-p is a bit'), works: a('it works on the chances'), start: a('Start from the most'), adding: a('keep adding'), until: a('until the running'),
    ninety: a('say ninety percent'), keep: a('Keep those'), sure: a('When the model is very sure'), unsure: a("When it's unsure"),
    either: a('Either way'), share: a('share the full'), spun: a('and then the wheel is spun'),
    journey: a("So here's the full journey"), st1: a('The model gives scores'), st2: a('The scores are divided'), st3: a('Softmax turns them'),
    st4: a('Top-k or top-p trims'), st5: a('the survivors share'), st6: a('One token is picked'), st7: a('added to the text'), st8: a('starts again'),
    who: a('So who sets'), notModel: a('Not the model'), learned: a("Temperature isn't something"), never: a('never chooses it'),
    setting: a("It's a setting"), every: a('different for every request'),
    builders: a('The people who build'), tested: a("that's how they tested"), example: a('For example, the makers'), noTrim: a('no trimming at all'),
    lock: a('Some models even lock'), app: a('Then the app decides'), most: a('In most chat apps'), never2: a('you never see them'),
    style: a('Some apps offer'), precise: a('"more precise"'), programmers: a('And programmers building'), ownPC: a('on their own computer'), themselves: a('set the temperature themselves'),
    chatgpt: a('Take ChatGPT'), noSetting: a('has no temperature setting'), behind: a('OpenAI chooses it'), differ: a('differ from model to model'),
    build: a('But OpenAI also lets'), sends: a('Their app sends'), api: a("what's called an API"), form: a('an order form'),
    box: a("there's often a box"), values: a('Which values are allowed'), newer: a('some newer models'), default: a('only accept their default'),
    sameModel: a('So the same model can run'), asking: a("who's asking"),
    end: cue.duration,
  };

  // =============== A: trimming the tail ===============
  const A = g(root);
  const pipe = ['chances', '✂ trim', 'spin the wheel'].map((s, i) => pill(A, s, { size: 28, color: i === 1 ? C.amber : '#5b7a90', weight: 800 }));
  const pipeAr = [0, 1].map(i => el('path', { d: `M ${760 + i * 300 - 50} 150 L ${760 + i * 300 + 30} 150`, fill: 'none', stroke: '#5b7a90', 'stroke-width': 4 }, A));
  const methods = [pill(A, 'top-k', { size: 34, color: C.cyan, weight: 800, mono: true }), pill(A, 'top-p', { size: 34, color: C.violet, weight: 800, mono: true })];
  // ranked chart
  const CH = g(A);
  const BASE = 780, XT = 620;
  const tailP = j => Math.exp((j < 20 ? TAIL[0][1] : j < 70 ? TAIL[1][1] : TAIL[2][1]) - 0.4 * hash(j * 1.7) - j * 0.004);
  const hOf = pv => 440 * Math.pow(pv, 0.25);
  const topBars = TOP.map((tk, i) => rect(CH, 210 + i * 100, BASE, 80, 0, { r: 8, fill: tk.color, stroke: 'none' }));
  const z = Math.exp(5) / P1[0];
  const tailBars = Array.from({ length: 160 }, (_, j) => rect(CH, XT + j * 7, BASE, 4, 0, { r: 1, fill: mix('#475569', '#94a3b8', hash(j * 3.3)), stroke: 'none' }));
  const rankTx = [1, 2, 3, 4].map((r, i) => txt(CH, 250 + i * 100, BASE + 30, String(r), { size: 22, weight: 700, fill: C.dim, mono: true }));
  const r40 = txt(CH, XT + 35 * 7 + 2, BASE + 30, '40', { size: 22, weight: 700, fill: C.cyan, mono: true });
  // the long crowd: a bracket under it and a glint that runs its whole length (no caption)
  const crowdTx = g(CH);
  const crowdBr = el('path', { d: `M ${XT} ${BASE + 22} L ${XT} ${BASE + 36} L ${XT + 160 * 7} ${BASE + 36} L ${XT + 160 * 7} ${BASE + 22}`, fill: 'none', stroke: '#94a3b8', 'stroke-width': 3 }, crowdTx);
  const glint = rect(crowdTx, XT, BASE - 120, 70, 120, { r: 10, fill: '#cbd5e1', stroke: 'none', attrs: { opacity: 0, filter: 'url(#glowBig)' } });
  const cut = g(CH);
  const cutLine = el('line', { x1: 0, y1: 330, x2: 0, y2: BASE + 50, stroke: C.amber, 'stroke-width': 4, 'stroke-dasharray': '12 8' }, cut);
  const sc = txt(cut, 0, 300, '✂', { size: 52, fill: C.amber });
  const cutLab = txt(CH, 0, 0, '', { size: 28, weight: 800, fill: C.amber, anchor: 'start' });
  // top-p running total
  const RT = g(A);
  rect(RT, -500, -36, 1000, 72, { r: 14, fill: '#08121b', stroke: '#35546a', sw: 2 });
  const rtSeg = [0, 1, 2].map(i => rect(RT, -500, -30, 0, 60, { r: 8, fill: COLORS[i], stroke: '#07101a', sw: 2 }));
  const goal = el('line', { x1: -500 + 900, y1: -56, x2: -500 + 900, y2: 56, stroke: C.ink, 'stroke-width': 4 }, RT);
  const goalTx = txt(RT, 400, -78, '90%', { size: 28, weight: 800, fill: C.ink, mono: true });
  const rtTx = txt(RT, 0, 82, '', { size: 32, weight: 800, mono: true, fill: C.violet });
  txt(RT, -520, 0, 'running total', { size: 24, weight: 800, fill: C.dim, anchor: 'end' });
  // sure vs unsure minis
  const MINI = [[0.877, 0.097, 0.02, 0.006, 0.0, 0.0, 0, 0, 0, 0, 0, 0, 0, 0], [0.14, 0.12, 0.11, 0.1, 0.09, 0.08, 0.075, 0.07, 0.06, 0.055, 0.05, 0.045, 0.03, 0.025]];
  const minis = MINI.map((arr, m) => {
    const gg = g(A);
    rect(gg, -330, -120, 660, 240, { r: 22, fill: '#0b1520', stroke: '#35546a', sw: 2 });
    txt(gg, 0, -88, m ? 'unsure → 12 make the cut' : 'very sure → only 2 make the cut', { size: 26, weight: 800, fill: m ? C.amber : C.teal });
    let run = 0; const kept = m ? 12 : 2;
    arr.forEach((v, j) => {
      const h = 140 * Math.pow(v / 0.877, 0.5);
      rect(gg, -280 + j * 40, 90 - h, 30, h, { r: 5, fill: j < kept ? (m ? C.amber : C.teal) : '#334155', stroke: 'none' });
      run += v;
    });
    el('line', { x1: -280 + kept * 40 - 5, y1: -60, x2: -280 + kept * 40 - 5, y2: 100, stroke: C.amber, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, gg);
    return gg;
  });
  // survivors share 100% again
  const SH = g(A);
  const kept = topP(P1, 0.9);
  const stripB = probStrip(SH, 900, 80, { size: 26 }); move(stripB.g, 620, 470);
  const stripA = probStrip(SH, 900, 80, { size: 26 }); move(stripA.g, 620, 690);
  txt(SH, 170, 400, 'after the cut', { size: 26, weight: 800, fill: C.dim, anchor: 'start' });
  const fullFlash = rect(SH, 170 - 6, 690 - 46, 912, 92, { r: 16, fill: 'none', stroke: C.teal, sw: 4, attrs: { opacity: 0 } });
  const stretchAr = el('path', { d: 'M 0 -18 L 18 0 L 0 18', fill: 'none', stroke: C.teal, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, SH);
  const wh = wheel(SH, 200, { labelSize: 26 });
  move(wh.g, 1490, 580);

  // =============== B: the full journey ===============
  const B = g(root);
  const ST = [['SCORES', 'the model'], ['÷ TEMPERATURE', 'reshape'], ['SOFTMAX', 'chances'], ['TRIM', 'top-k / top-p'], ['SHARE 100%', 'again'], ['PICK', 'spin'], ['ADD TO TEXT', 'one token']];
  const SCOL = [C.teal, C.orange, C.amber, C.violet, C.cyan, C.green, C.ink];
  const stations = ST.map(([h, s], i) => {
    const gg = g(B);
    const box = rect(gg, -112, -62, 224, 124, { r: 22, fill: '#0b1520', stroke: SCOL[i], sw: 3 });
    txt(gg, 0, -14, h, { size: h.length > 11 ? 22 : 26, weight: 800, fill: SCOL[i] });
    txt(gg, 0, 26, s, { size: 22, weight: 600, fill: C.dim });
    return { g: gg, box };
  });
  const SX = i => 180 + i * 260, SY = 500;
  const links = ST.slice(1).map((_, i) => el('path', { d: `M ${SX(i) + 114} ${SY} L ${SX(i + 1) - 116} ${SY}`, fill: 'none', stroke: '#5b7a90', 'stroke-width': 4 }, B));
  const loopBack = el('path', { d: `M ${SX(6)} ${SY + 64} C ${SX(6)} ${SY + 260}, ${SX(0)} ${SY + 260}, ${SX(0)} ${SY + 64}`, fill: 'none', stroke: C.teal, 'stroke-width': 5, 'stroke-dasharray': '14 10' }, B);
  // fresh scores each lap: four little bars that re-roll every time the token comes round
  const loopTx = g(B);
  const freshBars = TOP.map((tk, i) => rect(loopTx, 960 - 90 + i * 48, SY + 300, 36, 0, { r: 6, fill: tk.color, stroke: 'none' }));
  const dot = el('circle', { r: 14, fill: '#e6fffb', filter: 'url(#glow)' }, B);
  const jTitle = txt(B, 960, 250, 'The journey of one token', { size: 48, weight: 800 });

  // =============== C: who sets the dials ===============
  const CW = g(root);
  const whoTx = txt(CW, 960, 170, 'Who sets the dials?', { size: 52, weight: 800 });
  const model = modelBox(CW, 300, 240, { label: 'THE MODEL' });
  const mDial = g(CW);
  const mg = tempGauge(mDial, 44); show(mg.name, 0); show(mg.read, 0); mg.set(1);
  const mX = el('line', { x1: -50, y1: 50, x2: 50, y2: -50, stroke: C.red, 'stroke-width': 8, 'stroke-linecap': 'round' }, mDial);
  const mLock = lockBadge(CW, { r: 34 });
  const notTx = el('rect', { x: 400 - 182, y: 500 - 132, width: 364, height: 264, rx: 26, fill: 'none', stroke: C.red, 'stroke-width': 6, opacity: 0, filter: 'url(#glow)' }, CW);
  const scoresAr = el('path', { d: 'M 560 500 L 820 500', fill: 'none', stroke: C.teal, 'stroke-width': 5 }, CW);
  const scoresLab = txt(CW, 690, 470, 'scores', { size: 24, weight: 800, fill: C.teal });
  const cwh = wheel(CW, 130, { labelSize: 20 }); move(cwh.g, 980, 500);
  const PANEL = g(CW);
  rect(PANEL, -330, -150, 660, 300, { r: 26, fill: '#120f0b', stroke: C.orange, sw: 3 });
  txt(PANEL, 0, -110, 'DECODING SETTINGS', { size: 28, weight: 800, fill: C.orange, ls: '0.12em' });
  txt(PANEL, 0, 126, 'part of the software that runs the model', { size: 22, weight: 600, fill: C.dim });
  const sT = slider(PANEL, 'temperature', 520, C.orange); move(sT.g, 0, -30);
  const sP = slider(PANEL, 'top-p', 520, C.violet); move(sP.g, 0, 60);
  const wire = el('path', { d: 'M 1310 500 C 1250 500, 1180 500, 1120 500', fill: 'none', stroke: C.orange, 'stroke-width': 5, 'stroke-dasharray': '12 8' }, CW);
  const reqs = [0.2, 1.0, 0.7].map(v => { const pl = pill(CW, `request · T = ${v.toFixed(1)}`, { size: 24, color: C.orange, mono: true }); return { ...pl, v }; });
  // recommended / locked cards
  const CARDS = g(root);
  const card = (title, sub, locked) => {
    const gg = g(CARDS);
    rect(gg, -340, -170, 680, 340, { r: 26, fill: '#0b1520', stroke: locked ? '#64748b' : C.teal, sw: 3 });
    const ti = txt(gg, 0, -120, title, { size: 32, weight: 800, fill: locked ? '#94a3b8' : C.teal });
    const su = txt(gg, 0, -80, sub, { size: 24, weight: 600, fill: C.dim });
    const a1 = slider(gg, 'temperature', 520, locked ? '#64748b' : C.orange); move(a1.g, 0, 0);
    const a2 = slider(gg, 'top-p', 520, locked ? '#64748b' : C.violet); move(a2.g, 0, 90);
    a1.set(locked ? 0.5 : 0.5, locked ? 'fixed' : '1.0'); a2.set(1, locked ? 'fixed' : '1.0');
    return { g: gg, a1, a2, ti, su };
  };
  const cardA = card('gpt-oss', 'recommended by its makers', false);
  const cardB = card('another model', 'settings locked', true);
  // top-p 1.0: every token stays in — the scissors never cut
  const noTrimP = { g: g(CARDS) };
  rect(noTrimP.g, -300, -70, 600, 140, { r: 18, fill: '#0b1520', stroke: '#35546a', sw: 2 });
  const ntBars = MINI[1].map((v, i) => rect(noTrimP.g, -250 + i * 36, 50, 26, 0, { r: 4, fill: COLORS[Math.min(i, 4)], stroke: 'none' }));
  const ntSc = txt(noTrimP.g, 230, -20, '✂', { size: 46, fill: C.violet });
  const ntX = el('line', { x1: 200, y1: -46, x2: 262, y2: 8, stroke: C.red, 'stroke-width': 6, 'stroke-linecap': 'round' }, noTrimP.g);
  const cLock = lockBadge(CARDS, { r: 40, color: '#94a3b8' });
  // three lanes
  const LANES = g(root);
  const laneDef = [['MODEL MAKER', 'a recommended default'], ['THE APP', 'hidden default · or a style switch'], ['PROGRAMMERS · YOU', 'set it on every request']];
  const lanes = laneDef.map(([h, s], i) => {
    const gg = g(LANES);
    rect(gg, -380, -80, 760, 160, { r: 24, fill: '#0b1520', stroke: [C.teal, C.cyan, C.amber][i], sw: 3 });
    txt(gg, -350, -38, h, { size: 28, weight: 800, fill: [C.teal, C.cyan, C.amber][i], anchor: 'start', ls: '0.06em' });
    const sub = txt(gg, -350, 4, s, { size: 24, weight: 600, fill: C.dim, anchor: 'start' });
    const ar = el('path', { d: `M 380 0 C 480 0, 520 ${(1 - i) * 180}, 620 ${(1 - i) * 180 * 0.4}`, fill: 'none', stroke: [C.teal, C.cyan, C.amber][i], 'stroke-width': 4 }, gg);
    return { g: gg, ar };
  });
  const eyeOff = g(LANES); // hidden default
  el('path', { d: 'M -34 0 Q 0 -26 34 0 Q 0 26 -34 0 Z', fill: 'none', stroke: C.cyan, 'stroke-width': 4 }, eyeOff);
  el('circle', { r: 9, fill: C.cyan }, eyeOff);
  el('line', { x1: -30, y1: 24, x2: 30, y2: -24, stroke: C.cyan, 'stroke-width': 4 }, eyeOff);
  const styleSw = ['more precise', 'more creative'].map((s, i) => pill(LANES, s, { size: 22, color: i ? C.orange : C.cyan }));
  const formBox = pill(LANES, 'temperature: 0.7', { size: 22, color: C.amber, mono: true });
  const laptop = g(LANES);
  rect(laptop, -46, -30, 92, 58, { r: 6, fill: '#0b1520', stroke: C.amber, sw: 3 });
  el('path', { d: 'M -60 34 L 60 34', stroke: C.amber, 'stroke-width': 5, 'stroke-linecap': 'round' }, laptop);
  const lapK = el('circle', { r: 7, fill: C.amber }, laptop);
  el('line', { x1: -30, y1: 0, x2: 30, y2: 0, stroke: '#5b7a90', 'stroke-width': 3 }, laptop);

  // =============== D: ChatGPT app vs API ===============
  const D = g(root);
  const dTitle = txt(D, 960, 140, 'Example: ChatGPT', { size: 44, weight: 800 });
  const phone = g(D);
  rect(phone, -200, -330, 400, 660, { r: 46, fill: '#0b1520', stroke: '#5b7a90', sw: 4 });
  txt(phone, 0, -290, 'ChatGPT app', { size: 26, weight: 800, fill: C.ink });
  const sheet = g(phone);
  rect(sheet, -170, -220, 340, 420, { r: 24, fill: '#102030', stroke: '#35546a', sw: 2 });
  txt(sheet, -140, -180, 'Settings', { size: 28, weight: 800, anchor: 'start' });
  ['Theme', 'Language', 'Voice', 'Memory'].forEach((s, i) => {
    txt(sheet, -140, -120 + i * 56, s, { size: 24, weight: 600, fill: C.dim, anchor: 'start' });
    rect(sheet, 90, -134 + i * 56, 50, 28, { r: 14, fill: '#1c2f3e', stroke: 'none' });
  });
  // where a temperature row would be: an empty dashed slot, searched and found missing
  const noTemp = g(sheet);
  const slotR = rect(noTemp, -150, 104, 300, 44, { r: 12, fill: 'none', stroke: C.red, sw: 3, attrs: { 'stroke-dasharray': '8 6' } });
  const mag = g(sheet);
  el('circle', { r: 20, fill: 'none', stroke: C.ink, 'stroke-width': 5 }, mag);
  el('line', { x1: 14, y1: 14, x2: 30, y2: 30, stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, mag);
  // behind the scenes: a hidden dial with a lock (the company sets it)
  const setBy = { g: g(phone) };
  const hidDial = tempGauge(setBy.g, 46); show(hidDial.name, 0); show(hidDial.read, 0); set(hidDial.g, { opacity: 0.55 });
  const hidLock = lockBadge(setBy.g, { r: 22, color: '#94a3b8' });
  const dModel = modelBox(D, 300, 200, { label: 'SAME MODELS' });
  const appWin = g(D);
  rect(appWin, -220, -80, 440, 160, { r: 22, fill: '#0b1520', stroke: C.amber, sw: 3 });
  txt(appWin, 0, -42, 'your own app', { size: 26, weight: 800, fill: C.amber });
  txt(appWin, 0, 10, 'built by a programmer', { size: 22, weight: 600, fill: C.dim });
  const FORM = g(D);
  const formBg = rect(FORM, -260, -200, 520, 400, { r: 14, fill: '#f3efe3', stroke: '#cfc6ad', sw: 3 });
  txt(FORM, 0, -158, 'ORDER FORM', { size: 30, weight: 800, fill: '#3b3326', ls: '0.12em' });

  txt(FORM, -220, -60, 'message:', { size: 26, weight: 800, fill: '#3b3326', anchor: 'start', mono: true });
  txt(FORM, -60, -60, '“Name my cat café…”', { size: 24, weight: 600, fill: '#3b3326', anchor: 'start' });
  txt(FORM, -220, 10, 'model:', { size: 26, weight: 800, fill: '#3b3326', anchor: 'start', mono: true });
  txt(FORM, -60, 10, '(chosen model)', { size: 24, weight: 600, fill: '#7a6e55', anchor: 'start' });
  const tBox = rect(FORM, -230, 50, 460, 70, { r: 10, fill: '#fde68a', stroke: C.orange, sw: 4 });
  const tTx = txt(FORM, -210, 86, '', { size: 30, weight: 800, fill: '#3b3326', anchor: 'start', mono: true });
  const flyDot = el('circle', { r: 12, fill: C.amber, filter: 'url(#glow)' }, D);
  const other = g(D);
  rect(other, -230, -80, 460, 160, { r: 22, fill: '#0b1520', stroke: '#64748b', sw: 3 });
  // a step-by-step model: thought steps tick along; its temperature box only takes the default
  const thinkSteps = [0, 1, 2, 3].map(i => { const c = el('circle', { cx: -150 + i * 56, cy: -36, r: 12, fill: '#94a3b8' }, other); return c; });
  const thinkLinks = [0, 1, 2].map(i => el('line', { x1: -138 + i * 56, y1: -36, x2: -106 + i * 56, y2: -36, stroke: '#64748b', 'stroke-width': 4 }, other));
  const thinkIc = modelBox(other, 90, 64, {}); move(thinkIc.g, 150, -36);
  const greyBox = rect(other, -190, -4, 380, 56, { r: 10, fill: '#1c2530', stroke: '#475569', sw: 2 });
  const greyTx = txt(other, -170, 26, 'temperature: 1.0', { size: 24, weight: 800, fill: '#64748b', mono: true, anchor: 'start' });
  const greyLock = lockBadge(other, { r: 18, color: '#94a3b8' });
  // ending: the same models feed three places, each running its own temperature
  const dEnd = { g: g(D) };
  const endDials = [[720, 380], [1000, 480], [1340, 830]].map(([x, y], i) => {
    const gd = tempGauge(dEnd.g, 44); show(gd.name, 0); move(gd.g, x, y, 1);
    const w = el('path', { d: i === 1 ? `M 960 760 L ${x} ${y + 50}` : i === 2 ? `M 1050 860 Q 1170 850 ${x - 50} ${y}` : `M ${x < 900 ? 850 : 950} 760 Q ${x} 760 ${x} ${y + 50}`, fill: 'none', stroke: C.teal, 'stroke-width': 4, 'stroke-dasharray': '10 8', opacity: 0.7 }, dEnd.g);
    dEnd.g.insertBefore(w, dEnd.g.firstChild);
    return { gd, w };
  });

  cue.mark('snip', T.forty + 0.8); cue.mark('snip', T.keep + 0.2); cue.mark('land', T.spun + 2.2);
  const pop = (n, t, at, x, y, s = 1) => { const k = p(t, at, 0.45, easeBack); move(n, x, y, Math.max(0.01, k * s)); show(n, clamp(k * 2)); return k; };

  return function update(t) {
    // ---------------- A ----------------
    const pA = vis(t, 0, T.journey - 0.3, 0.5, 0.5);
    show(A, pA);
    if (pA > 0) {
      const kP = 1 - p(t, T.two, 0.5);
      pipe.forEach((pl, i) => { const k = p(t, T.trim - 0.2 + i * 0.35, 0.45, easeBack); move(pl.g, 460 + i * 300 + (i === 2 ? 40 : 0), 150, Math.max(0.01, k)); show(pl.g, clamp(k * 2) * kP); });
      pipeAr.forEach((ar, i) => { draw(ar, p(t, T.trim + i * 0.35 + 0.2, 0.3)); set(ar, { opacity: kP }); });
      set(pipe[1].r, { 'stroke-width': 2 + 3 * vis(t, T.trim, T.two, 0.3, 0.4) });
      methods.forEach((m, i) => {
        const k = pop(m.g, t, T.two + 0.8 + i * 0.4, 860 + i * 200, 150);
        const act = i === 0 ? vis(t, T.topk, T.topp, 0.3, 0.3) : vis(t, T.topp, T.either, 0.3, 0.3);
        set(m.r, { 'stroke-width': 2 + 3 * act, fill: act > 0.5 ? mix('#0c1b27', i ? C.violet : C.cyan, 0.25) : '#0c1b27' });
        show(m.g, clamp(k * 2) * (t > T.two + 0.8 ? 1 : 0) * (1 - p(t, T.either - 0.2, 0.4)));
      });
      // chart
      const pC = vis(t, T.because - 0.2, T.either + 0.1, 0.6, 0.35);
      show(CH, pC);
      if (pC > 0) {
        const kTopk = vis(t, T.drop - 0.4, T.topp, 0.5, 0.5);
        const kTopp = vis(t, T.keep - 0.1, T.either + 1, 0.4, 0.4);
        topBars.forEach((b, i) => {
          const h = hOf(P1[i]) * p(t, T.because + i * 0.1, 0.6, easeOut);
          set(b, { y: BASE - h, height: h, opacity: 1 - 0.75 * kTopp * (i === 3 ? 1 : 0) });
        });
        tailBars.forEach((b, j) => {
          const h = hOf(tailP(j) / z) * p(t, T.because + 0.4 + j * 0.008, 0.4, easeOut) * (1 + 0.07 * Math.sin(t * 2.2 + j * 0.9));
          set(b, { y: BASE - h, height: h, opacity: 1 - 0.8 * Math.max(kTopk * (j >= 36 ? 1 : 0), kTopp) });
        });
        rankTx.forEach((r, i) => show(r, p(t, T.keepK, 0.4)));
        show(r40, vis(t, T.forty - 0.2, T.topp, 0.3, 0.4));
        show(crowdTx, vis(t, T.because + 0.8, T.topk, 0.5, 0.4));
        draw(crowdBr, p(t, T.because + 0.8, 1.0, easeOut));
        const gu = ((t - T.because - 1) / 2.2) % 1;
        set(glint, { x: XT + gu * 160 * 7 - 35, opacity: t > T.because + 1 ? 0.35 * Math.sin(gu * Math.PI) : 0 });
        // the cut line: top-k slides in after #40, top-p snaps in after "floor"
        const xk = XT + 35.5 * 7 + 3, xp = 210 + 2.5 * 100 + 30;
        const kIn = p(t, T.forty - 0.1, 0.9, easeOut);
        let cx = lerp(1760, xk, kIn), on = vis(t, T.forty - 0.1, T.topp, 0.3, 0.4);
        if (t > T.keep - 0.3) { cx = lerp(1760, xp, p(t, T.keep - 0.3, 0.5, easeBack)); on = kTopp; }
        move(cut, cx, 0); show(cut, on);
        set(cutLab, { x: cx + 26, y: 360, text: t > T.keep - 0.3 ? 'top-p = 90%: keep 3' : 'top-k = 40' }); show(cutLab, on);
      }
      // running total
      const pR = vis(t, T.works, T.either + 0.1, 0.5, 0.35);
      show(RT, pR);
      if (pR > 0) {
        move(RT, 960, 245);
        const at = [T.start + 0.3, T.adding + 0.4, T.until + 0.6];
        let x = -500, tot = 0;
        rtSeg.forEach((s2, i) => {
          const w = 1000 * P1[i] * p(t, at[i], 0.6, easeOut);
          set(s2, { x, width: Math.max(0, w) }); x += w;
          if (t > at[i] + 0.3) tot += P1[i];
        });
        set(rtTx, { text: tot ? `${['', '62%', '62% + 21% = 83%', '83% + 9% = 92% ✓'][Math.round(tot * 100) > 90 ? 3 : Math.round(tot * 100) > 70 ? 2 : 1]}` : '' });
        set(goal, { 'stroke-width': 4 + 4 * vis(t, T.ninety, T.ninety + 1.5, 0.2, 0.4) });
        show(goalTx, p(t, T.works + 0.3, 0.4));
      }
      minis.forEach((m, i) => { const k = p(t, i ? T.unsure : T.sure, 0.45, easeBack); move(m, i ? 1580 : 1020, 600, Math.max(0.01, k * 0.82)); show(m, clamp(k * 2) * (1 - p(t, T.either - 0.2, 0.4))); });
      // share 100% again
      const pSh = vis(t, T.either + 0.45, T.journey - 0.3, 0.5, 0.5);
      show(SH, pSh);
      if (pSh > 0) {
        const cutOnly = P1.map((v, i) => (i < 3 ? v : 0));
        stripB.set(cutOnly, 1, true);
        const st = p(t, T.share, 1.2, easeIO);
        stripA.set(cutOnly.map((v, i) => lerp(v, kept[i], st)), 1, true);
        show(stripA.g, p(t, T.share - 0.2, 0.4));
        // the survivors stretch to fill the whole bar again
        const sumCut = cutOnly.reduce((a2, b2) => a2 + b2, 0), ex = lerp(sumCut, 1, st);
        set(stretchAr, { transform: `translate(${170 + 900 * ex + 24} 690)`, opacity: vis(t, T.share, T.share + 1.6, 0.2, 0.4) });
        const ff = vis(t, T.share + 1.1, T.share + 2.2, 0.1, 0.6);
        set(fullFlash, { opacity: ff, 'stroke-width': 3 + 4 * ff });
        const kw = p(t, T.share + 1.0, 0.6, easeBack);
        move(wh.g, 1490, 580, Math.max(0.01, kw)); show(wh.g, clamp(kw * 2));
        const sp = clamp((t - T.spun) / 2.2);
        wh.set(kept, -(1 - Math.pow(1 - sp, 3)) * (1080 + 360 * 0.4));
        wh.hilite(sp >= 1 ? wh.under(-(1080 + 144)) : -1, sp >= 1 ? 1 : 0);
      }
    }

    // ---------------- B ----------------
    const pB = vis(t, T.journey - 0.2, T.who - 0.3, 0.5, 0.5);
    show(B, pB);
    if (pB > 0) {
      show(jTitle, p(t, T.journey, 0.5));
      const at = [T.st1, T.st2, T.st3, T.st4, T.st5, T.st6, T.st7];
      stations.forEach((s, i) => {
        const k = pop(s.g, t, at[i] - 0.15, SX(i), SY);
        const act = t >= at[i] && (i === 6 || t < at[i + 1]);
        set(s.box, { 'stroke-width': act ? 6 : 3, fill: act ? mix('#0b1520', SCOL[i], 0.2) : '#0b1520' });
      });
      links.forEach((l, i) => draw(l, p(t, at[i + 1] - 0.4, 0.4)));
      draw(loopBack, p(t, T.st8 - 0.2, 1.0)); show(loopTx, p(t, T.st8 + 0.4, 0.4));
      const lap = Math.floor(Math.max(0, t - T.st8 - 1) / 3.2), lu = ((Math.max(0, t - T.st8 - 1) / 3.2) % 1);
      freshBars.forEach((b, i) => {
        const h0 = 30 + 70 * hash(lap * 4.1 + i * 1.3), h1 = 30 + 70 * hash((lap + 1) * 4.1 + i * 1.3);
        const h = lerp(h0, h1, easeIO(clamp((lu - 0.9) / 0.1))) * (i === 0 ? 1.2 : 1);
        set(b, { y: SY + 300 - h, height: h });
      });
      set(loopBack, { 'stroke-dashoffset': -t * 40 });
      // the token travels: station to station, then laps round
      let dx = SX(0), dy = SY - 90;
      for (let i = 0; i < 7; i++) if (t >= at[i]) { const nx = SX(i); dx = lerp(dx, nx, p(t, at[i], 0.5)); }
      if (t > T.st8 + 1) {
        const f = ((t - T.st8 - 1) / 3.2) % 1, i = Math.floor(f * 7), ff = f * 7 - i;
        dx = lerp(SX(i), SX(Math.min(6, i + 1)), easeIO(ff));
      }
      set(dot, { cx: dx, cy: dy }); show(dot, p(t, T.st1, 0.4));
    }

    // ---------------- C: who sets the dials ----------------
    const pC = vis(t, T.who - 0.2, T.builders - 0.2, 0.5, 0.5);
    show(CW, pC);
    if (pC > 0) {
      show(whoTx, p(t, T.who, 0.4));
      pop(model.g, t, T.notModel - 0.4, 400, 500); model.think(t, 0.5);
      pop(mDial, t, T.who + 0.4, 400, 330, 1);
      draw(mX, p(t, T.notModel + 0.2, 0.4));
      mLock.update(t, T.learned + 0.8, 540, 380);
      // the dial tries to drop into the model twice and is bounced back each time
      const bounce = b0 => Math.sin(Math.PI * clamp((t - b0) / 0.7));
      const by = 80 * Math.max(bounce(T.learned), bounce(T.never));
      if (t > T.who + 0.9) move(mDial, 400, 330 + by, 1);
      set(notTx, { opacity: 0.9 * Math.max(vis(t, T.learned + 0.25, T.learned + 0.8, 0.1, 0.3), vis(t, T.never + 0.25, T.never + 0.8, 0.1, 0.3)) });
      draw(scoresAr, p(t, T.setting - 0.4, 0.5));
      pop(cwh.g, t, T.setting - 0.2, 980, 500);
      const reqI = clamp(Math.floor((t - T.every + 0.3) / 1.3), -1, 2);
      const Tv = reqI < 0 ? 1.0 : reqs[reqI].v;
      cwh.set(probs(Tv), 0);
      pop(PANEL, t, T.setting, 1480, 500);
      draw(wire, p(t, T.setting + 0.4, 0.6)); set(wire, { 'stroke-dashoffset': t * 30 });
      sT.set(Tv / 2, Tv.toFixed(1)); sP.set(1, '1.0');
      reqs.forEach((r, i) => {
        const k = p(t, T.every - 0.3 + i * 1.3, 0.5, easeOut);
        move(r.g, 1480, lerp(1050, 760, k)); show(r.g, vis(t, T.every - 0.3 + i * 1.3, T.every + 0.9 + i * 1.3, 0.3, 0.3));
      });
    }
    const pK = vis(t, T.builders - 0.2, T.app - 0.2, 0.5, 0.5);
    show(CARDS, pK);
    if (pK > 0) {
      pop(cardA.g, t, T.builders + 0.2, 560, 540);
      set(cardA.ti, { text: t > T.example + 0.6 ? 'gpt-oss' : 'from the model’s makers' });
      set(cardA.su, { text: t > T.example + 0.6 ? 'recommended by its makers' : t > T.tested ? 'the settings they tested with' : 'a recommended starting point' });
      pop(cardB.g, t, T.lock - 0.3, 1360, 540);
      cLock.update(t, T.lock + 0.6, 1360 + 300, 540 - 150);
      const kb = vis(t, T.builders, T.example - 0.6, 0.4, 0.4);
      // the makers try values while testing, then settle on what they recommend
      const settle1 = p(t, T.example, 0.7, easeIO), settle2 = p(t, T.example + 1.5, 0.7, easeIO);
      const try1 = 0.5 + 0.28 * Math.sin((t - T.builders) * 1.5), try2 = 0.8 + 0.15 * Math.sin((t - T.builders) * 1.1 + 1);
      const v1 = lerp(try1, 0.5, settle1), v2 = lerp(try2, 1, settle2);
      cardA.a1.set(v1, settle1 > 0.99 ? '1.0' : (v1 * 2).toFixed(1)); cardA.a2.set(v2, settle2 > 0.99 ? '1.0' : v2.toFixed(1));
      // once settled, the recommended values pulse so the eye stays on them
      cardA.a1.ripple(((t - T.example) / 1.4) % 1, p(t, T.example + 0.7, 0.4) * (t < T.noTrim - 0.2 ? 1 : 0.35));
      cardA.a2.ripple(((t - T.example - 0.7) / 1.4) % 1, p(t, T.example + 2.2, 0.4));
const kn = p(t, T.noTrim - 0.2, 0.45, easeBack); set(noTrimP.g, { transform: `translate(560 ${800 + 4 * Math.sin((t - T.noTrim) * 1.8)}) scale(${Math.max(0.01, kn)})` }); show(noTrimP.g, p(t, T.noTrim - 0.2, 0.2));
      ntBars.forEach((b, i) => { const h = 90 * MINI[1][i] / 0.14 * p(t, T.noTrim + i * 0.04, 0.4, easeOut); set(b, { y: 50 - h, height: h }); });
      set(ntSc, { transform: `translate(0 ${6 * Math.sin(t * 5)})` });
      draw(ntX, p(t, T.noTrim + 0.8, 0.3));
    }
    const pL = vis(t, T.app - 0.2, T.chatgpt - 0.2, 0.5, 0.5);
    show(LANES, pL);
    if (pL > 0) {
      const at = [T.app + 0.3, T.most - 0.2, T.programmers - 0.2];
      lanes.forEach((l, i) => { pop(l.g, t, at[i], 560, 300 + i * 230); draw(l.ar, p(t, at[i] + 0.4, 0.6)); });
      pop(eyeOff, t, T.never2 - 0.4, 880, 492);
      styleSw.forEach((s2, i) => pop(s2.g, t, T.precise - 0.2 + i * 0.6, 640 + i * 200, 578));
      [0, 1].forEach(i => set(styleSw[i].r, { 'stroke-width': 2 + 3 * (Math.floor((t - T.precise) / 1.2) % 2 === i && t > T.precise ? 1 : 0) }));
      pop(formBox.g, t, T.themselves - 0.6, 650, 806);
      pop(laptop, t, T.ownPC - 0.2, 862, 772);
      set(lapK, { cx: 25 * Math.sin(t * 1.5) });
      set(formBox.tx, { text: `temperature: ${(0.7 + 0.5 * Math.sin(t * 0.9)).toFixed(1)}` });
      pop(PANEL, t, -1, 1480, 530);
      show(PANEL, vis(t, T.app, T.chatgpt - 0.2, 0.5, 0.5));
      if (t > T.app) { show(CW, 1); [whoTx, model.g, mDial, notTx, scoresAr, scoresLab, cwh.g, wire, mLock.g, ...reqs.map(r => r.g)].forEach(n => show(n, 0)); sT.set(0.35 + 0.15 * Math.sin(t * 0.9), (0.7 + 0.5 * Math.sin(t * 0.9)).toFixed(1)); }
    }

    // ---------------- D: ChatGPT app vs API ----------------
    const pD = vis(t, T.chatgpt - 0.2, T.end + 1, 0.5, 0.4);
    show(D, pD);
    if (pD <= 0) return;
    show(dTitle, p(t, T.chatgpt, 0.4));
    pop(phone, t, T.chatgpt + 0.3, 420, 600);
    pop(sheet, t, T.noSetting, 0, 0);
    show(noTemp, p(t, T.noSetting + 1.6, 0.4));
    set(slotR, { opacity: 0.5 + 0.5 * Math.sin(t * 6) });
    // the magnifier scans down the settings list and finds no temperature row
    const mu = p(t, T.noSetting + 0.4, 1.6, easeIO);
    move(mag, lerp(-60, 0, mu) + 10 * Math.sin(t * 3), lerp(-130, 126, mu), 1); show(mag, vis(t, T.noSetting + 0.3, T.behind, 0.3, 0.4));
    pop(setBy.g, t, T.behind, 0, 270);
    hidDial.set(0.8 + 0.25 * Math.sin(t * 1.3)); hidLock.update(t, T.behind + 0.4, 52, -30);
    pop(dModel.g, t, T.build - 0.2, 900, 860); show(dModel.label, 1 - p(t, T.sameModel - 0.3, 0.3)); dModel.think(t, 0.5);
    pop(appWin, t, T.build + 0.5, 1180, 300);
    const kF = p(t, T.sends, 0.6, easeBack);
    move(FORM, 1300, 585, Math.max(0.01, lerp(0.3, 0.85, kF))); show(FORM, clamp(kF * 2) * (1 - p(t, T.newer - 0.4, 0.4)) + 0);
    const tv = t > T.box + 2.4 ? lerp(0.2, 1.2, p(t, T.box + 2.4, 0.8)) : 0.2;
    set(tTx, { text: t > T.box - 0.2 ? `temperature: ${tv.toFixed(1)}` : 'temperature: ' });
    set(tBox, { 'stroke-width': 3 + 4 * vis(t, T.box, T.values, 0.3, 0.4), opacity: p(t, T.box - 0.2, 0.4) });
    // the form flies down to the model
    const fl = clamp((t - (T.values - 1.2)) / 1.0);
    set(flyDot, { cx: lerp(1300, 1000, fl), cy: lerp(700, 830, fl) }); show(flyDot, fl > 0 && fl < 1 ? 1 : 0);
    const kO = pop(other, t, T.newer - 0.2, 1340, 600);
    set(greyBox, { 'stroke-width': 2 + 3 * vis(t, T.default, T.sameModel, 0.3, 0.4) });
    // thinking steps light up one by one
    thinkSteps.forEach((c, i) => set(c, { fill: Math.floor(t * 2.5) % 5 > i ? C.cyan : '#475569' }));
    thinkIc.think(t, 0.6);
    // someone tries another value; it snaps back to the default
    const tryV = t > T.default ? 1 + 0.6 * Math.max(0, Math.sin((t - T.default) * 2.4)) * vis(t, T.default, T.default + 2.6, 0.2, 0.3) : 1;
    set(greyTx, { text: `temperature: ${tryV.toFixed(1)}`, fill: tryV > 1.05 ? C.red : '#64748b' });
    greyLock.update(t, T.default - 0.2, 160, 24);
    // ending: three places, three temperatures, one set of models
    show(dEnd.g, p(t, T.sameModel - 0.2, 0.5));
    endDials.forEach((d, i) => {
      const base = [0.8, 0.7, 1.0][i], wob = [0.04, 0.5, 0][i];
      d.gd.set(base + wob * Math.sin(t * 1.2 + i));
      set(d.w, { 'stroke-dashoffset': -t * 40 });
      move(d.gd.g, [720, 1000, 1340][i], [380, 480, 830][i], Math.max(0.01, p(t, T.sameModel + i * 0.2, 0.45, easeBack)));
    });
    
    void kO;
  };
}
