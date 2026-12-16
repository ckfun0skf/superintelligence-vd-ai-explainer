// Section 9 — When the next token is a command.
import { el, set, show, move, g, txt, rect, draw, pointOn, dial, person, p, pl, vis, lerp, clamp, easeOut, easeBack, mix, hash, C } from './engine.js';
import { tile, rowX, modelBox, qSlot, icon, pill, SPECIAL } from './kit.js';

export function createS9(root, cue) {
  const a = (s, after) => cue.at(s, after);
  const T = {
    now: a('Now for the surprising'), ask: a('Suppose you ask'), plan: a('"Plan a day'), rain: a('Will it rain'),
    own: a('On its own'), noLive: a('no live access'), training: a('Its training may not'),
    product: a('But the AI product'), tools: a('give it tools'), weather: a('a weather service'), search: a('a search engine'), cal: a('a calendar'),
    describes: a('The product describes'), inText: a('in text, as part'),
    does: a('So the model does'), predicts: a('it predicts the next token'), only: a('Only this time'), structured: a('form a structured request'), inputs: a('as its inputs'),
    never: a('The model itself never'), watches: a('The application watches'), spots: a('spots the tool-call'), runs: a('and runs the real'),
    forecast: a('The forecast comes back'), adds: a('the application adds it'), more: a('as more tokens'),
    again: a('And then once again'), write: a('Now it can write'), rainLikely: a('"Rain is likely'),
    outside: a('From the outside'), inside: a('On the inside'), skill: a('predicting the next token', 76), forYou: a('Sometimes that token is a word'), command: a("Sometimes it's a command"),
    result: a("The tool's result"), retrain: a("but it doesn't retrain"), next: a('Next conversation'),
    end: cue.duration,
  };

  // ---------- chat window ----------
  const CHAT = g(root);
  rect(CHAT, -300, -400, 600, 800, { r: 36, fill: '#0a141d', stroke: '#35546a', sw: 3 });
  txt(CHAT, 0, -360, 'chat', { size: 24, weight: 800, fill: C.dim, ls: '0.1em' });
  const userB = g(CHAT);
  rect(userB, -230, -60, 500, 120, { r: 30, fill: '#10283a', stroke: C.cyan, sw: 2 });
  const userTx = [txt(userB, -200, -18, '', { size: 30, weight: 600, anchor: 'start' }), txt(userB, -200, 24, '', { size: 30, weight: 600, anchor: 'start' })];
  move(userB, 10, -250);
  const botB = g(CHAT);
  rect(botB, -270, -100, 500, 200, { r: 30, fill: '#0f2a22', stroke: C.green, sw: 2 });
  const botTx = [0, 1, 2, 3].map(i => txt(botB, -240, -60 + i * 40, '', { size: 28, weight: 600, anchor: 'start' }));
  move(botB, -10, 40);
  const typing = [0, 1, 2].map(i => el('circle', { r: 8, fill: C.green }, CHAT));
  move(CHAT, 340, 540);

  const qCloud = g(root);
  const qc = icon(qCloud, 'rain', 2.4, C.cyan); move(qc, 0, 0, 2.4);
  txt(qCloud, 140, -150, '?', { size: 130, weight: 800, fill: C.amber });
  txt(qCloud, 0, 190, 'tomorrow in Taipei', { size: 30, weight: 700, fill: C.cyan });

  // ---------- app + model ----------
  const APP = g(root);
  const appFrame = rect(APP, -330, -330, 660, 660, { r: 40, fill: '#081520', stroke: C.teal, sw: 3, attrs: { 'stroke-dasharray': '14 10' } });
  const appLab = txt(APP, 0, -290, 'AI APP', { size: 30, weight: 800, fill: C.teal, ls: '0.14em' });
  const MB = modelBox(APP, 300, 240, { layers: 6, label: 'MODEL' });
  move(MB.g, 0, -40);
  const wifi = icon(APP, 'wifiOff', 1, C.dim);
  const toolCards = [['weather(city, date)', 'rain', C.cyan], ['search(query)', 'search', C.violet], ['calendar(event)', 'calendar', C.amber]].map(([n, ic, c], i) => {
    const gg = g(root);
    rect(gg, -190, -48, 380, 96, { r: 20, fill: '#0c1925', stroke: c, sw: 3 });
    const icg = icon(gg, ic, 0.5, c); move(icg, -145, 0, 0.5);
    txt(gg, -105, 2, n, { size: 24, weight: 700, fill: c, mono: true, anchor: 'start' });
    const wire = el('path', { d: `M 1390 ${330 + i * 140} L 1505 ${330 + i * 140}`, fill: 'none', stroke: c, 'stroke-width': 4, 'stroke-dasharray': '8 8' }, root);
    return { g: gg, wire };
  });
  const catchRing = rect(APP, -330, -330, 660, 660, { r: 40, fill: 'none', stroke: SPECIAL, sw: 8, attrs: { filter: 'url(#glow)' } });
  move(APP, 1060, 470);

  // ---------- timeline: training data vs today ----------
  const TL = g(root);
  el('line', { x1: -300, y1: 0, x2: 300, y2: 0, stroke: '#35546a', 'stroke-width': 6, 'stroke-linecap': 'round' }, TL);
  const tlData = rect(TL, -300, -14, 420, 28, { r: 10, fill: C.violet, stroke: 'none' });
  txt(TL, -90, -40, 'training text', { size: 24, weight: 700, fill: C.violet });
  el('line', { x1: 260, y1: -30, x2: 260, y2: 30, stroke: C.amber, 'stroke-width': 5 }, TL);
  txt(TL, 260, -48, 'tomorrow', { size: 24, weight: 800, fill: C.amber });
  move(TL, 1060, 920);

  // ---------- weather service ----------
  const SRV = g(root);
  rect(SRV, -150, -170, 300, 340, { r: 30, fill: '#0c1925', stroke: C.cyan, sw: 3 });
  const srvCloud = icon(SRV, 'rain', 1.2, C.cyan); move(srvCloud, 0, -40, 1.2);
  txt(SRV, 0, 110, 'weather service', { size: 26, weight: 800, fill: C.cyan });
  const srvSpin = el('circle', { r: 40, fill: 'none', stroke: C.cyan, 'stroke-width': 5, 'stroke-dasharray': '30 200' }, SRV);
  move(SRV, 1700, 300);
  const reqPath = el('path', { d: 'M 1390 300 C 1460 240 1500 260 1550 280', fill: 'none', stroke: SPECIAL, 'stroke-width': 5, 'stroke-dasharray': '10 10' }, root);
  const resPath = el('path', { d: 'M 1700 470 C 1700 700 1500 860 1300 880', fill: 'none', stroke: C.cyan, 'stroke-width': 5, 'stroke-dasharray': '10 10' }, root);
  const packet = g(root);
  rect(packet, -120, -30, 240, 60, { r: 14, fill: '#221a06', stroke: SPECIAL, sw: 3 });
  txt(packet, 0, 2, 'Taipei · tomorrow', { size: 22, weight: 800, fill: SPECIAL, mono: true });
  const fcast = g(root);
  rect(fcast, -150, -30, 300, 60, { r: 14, fill: '#0c2230', stroke: C.cyan, sw: 3 });
  txt(fcast, 0, 2, 'Rain likely after 3 pm', { size: 22, weight: 800, fill: C.cyan });

  // ---------- token stream (context) ----------
  const STREAM = g(root);
  const CALL = ['‹tool call›', 'weather', '(', 'city:', '"Taipei"', ',', 'date:', '"tomorrow"', ')'];
  const callTiles = CALL.map((w, i) => tile(STREAM, w, { size: 30, mono: true, color: i === 0 ? SPECIAL : mix(SPECIAL, '#ffffff', 0.25) }));
  const FC = ['‹tool result›', 'Rain', ' likely', ' after', ' 3', ' pm'];
  const fcTiles = FC.map((w, i) => tile(STREAM, w.trim(), { size: 30, mono: true, color: i === 0 ? SPECIAL : C.cyan }));
  const REPLY = ['Rain', ' is', ' likely', ' in', ' the', ' afternoon', ',', ' so', " let's", ' plan', ' the', ' hike', ' for', ' the', ' morning', '.'];
  const slot = qSlot(STREAM, { size: 30 });
  const ctxTools = ['‹tools›', 'weather(city, date)', 'search(query)', '‹user›', 'Plan a day in Taipei…'].map((w, i) => tile(STREAM, w, { size: 24, mono: true, color: w.startsWith('‹') ? SPECIAL : C.dim }));

  // ---------- split view ----------
  const SPLIT = g(root);
  const divider = el('line', { x1: 80, y1: 540, x2: 1840, y2: 540, stroke: '#35546a', 'stroke-width': 3, 'stroke-dasharray': '10 10' }, SPLIT);
  const outsideLab = pill(SPLIT, 'what you see', { size: 26, color: C.green });
  const insideLab = pill(SPLIT, 'what really happens: one stream of predicted tokens', { size: 26, color: C.teal });
  const smart = g(SPLIT);
  const sp = person(smart, 1.4, C.dim); move(sp, -300, 40);
  rect(smart, -180, -80, 560, 160, { r: 30, fill: '#0f2a22', stroke: C.green, sw: 2 });
  txt(smart, 100, -20, '“I checked the weather:', { size: 28, weight: 600 });
  txt(smart, 100, 24, 'morning hike, rain later.”', { size: 28, weight: 600 });
  const STR2 = ['Let', ' me', ' check', '.', '‹tool call›', 'weather', '(…)', '‹tool result›', 'Rain', '…', 'Rain', ' is', ' likely', '…'];
  const s2Tiles = STR2.map((w, i) => tile(SPLIT, w.trim(), { size: 28, mono: true, color: w.startsWith('‹') || w === 'weather' || w === '(…)' ? SPECIAL : C.teal }));
  const forYou = pill(SPLIT, 'for you', { size: 24, color: C.teal }), forApp = pill(SPLIT, 'for the app', { size: 24, color: SPECIAL });
  const weightsG = g(root);
  const wDials = Array.from({ length: 8 }, (_, i) => { const d = dial(weightsG, 26); move(d.g, -280 + i * 80, 0); return d; });
  const wLock = icon(weightsG, 'lock', 1, C.amber); move(wLock, 400, 0, 0.9);
  const wLab = txt(weightsG, 60, 70, 'model weights · unchanged', { size: 26, weight: 700, fill: C.amber });

  // the tool result joins the conversation, not the weights
  const res2 = pill(root, 'tool result: rain after 3 pm', { size: 24, color: C.cyan });
  const noPath = el('path', { d: 'M 570 700 C 640 740 700 760 770 760', fill: 'none', stroke: C.red, 'stroke-width': 4, 'stroke-dasharray': '8 8' }, root);
  const noX = icon(root, 'cross', 0.7, C.red);

  return function update(t) {
    const mainO = vis(t, 0, T.outside - 0.2, 0.5, 0.6);
    // ---------- chat ----------
    show(CHAT, Math.min(mainO, 1));
    const q1 = 'Plan a day in Taipei.', q2 = 'Will it rain tomorrow?';
    set(userTx[0], { text: q1.slice(0, Math.floor(pl(t, T.plan - 0.2, 1.4) * q1.length)) });
    set(userTx[1], { text: q2.slice(0, Math.floor(pl(t, T.rain - 0.1, 1.1) * q2.length)) });
    show(userB, p(t, T.ask, 0.4));
    // reply grows only once the model writes it
    const rk = pl(t, T.rainLikely - 0.3, 4.2);
    const reply = 'Rain is likely in the afternoon, so let’s plan the hike for the morning.';
    const shown = reply.slice(0, Math.floor(rk * reply.length));
    const lines = []; let cur = '';
    shown.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > 24) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; });
    lines.push(cur.trim());
    botTx.forEach((e, i) => set(e, { text: lines[i] || '' }));
    show(botB, p(t, T.rainLikely - 0.4, 0.4));
    const typingO = vis(t, T.does, T.rainLikely - 0.4, 0.3, 0.2);
    typing.forEach((d, i) => { set(d, { cx: -220 + i * 26, cy: 0, r: 7 + 3 * Math.sin(t * 8 - i) }); show(d, typingO); });

    // ---------- app & model ----------
    show(APP, mainO * p(t, T.own - 0.3, 0.6));
    MB.think(t, t > T.never && t < T.again ? 0.15 : 0.8);
    show(wifi, vis(t, T.noLive - 0.2, T.product + 1.0, 0.4, 0.5)); move(wifi, 0, 220, 1);
    const appK = p(t, T.product, 0.8);
    show(appFrame, appK); show(appLab, appK);
    set(appFrame, { 'stroke-dashoffset': -t * 20 });
    toolCards.forEach((c, i) => {
      const at = [T.weather, T.search, T.cal][i];
      const k = p(t, at - 0.1, 0.6, easeBack);
      const toCtx = p(t, T.inText - 0.2 + i * 0.15, 1.0, easeOut);
      show(c.g, mainO * Math.min(1, k * 1.5) * (1 - p(t, T.inText + 0.6 + i * 0.15, 0.4)));
      move(c.g, lerp(1700, 1060 + (i - 1) * 300, toCtx), lerp(330 + i * 140, 940, toCtx), Math.max(0.01, lerp(k, 0.5, toCtx)));
      show(c.wire, vis(t, at, T.inText, 0.4, 0.3)); draw(c.wire, p(t, at, 0.5)); set(c.wire, { 'stroke-dashoffset': t * 30 });
    });
    show(qCloud, vis(t, T.rain - 0.2, T.own - 0.1, 0.5, 0.4)); move(qCloud, 1060, 430 + 8 * Math.sin(t * 1.5), 1 + 0.05 * p(t, T.rain, 0.6, easeBack));
    show(TL, vis(t, T.training - 0.3, T.product, 0.4, 0.5));
    show(catchRing, vis(t, T.spots, T.forecast, 0.3, 0.5) * (0.6 + 0.4 * Math.sin(t * 8)));

    // ---------- context strip: tool descriptions ----------
    const ctxO = vis(t, T.inText - 0.2, T.does + 0.6, 0.6, 0.6);
    const cx = rowX(ctxTools, 1060, 10);
    ctxTools.forEach((c, i) => { move(c.g, cx[i], 940); show(c.g, ctxO * p(t, T.inText + i * 0.25, 0.4)); });

    // ---------- the call is predicted, token by token ----------
    const callO = vis(t, T.only - 0.4, T.outside - 0.3, 0.5, 0.5);
    const xs = rowX(callTiles, 1060, 8);
    const nCall = Math.floor(pl(t, T.only + 1.0, (T.inputs + 0.6) - (T.only + 1.0)) * CALL.length + 0.001);
    callTiles.forEach((c, i) => {
      move(c.g, xs[i], 900);
      show(c.g, callO * (i < nCall ? 1 : 0) * (1 - p(t, T.forecast + 1.2, 0.5)));
      set(c.glow, { opacity: i === 0 ? 0.3 + 0.3 * Math.sin(t * 6) : 0 });
    });
    const slotO = vis(t, T.predicts - 0.4, T.never, 0.3, 0.4) + vis(t, T.again, T.rainLikely, 0.3, 0.3);
    const fxs = rowX(fcTiles, 1060, 8);
    move(slot.g, t < T.never ? xs[Math.min(nCall, CALL.length - 1)] : fxs[fxs.length - 1] + fcTiles[fcTiles.length - 1].w / 2 + 60, 900);
    if (t < T.never && nCall >= CALL.length) show(slot.g, 0);
    slot.pulse(t); if (!(t < T.never && nCall >= CALL.length)) show(slot.g, clamp(slotO));
    // request goes out, forecast comes back
    show(SRV, vis(t, T.watches, T.outside - 0.3, 0.6, 0.5));
    set(srvSpin, { transform: `rotate(${t * 240})`, opacity: vis(t, T.runs, T.forecast + 1, 0.3, 0.3) });
    show(reqPath, vis(t, T.runs - 0.4, T.forecast + 1, 0.3, 0.4)); draw(reqPath, p(t, T.runs - 0.4, 0.8));
    const rq = p(t, T.runs, 1.2, easeOut);
    const rp = pointOn(reqPath, rq);
    move(packet, rp.x, rp.y - 40, 0.8); show(packet, vis(t, T.runs, T.forecast, 0.2, 0.3));
    show(resPath, vis(t, T.forecast - 0.2, T.again, 0.3, 0.4)); draw(resPath, p(t, T.forecast - 0.2, 1.0));
    const fp = pointOn(resPath, p(t, T.forecast + 0.2, 1.4, easeOut));
    move(fcast, fp.x, fp.y); show(fcast, vis(t, T.forecast, T.adds + 0.8, 0.3, 0.3));
    const fx = rowX(fcTiles, 1060, 8);
    fcTiles.forEach((f, i) => { move(f.g, fx[i], 900); show(f.g, vis(t, T.adds + 0.8 + i * 0.15, T.outside - 0.3, 0.3, 0.4) * (1 - p(t, T.rainLikely - 0.6, 0.5))); });

    // ---------- split view: outside vs inside ----------
    const pS = vis(t, T.outside - 0.3, T.result - 0.2, 0.6, 0.6);
    show(SPLIT, pS);
    if (pS > 0) {
      move(outsideLab.g, 260, 90); move(insideLab.g, 560, 600);
      show(insideLab.g, p(t, T.inside - 0.2, 0.5));
      move(smart, 1000, 290);
      const s2x = rowX(s2Tiles, 960, 10);
      const n2 = Math.floor(pl(t, T.inside, 5) * STR2.length + 0.001);
      s2Tiles.forEach((tt, i) => { move(tt.g, s2x[i], 760); show(tt.g, i < n2 ? 1 : 0); set(tt.glow, { opacity: STR2[i].startsWith('‹') ? 0.3 * vis(t, T.command, T.result) : 0 }); });
      move(forYou.g, (s2x[0] + s2x[3]) / 2, 860); show(forYou.g, p(t, T.forYou, 0.5));
      move(forApp.g, (s2x[4] + s2x[7]) / 2, 860); show(forApp.g, p(t, T.command, 0.5));
    }
    // ---------- weights unchanged ----------
    const pW = p(t, T.result - 0.2, 0.6);
    show(weightsG, pW);
    if (pW > 0) {
      move(weightsG, 1080, 760);
      wDials.forEach((d, i) => d.setValue(Math.sin(i * 1.9)));
      show(wLock, p(t, T.retrain, 0.4, easeBack));
      show(CHAT, Math.max(mainO, pW)); move(CHAT, 340, 540 - 60 * pW, 1 - 0.25 * pW);
      // the context keeps growing (more chat), the weights stay still
      show(wLab, p(t, T.next - 0.4, 0.5));

    }
    const rk2 = p(t, T.result + 0.2, 1.2, easeOut);
    move(res2.g, lerp(1500, 340, rk2), lerp(300, 700, rk2), lerp(1.1, 0.9, rk2)); show(res2.g, p(t, T.result, 0.4));
    show(noPath, vis(t, T.retrain - 0.4, cue.duration + 1, 0.3, 0.3)); draw(noPath, p(t, T.retrain - 0.4, 0.6));
    move(noX, 690, 755, 0.7 * p(t, T.retrain, 0.4, easeBack)); show(noX, p(t, T.retrain, 0.3));
  };
}
