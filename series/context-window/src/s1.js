// 1. The peanut mystery: one chat remembers Mia's allergy, a new one does not.
import { p, pl, vis, clamp, lerp, easeOut, easeBack, show, set, move, g, C, rect, txt, el, mix, hash } from './engine.js';
import { THREE, COL, put, glow, setGlow, box, v3 } from './world.js';
import { chat, thread, AMBER, tag, measure } from './kit5.js';

/** The party plate and its two desserts (used again in sections 11 and 12). */
export function party(group) {
  const gg = new THREE.Group(); group.add(gg);
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.35, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1, transparent: true });
  const add = (geo, mat, x = 0, y = 0, z = 0, par = gg) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const lathe = (pts, n = 64) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(q => new THREE.Vector2(...q))).getPoints(40), n);
  const table = add(new THREE.CylinderGeometry(4.4, 4.4, 0.2, 72), std(0x2f3a55, { r: 0.8 }), 0, -0.14, 0);
  const plateM = std(0x8d98a5, { r: 0.3 }); plateM.side = THREE.DoubleSide; const plate = add(lathe([[0, 0.02], [0.9, 0.02], [1.25, 0.08], [1.6, 0.24], [1.62, 0.27], [1.3, 0.14], [0.9, 0.07], [0, 0.07]].reverse()), plateM);
  [[0.98, 0.012, 0.085, 0x5f6b78], [1.36, 0.016, 0.155, 0x6f7b88]].forEach(([r, w, y, c]) => { const m = add(new THREE.TorusGeometry(r, w, 8, 90), std(c, { r: 0.4 }), 0, y, 0); m.rotation.x = Math.PI / 2; m.castShadow = false; });
  const ringM = new THREE.MeshBasicMaterial({ color: COL.green, transparent: true, toneMapped: false }); const ring = add(new THREE.TorusGeometry(1.66, 0.03, 10, 90), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.26; ring.castShadow = false;
  const halo = glow(gg, COL.green, 6, 0); halo.position.y = 0.3;
  const pud = new THREE.Group(); gg.add(pud);
  add(lathe([[0, 0.92], [0.45, 0.91], [0.62, 0.82], [0.72, 0.5], [0.86, 0.12], [0.88, 0.04], [0.84, 0], [0, 0]].reverse()), std(0xf29a1f, { r: 0.18, e: 0x5a2a00, ei: 0.5 }), 0, 0.07, 0, pud);
  [[0, 1.03, 0.05], [0.22, 1.01, -0.12], [-0.2, 1.0, -0.1], [0.05, 1.15, -0.05]].forEach(([x, y, z], i) => { const c = add(new THREE.BoxGeometry(0.2, 0.2, 0.2), std(0xffc23a, { r: 0.25, e: 0x8a5000, ei: 0.9 }), x, y + 0.04, z, pud); c.rotation.set(i, i * 2, i * 0.7); });
  [0.4, -0.5].forEach((a, i) => { const l = add(new THREE.SphereGeometry(0.24, 16, 10), std(0x57b36a, { r: 0.5, e: 0x1f5a2c, ei: 0.8 }), 0.12 * (i ? -1 : 1), 1.24, 0.02, pud); l.scale.set(1, 0.14, 0.42); l.rotation.z = a; });
  const roll = new THREE.Group(); gg.add(roll);
  [[-0.42, 0.42, 0.25], [0.42, 0.42, -0.1]].forEach(([x, y, z], i) => {
    const r1 = new THREE.Group(); r1.position.set(x, y, z); r1.rotation.y = 0.5 + i * 0.25; roll.add(r1);
    const wrapM = std(0xf0dfbd, { r: 0.7 }); const c = add(new THREE.CapsuleGeometry(0.33, 1.1, 8, 28), wrapM, 0, 0, 0, r1); c.rotation.x = Math.PI / 2;
    for (let k = 0; k < 3; k++) { const s = add(new THREE.SphereGeometry(0.2, 20, 14), std([0xcfa0d8, 0xf4ead0, 0xb9dba0][k], { r: 0.45 }), (k - 1) * 0.17, 0.06 + (k === 1 ? 0.1 : 0), 0.78, r1); s.scale.z = 0.6; }
    for (let k = 0; k < 26; k++) { const a = hash(k + i * 40) * 3.1 - 1.55, zz = (hash(k * 3 + i) - 0.5) * 1.3; const n = add(new THREE.SphereGeometry(0.055 + 0.03 * hash(k), 8, 6), std(0xb5793a, { r: 0.6 }), Math.sin(a) * 0.34, Math.cos(a) * 0.34, zz, r1); n.scale.y = 0.7; }
  });
  for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.4, R = 1.08 + 0.12 * hash(k); const n = new THREE.Group(); n.position.set(Math.cos(a) * R, 0.2, Math.sin(a) * R); n.rotation.y = k; roll.add(n); const m = std(0xc98c4c, { r: 0.7 }); [-0.09, 0.09].forEach(dx => { const q = add(new THREE.SphereGeometry(0.105, 14, 10), m, dx, 0, 0, n); q.scale.set(1.05, 0.85, 0.85); }); }
  // small party things around the plate
  const cand = []; for (let k = 0; k < 5; k++) { const a = -2.75 + k * 0.5, R = 3.0; const c = add(new THREE.CylinderGeometry(0.07, 0.08, 0.7 + 0.35 * hash(k), 16), std([0xf0a6b8, 0xa6c8f0, 0xf2f0e6][k % 3], { r: 0.5 }), Math.cos(a) * R, 0.35, Math.sin(a) * R * 0.8); const f = glow(gg, 0xffd9a0, 0.6, 0.9); f.position.set(c.position.x, 0.9 + 0.17 * hash(k), c.position.z); cand.push(f); }
  const conf = []; for (let k = 0; k < 40; k++) { const a = hash(k) * 6.28, R = 1.95 + 1.9 * hash(k + 70); const m = add(new THREE.BoxGeometry(0.1, 0.012, 0.06), std([0x5eead4, 0xb79bff, 0xfb7185, 0x7dd3fc][k % 4], { r: 0.6, e: 0x111111 }), Math.cos(a) * R, -0.03, Math.sin(a) * R); m.rotation.y = k; conf.push(m); }
  return { g: gg, pud, roll, set(t, o = {}) {
    const lit = o.lit ?? 9, fall = o.fall ?? 1; conf.forEach((m, i) => { const q = clamp(fall * 1.6 - hash(i + 5) * 0.6); m.position.y = -0.03 + (1 - q * q) * 7; m.rotation.x = m.rotation.z = (1 - q) * 9 * hash(i); });
    const d = o.mango ?? 0, r = o.peanut ?? 0, wob = o.wobble || 0;
    pud.visible = d > 0.01; pud.scale.set(d * (1 + wob * 0.06), d * (1 - wob * 0.09), d * (1 + wob * 0.06)); pud.position.y = o.mangoY || 0;
    roll.visible = r > 0.01; roll.scale.setScalar(Math.max(r, 0.001)); roll.position.y = o.peanutY || 0;
    const v = o.verdict ?? 0; ringM.color.set(v >= 0 ? COL.green : COL.red); ringM.opacity = Math.abs(v); ring.visible = Math.abs(v) > 0.01; halo.material.color.set(v >= 0 ? COL.green : COL.red); halo.material.opacity = Math.abs(v) * 0.45;
    plateM.color.set(0x8d98a5).lerp(new THREE.Color(v >= 0 ? 0x9fe8b8 : 0xf08a8a), Math.abs(v) * 0.75);
    cand.forEach((f, i) => { f.scale.setScalar(Math.max(0.001, clamp(lit - i)) * (0.55 + 0.1 * Math.sin(t * 9 + i * 2))); });
  } };
}

export const CHAT1 = [
  { me: true, t: "It's for my friend Mia. She's allergic to peanuts.", hl: ['Mia', 'peanuts'] },
  { t: "Got it. No peanuts for Mia. Let's plan!" }, { me: true, t: 'Twelve guests. Is that too many?' }, { t: 'Twelve is lovely. Use one long table.' }, { me: true, t: 'Which music?' }, { t: 'Soft jazz first, then dancing.' }, { me: true, t: 'And flowers?' }, { t: 'White lilies and eucalyptus.' }, { me: true, t: 'What time should we start?' }, { t: 'Seven. Dinner at half past.' },
  { me: true, t: 'So what should we have for dessert?' }, { t: 'Mango pudding. No peanuts, so it should be fine for Mia.', hl: ['Mia'] },
];
export const CHAT2 = [{ me: true, t: "What should we have for dessert at Mia's birthday dinner?" }, { t: 'How about peanut ice cream rolls?' }];

export function createS1({ W, svg, cue, group }) {
  const T = (q, a) => cue.at(q, a), E = (q, a) => cue.end(q, a);
  const tMsg = T("It's for my friend"), tMsgE = E('allergic to peanuts.'), tChat = T('You chat about'), tTen = T('Ten messages later,'), tAsk = T('So what should we'), tAskE = E('have for dessert?'), tAns = T('Mango pudding.'), tFine = T('so it should be'), tMia = T('Mia.', tFine), tNice = T('Nice.'), tRem = T('It remembered.'),
    tNew = T('Now you open'), tOffS = T('memory feature switched'), tAgain = T('What should we have', tNew), tAgainE = E('birthday dinner?', tNew), tSays = T('This time, it says'), tHowA = T('How about peanut'), tRolls = E('ice cream rolls?'), tSame = T('Same AI.'), tSame2 = T('Same Mia.'), tWhat = T('So what happened'), tBehind = T('To solve this,'), tGo = T('behind the screen.');
  const P = party(group);
  const g1 = g(svg), g2 = g(svg), over = g(svg);
  const c1 = chat(g1, 860, 860, CHAT1, { title: 'Birthday dinner', size: 35 }), c2 = chat(g2, 860, 860, CHAT2, { title: 'New chat', size: 35 });
  const hint = g(g1); txt(hint, 0, 20, 'What are we planning?', { size: 46, weight: 700, fill: '#5d7a90' });
  const th = thread(over), note = g(over);
  const noteR = rect(note, -92, -54, 184, 108, { r: 10, fill: AMBER, stroke: 'none', attrs: { filter: 'url(#glow)' } }); txt(note, 0, -18, 'Mia', { size: 40, weight: 800, fill: '#3a2200' }); txt(note, 0, 24, 'no peanuts', { size: 25, weight: 700, fill: '#3a2200' });
  const bits = ['Mia', 'peanuts'].map(w => txt(over, 0, 0, w, { size: 40, weight: 800, fill: AMBER, attrs: { filter: 'url(#glow)' } }));
  // memory switch
  const sw = g(g2); rect(sw, -150, -34, 300, 68, { r: 34, fill: '#102030', stroke: '#35546a', sw: 2 }); const swL = txt(sw, -34, 2, 'Memory', { size: 30, weight: 700, fill: C.ink }); const swT = rect(sw, 58, -19, 72, 38, { r: 19, fill: C.teal, stroke: 'none' }), swK = el('circle', { cy: 0, r: 15, fill: '#fff' }, sw);
  const cx1 = 560, cy = 545, iM = c1.word(0, 'Mia'), iP = c1.word(0, 'peanuts'), jM = c1.word(11, 'Mia');
  cue.mark('pop', tMsgE + 0.9); cue.mark('chime', tMia); cue.mark('land', tNice - 0.05); cue.mark('click', tOffS + 1.1); cue.mark('whoosh', tNew + 0.2); cue.mark('fizzle', tSays + 0.3); cue.mark('buzz', tHowA + 1.2); cue.mark('dive', tGo - 0.6);
  return t => {
    P.g.visible = true;
    const swap = p(t, tNew, 1.3), dive = p(t, tBehind + 0.3, tGo + 1.4 - tBehind - 0.3, k => k * k * k);
    // the party table on the right
    W.ambient(0.4); W.lamp({ y: 5.4, x: 0, z: 0, k: 1, body: 0, power: 0.85, cone: 0, angle: 0.7 });
    const m = p(t, tNice - 0.55, 0.55, k => k * k), mOut = p(t, tNew + 0.1, 0.8), r = p(t, tHowA + 0.6, 0.6, k => k * k), w = t > tNice ? Math.exp(-(t - tNice) * 2.6) * Math.cos((t - tNice) * 15) : 0, w2 = t > tHowA + 1.2 ? Math.exp(-(t - tHowA - 1.2) * 3) * Math.sin((t - tHowA - 1.2) * 16) : 0;
    const verdict = vis(t, tNice, tNew + 0.2, 0.3, 0.6) - p(t, tHowA + 1.2, 0.35) * (0.82 + 0.18 * Math.sin(t * 5));
    P.set(t, { lit: (t - 0.7) * 1.7, fall: pl(t, 0.6, 3.4), mango: m * (1 - mOut) > 0 ? 1 - mOut : 0, mangoY: (1 - m) * 6, wobble: w,  peanut: r > 0 ? 1 : 0, peanutY: (1 - r) * 6 + Math.max(0, w2) * 0.12, verdict });
    P.g.rotation.y = 0.28 * Math.sin(t * 0.22) - 0.1; P.g.position.set(0, 0, 0);
    const near = p(t, tNice - 1.2, 1.4) * (1 - p(t, tNew, 1.6)) + p(t, tHowA + 0.2, 1.2) * 0.9;
    W.shot([lerp(-2.7, -2.35, near), lerp(4.6, 3.7, near), lerp(8.8, 7.2, near)], [lerp(-2.9, -2.35, near), 0.55, 0], 38, 0, t);
    // first chat
    const o1 = (1 - swap); show(g1, o1 > 0.01 ? 1 : 0);
    const tk = i => (i < 2 ? 0 : tChat + 0.1 + (i - 2) * (tTen - tChat - 0.3) / 8);
    const pop = i => i === 0 ? p(t, tMsg - 0.3, 0.4, easeOut) : i === 1 ? p(t, tMsgE + 1.0, 0.4, easeOut) * p(t, tChat - 0.7, 0.3) : i < 10 ? p(t, tk(i), 0.35, easeOut) : i === 10 ? p(t, tAsk - 0.25, 0.35, easeOut) : p(t, tAskE + 0.15, 0.35, easeOut);
    const type = i => i === 0 ? pl(t, tMsg - 0.05, tMsgE - tMsg) : i === 10 ? pl(t, tAsk - 0.05, tAskE - tAsk) : i === 11 ? pl(t, tAns - 0.05, tMia + 0.35 - tAns) : 1;
    let sc = 0; for (let i = 1; i < 12; i++) { const a = i < 10 ? tk(i) || tChat - 0.7 : i === 10 ? tAsk - 0.3 : tAskE + 0.1; sc = lerp(sc, c1.to(i), p(t, a, 0.5)); }
    show(hint, vis(t, 1.4, tMsg - 0.7, 0.6, 0.4));
    const hl = Math.max(p(t, tMsgE + 0.1, 0.4), 0);
    c1.frame({ pop, type, scroll: sc, hl, t }); const s1 = 1 + 0.012 * Math.sin(t * 0.5), x1 = cx1 - swap * 1500 - (1 - p(t, 0.5, 1.4, easeOut)) * 1300; move(g1, x1, cy, s1, -swap * 5);
    // the two words lift off, meet, and become the note
    const a = c1.at(0, iM), b = c1.at(0, iP), up = p(t, tMsgE + 0.15, 0.6), join = p(t, tMsgE + 0.6, 0.5), born = p(t, tMsgE + 0.95, 0.45, easeBack), nx = 330, ny = -190;
    [[a, 0], [b, 1]].forEach(([q, i]) => { const x = lerp(q.x, nx - 60 + i * 60, join), y = lerp(q.y + 4 - up * 70, ny - 14 + i * 28, join); set(bits[i], { x: x1 + x * s1, y: cy + y * s1 }); show(bits[i], up * (1 - p(t, tMsgE + 0.95, 0.25))); });
    move(note, x1 + nx, cy + ny - sc, born * (1 + 0.03 * Math.sin(t * 4)), -4 + 3 * Math.sin(t * 1.3)); show(note, born > 0 ? clamp(1 - (sc - 20) / 130) : 0);
    // the thread that finds Mia, then the one that finds nothing
    const q = c1.at(11, jM, c1.to(11)), k1 = p(t, tFine - 0.25, tMia - tFine + 0.25), kO = 1 - p(t, tNew - 0.1, 0.5);
    const q2 = { x: 560 + 180, y: cy + 20 }, seek = p(t, tSays - 0.4, 1.1), dieA = p(t, tHowA - 0.1, 0.7);
    if (t < tNew + 0.6) th.set([[cx1 + 300, -60], [cx1 + 560, 160], [cx1 + 420, 470], [cx1 + q.x + 6, cy + q.y - 30]], 0, k1, k1 > 0 ? kO : 0);
    else th.set([[cx1 + 60, cy - 180], [cx1 + 420, cy - 320], [cx1 + 80 + 120 * Math.sin(t * 5), cy - 520], [cx1 + 260 * Math.sin(t * 3.1), -70]], dieA * 0.9, seek, seek > 0 ? (1 - dieA) * (0.6 + 0.4 * Math.sin(t * 34)) : 0);
    // second chat, and the dive through its glass
    const in2 = p(t, tNew + 0.25, 1.2), S = 1 + dive * 7; show(g2, in2 * (1 - p(dive, 0.35, 0.5)));
    c2.frame({ pop: i => i ? p(t, tSays, 0.35, easeOut) : p(t, tAgain - 0.25, 0.35, easeOut), type: i => i ? pl(t, tHowA - 0.05, tRolls - tHowA) : pl(t, tAgain - 0.05, tAgainE - tAgain), scroll: 0, t });
    move(g2, lerp(lerp(2500, cx1, in2), 960, p(t, tBehind - 0.2, 1.6)), cy, S * (1 + 0.012 * Math.sin(t * 0.5)), (1 - in2) * 5);
    const off = p(t, tOffS + 1.0, 0.25), sv = vis(t, tNew + 0.9, tBehind, 0.4, 0.4); move(sw, 0, 330, 1 + 0.12 * Math.sin(Math.PI * p(t, tOffS + 0.9, 0.5))); show(sw, sv); set(swK, { cx: lerp(112, 76, off) }); set(swT, { fill: mix('#2dd4bf', '#46586a', off) }); set(swL, { fill: mix('#eef5f8', '#8fa6b4', off) });
    if (dive > 0) { const d2 = p(dive, 0.25, 0.75); P.g.visible = d2 < 0.9; W.ambient(0.4 * (1 - d2)); W.lamp({ y: 5.4, k: 1 - d2, body: 0, cone: 0, power: 0.85, angle: 0.7 }); }
  };
}
