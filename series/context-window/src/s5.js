// 5. How one word finds another: one token becomes 2,880 numbers and a place on a map; attention threads find "peanuts"; one note changes the odds.
import { p, pl, vis, clamp, lerp, easeOut, easeBack, easeIO, show, set, move, g, C, hash, rect, txt, mix } from './engine.js';
import { THREE, COL, put, glow, setGlow, v3, tile3, swarm, cable, RoundedBoxGeometry, label3 } from './world.js';
import { tag, counter, odds, AMBER } from './kit5.js';
import { tower } from './s4.js';

export function createS5({ W, svg, cue, group }) {
  const T = (q, a) => cue.at(q, a), E = (q, a) => cue.end(q, a);
  const tQ = T('The question at the'), tDes = T('about dessert'), tW = T('The word that'), tPe = T('"peanuts",'), tFar = T('is far above'), tHow = T('How does one'), tRem = T('Remember, every'), tNot = T('Not one number'), tLong = T('but a long list'), t2880 = T('two thousand'), tEmb = T('That list is'), tMap = T('like a position'), tWords = T('where words used'), tNear = T('end up near'), tNow = T('Now the newest'), tScore = T('gives every earlier'), tUse = T('How useful are'), tPct = T('Then the scores'), t40 = T('gets forty'), tAl = T('"allergic"'), t20 = T('and "dessert"'), tRest = T('Everything else shares'), tReal = T('In a real model'), tTake = T('And then it takes'), tCall = T('This step is called'), tAg = T('It happens again'), tEv = T('in every layer'), tHeart = T("And it's the heart"), tTr = T('Transformer,'), tSo = T('So what does'), tSay = T('Say the reply'), tHab = T('"How about some"'), tWith = T('With the allergy'), tMan = T('"mango" might'), t60 = T('a sixty percent'), tPea = T('and "peanut" less'), tAway = T('Now take away'), tNoth = T('and change nothing'), tJump = T('And "peanut" might'), t25 = T('twenty-five'), tSame = T('Same model.'), tSq = T('Same question.'), tOne = T('One line on'), tWhy = T("That's why the"), tReach = T('Attention can reach'), tCant = T("But it can't reach"), tEnd = cue.duration;
  // ---- the long column of tiles, seen from the question end
  const F = new THREE.Group(), MP = new THREE.Group(), TWG = new THREE.Group(); group.add(F, MP, TWG);
  const NEW = v3(0, 0.12, 3.9), N = 330; const pos = [], inst = swarm(F, new RoundedBoxGeometry(1, 0.1, 0.34, 2, 0.05), new THREE.MeshStandardMaterial({ roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.04 }), N), cc = new THREE.Color(), base = [0x2d5f73, 0x38527e, 0x4d4680, 0x6a3f56, 0x2f6650].map(x => new THREE.Color(x));
  for (let i = 0; i < N; i++) { const r = Math.floor(i / 10); pos.push([((i % 10) - 4.5) * 0.84 + (hash(i) - 0.5) * 0.16, 3.0 - r * 0.62 - 0.1, 0.5 + 0.28 * hash(i * 3)]); }
  const KEY = [['peanuts', v3(1.2, 0.14, -8.6), COL.amber, 0.40], ['allergic', v3(-0.6, 0.14, -8.6), COL.amber, 0.30], ['dessert', v3(-1.4, 0.14, 2.2), COL.rose, 0.20]].map(([w, at, c, v]) => ({ m: tile3(F, w, c, { h: 0.62 }), at, v, c, w }));
  const qT = ['What', 'should', 'we', 'have', 'for', 'dessert', '?'].map((w, i) => ({ m: w === 'dessert' ? null : tile3(F, w, COL.cyan, { h: 0.5 }), w }));
  const newest = tile3(F, '…', COL.teal, { h: 0.62, w: 1.1 }), nGlow = glow(F, COL.teal, 3, 0.4);
  const note = W.mkNote(F, 2.2);
  const cab = KEY.map(k => cable(F, k.c, { halo: 0.2 })), thin = Array.from({ length: 34 }, (_, i) => ({ c: cable(F, 0x7fb7c9, { halo: 0.1 }), i: Math.floor(hash(i * 7.3) * 240) })), other = Array.from({ length: 18 }, (_, i) => cable(F, [COL.violet, COL.cyan, COL.green][i % 3], { halo: 0.12 }));
  const drops = KEY.map(k => Array.from({ length: 6 }, () => glow(F, k.c, 0.6, 0)));
  // ---- the map of meaning
  const bigT = tile3(MP, 'peanuts', COL.amber, { h: 1.1 }), NB = 360, bar = swarm(MP, new THREE.BoxGeometry(1, 1, 0.02), new THREE.MeshBasicMaterial({ toneMapped: false }), NB);
  const MW = [['peanuts', -3.2, 0.6, COL.amber], ['almonds', -2.5, 1.35, 0xff9f5a], ['cashews', -4.1, 1.3, 0xff9f5a], ['groundnuts', -3.5, -0.15, 0xff9f5a], ['pudding', 0.7, 2.3, COL.rose], ['cake', 1.6, 1.7, COL.rose], ['ice cream', 0.2, 1.5, COL.rose], ['candles', 3.9, -1.6, COL.cyan], ['balloons', 4.9, -0.9, COL.cyan], ['music', 2.2, -2.5, COL.violet], ['dancing', 3.3, -2.9, COL.violet]].map(([w, x, y, c], i) => ({ w, x, y, c, dot: glow(MP, c, 1, 0), l: tag(svg, w, i ? 32 : 40, i ? '#dbe7ef' : AMBER), i }));
  const starN = 700, sg = new THREE.BufferGeometry(); { const a = new Float32Array(starN * 3); for (let i = 0; i < starN; i++) { a[i * 3] = (hash(i) - 0.5) * 22; a[i * 3 + 1] = (hash(i + 999) - 0.5) * 13; a[i * 3 + 2] = -hash(i + 77) * 9 - 0.5; } sg.setAttribute('position', new THREE.BufferAttribute(a, 3)); }
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9cc6e6, size: 0.42, map: glowT(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); MP.add(stars); const link = [1, 2, 3].map(() => cable(MP, 0xffa95a, { halo: 0.15 }));
  // ---- all the layers
  const TW = tower(TWG, 24, { size: 4.2, gap: 0.62 }), arcs = Array.from({ length: 60 }, (_, i) => cable(TWG, i % 7 ? (i % 2 ? COL.cyan : COL.violet) : COL.amber, { halo: 0.12 }));
  // ---- overlay
  const cN = counter(svg, 960, 230, { size: 130, label: 'numbers for one token', color: AMBER }), pc = KEY.map(k => tag(svg, '0%', 62, k.c === COL.amber ? AMBER : '#ff9fb0', { mono: true, weight: 800 })), pr = tag(svg, '0%', 50, '#b9d3df', { mono: true, weight: 800 }), at = tag(svg, 'attention', 74, '#eaf6ff', { weight: 800 }), tf = tag(svg, 'Transformer', 74, '#eaf6ff', { weight: 800 }), mk = tag(svg, 'a made-up example', 28, '#8fa6b4');
  const od = g(svg), oB = odds(od, [{ label: 'mango', color: '#f7a531' }, { label: 'peanut', color: '#c98c4c' }], { bw: 170, gap: 90, H: 520, size: 54, max: 0.7 }); od.setAttribute('data-k', 'odds'); const say = tag(svg, 'How about some …', 58, '#e8f3f8', { weight: 800 });
  cue.mark('dive', 0.6); cue.mark('ribbon', tLong); cue.mark('stars', tMap); cue.mark('threads', tScore); [t40, tAl, t20].forEach(x => cue.mark('chime', x)); cue.mark('flow', tTake); cue.mark('rise', tAg); cue.mark('fizzle', tNoth); cue.mark('buzz', tJump + 0.4); cue.mark('reach', tReach); cue.mark('fizzle', tCant + 1.6);
  return t => {
    const inMap = t > tRem - 0.2 && t < tNow - 0.5, inTow = t > tAg - 0.3 && t < tSo - 0.3; F.visible = !inMap && !inTow; MP.visible = inMap; TWG.visible = inTow;
    cN.set(0, 0); pc.forEach(q => q.set(0, 0, 0)); [pr, at, tf, mk, say].forEach(q => q.set(0, 0, 0)); show(od, 0); MW.forEach(m => m.l.set(0, 0, 0));
    W.floor(false);
    if (inMap) {
      W.ambient(0.8, 0.5, 40, 90); const u = p(t, tNot, 0.8), fold = p(t, tMap - 0.4, 1.3), open = p(t, tMap + 0.2, 1.8, easeOut), out = 1 - p(t, tNow - 1.1, 0.6);
      bigT.visible = fold < 0.98; put(bigT, 0, lerp(0, 0.35, u) * (1 - fold), 0.2, p(t, tRem, 0.7, easeBack) * (1 - fold), Math.PI / 2 - 0.0, 0, 0); bigT.userData.light(0.4 + 0.3 * Math.sin(t * 3));
      const n = lerp(1, NB, p(t, tLong - 0.1, t2880 + 1.2 - tLong)), roll = p(t, t2880, 4) * 0; for (let i = 0; i < NB; i++) { const on = Math.abs(i - NB / 2) < n / 2 && t > tNot, a = (i - NB / 2) / NB, x = lerp(a * 12.4, -3.2, fold), y = lerp(-1.35, 0.6, fold), h = (0.35 + 1.0 * hash(i * 1.7)) * (0.85 + 0.15 * Math.sin(t * 5 + i)) * (1 - fold * 0.98); const v = hash(i * 9.1 + Math.floor(t * 6 + hash(i)) * 0); cc.setHSL(0.1 + (v - 0.5) * 0.09 + (hash(i * 4) > 0.8 ? 0.45 : 0), 0.85, 0.35 + 0.35 * v); bar.set(i, x, y, 0, on ? [0.024, h, 1] : 0, 0, 0, 0, cc); } bar.flush(); bar.m.visible = fold < 0.99;
      cN.set(Math.round(lerp(1, 2880, p(t, tLong, t2880 + 1.6 - tLong))), vis(t, tNot + 0.1, tMap - 0.3, 0.4, 0.5));
      stars.material.opacity = 0.75 * open * out; stars.rotation.z = t * 0.004;
      MW.forEach(m => { const k = m.i === 0 ? fold : p(t, tWords - 0.6 + m.i * 0.22, 0.6, easeOut); setGlow(m.dot, m.x, m.y, 0, (m.i ? 0.85 : 1.6) * k * (1 + 0.1 * Math.sin(t * 3 + m.i)), k * out); const q = W.px(v3(m.x, m.y - 0.34, 0)); m.l.set(q.x, q.y, k * out); });
      link.forEach((c, i) => { const k = p(t, tNear - 0.1 + i * 0.25, 0.7); c.set(v3(-3.2, 0.6, 0), v3(MW[i + 1].x, MW[i + 1].y, 0), v3(0, 0.1, 0.2), 0, k, 0.018, k * out * 0.9); });
      W.path(t, [[tRem - 0.2, [0, 0.2, 9.5], [0, 0, 0], 40], [tLong, [0, 0.2, 9.5], [0, 0, 0], 40], [tMap - 0.3, [0, 0, 11], [0, 0, 0], 40], [tMap + 1.6, [-0.6, 0.2, 10.5], [-0.2, 0, 0], 40], [tNear + 0.4, [-1.6, 0.6, 7.8], [-1.6, 0.4, 0], 40], [tNow, [-1.2, 0.5, 8.6], [-1.0, 0.3, 0], 40]]); return;
    }
    if (inTow) {
      const u = t - tAg, lev = ((u * 5.2) % 30) - 3; W.ambient(0.6, 0.5, 26, 90); TW.set(lev, 1, 1, t);
      arcs.forEach((c, i) => { const l = Math.floor(hash(i * 1.3) * 24), a = hash(i * 2.7) * 6, b = hash(i * 5.9) * 6, e = Math.exp(-Math.pow((l - lev) * 0.4, 2)); const y = l * 0.62 + 0.05; c.set(v3((Math.floor(a) - 2.5) * 0.64, y, (Math.floor(hash(i) * 6) - 2.5) * 0.64), v3((Math.floor(b) - 2.5) * 0.64, y, (Math.floor(hash(i + 50) * 6) - 2.5) * 0.64), 0.22, 0, 1, 0.014 + 0.02 * hash(i), 0.18 + e * 0.8); });
      const aa = 0.6 + u * 0.09, R = lerp(9, 17, p(t, tAg, 4.6)); W.shot([Math.sin(aa) * R, lerp(2, 9.5, p(t, tAg, 5)), Math.cos(aa) * R], [lerp(0, 2.6, p(t, tHeart - 0.3, 1.4)) * Math.cos(aa), lerp(2, 7.1, p(t, tAg, 5)), -lerp(0, 2.6, p(t, tHeart - 0.3, 1.4)) * Math.sin(aa)], 42, 0, t);
      tf.set(1360, 540, vis(t, tTr - 0.1, tSo - 0.4, 0.4, 0.4)); return;
    }
    const od0 = t > tSo - 0.4, last = t > tWhy - 0.5; W.ambient(0.42, 0.4, 14, 40); W.desk({ frame: 0.8, w: 9.6, d: 26, z: -8.4 }); W.lamp({ y: 7.5, body: 0, cone: 0, z: -2.6, tz: -2.6, angle: 1.0, power: 1.4 });
    const away = p(t, tAway + 0.5, 1.8), has = 1 - away; // the note leaves the desk
    const att = od0 ? 1 : p(t, tScore - 0.2, 1.7), pctK = od0 ? 1 : p(t, tPct - 0.2, 1.0);
    for (let i = 0; i < N; i++) { const [x, z, w] = pos[i]; const nearQ = z > 1.6, clear = Math.abs(x - 0.3) < 2.4 && z < -7.8 && z > -9.4; const scan = Math.max(0, 1 - Math.abs(z - lerp(3, -18, pl(t, tNow + 1, 2.4))) / 0.8) * (t > tNow ? 1 : 0) * (od0 ? 0 : 1); cc.copy(base[i % 5]).multiplyScalar(0.8 + scan * 1.8); inst.set(i, x, 0.06 + scan * 0.12, z, nearQ || clear ? 0 : [w, 1, 1], 0, 0, 0, cc); } inst.flush();
    let qx = -3.35; const qz = 2.2; qT.forEach(({ m, w }) => { const mm = m || KEY[2].m, ww = mm.userData.w * (m ? 1 : 0.8); put(mm, qx + ww / 2, 0.08, qz, m ? 1 : 0.8); mm.userData.fade(1); if (!m) KEY[2].at.set(qx + ww / 2, 0.14, qz); qx += ww + 0.1; });
    KEY.slice(0, 2).forEach((k, i) => { const y = away * 4.4, o = 1 - p(t, tAway + 1.6, 0.8); k.m.userData.fade(o); put(k.m, k.at.x, 0.14 + y, k.at.z, 1.1, -0.2 * away); k.m.userData.light(0.25 + 0.3 * Math.sin(t * 3 + i) + vis(t, i ? tAl : tPe, i ? t20 : tHow, 0.3, 0.6)); });
    KEY[2].m.userData.light(0.2 + vis(t, tDes, tW, 0.3, 0.5));
    note.set(0.35, 0.1 + away * 4.6, -10.1, { k: 1 - p(t, tAway + 1.6, 0.8), s: 1, lit: 0.6 + 0.2 * Math.sin(t * 2), rx: 0.35 + 0.3 * away });
    newest.userData.fade(1); put(newest, NEW.x, 0.12, NEW.z, 1 + 0.04 * Math.sin(t * 4)); newest.userData.light(0.4 + 0.3 * Math.sin(t * 4)); const fill = p(t, tTake + 0.8, 2.4); setGlow(nGlow, NEW.x, 0.3, NEW.z, 2.6 + fill * 1.4, 0.35 + 0.3 * fill); nGlow.material.color.set(fill > 0.05 ? mix('#5eead4', '#ffb020', fill) : COL.teal);
    const arch = [3.3, 2.7, 0.7], mult = od0 ? 0.7 : 1;
    cab.forEach((c, i) => { const cut = i < 2 ? p(t, tAway + 0.45 + i * 0.35, 0.5) : 0, r = lerp(0.014, 0.02 + KEY[i].v * 0.17, pctK) * mult, sel = od0 || t > tReal ? 1 : 1; const op = i < 2 && od0 ? (1 - cut) : 1; c.set(NEW, i < 2 ? v3(KEY[i].at.x, 0.2, KEY[i].at.z) : KEY[2].at, arch[i], 0, last ? 0 : att * (1 - cut * 0.6), r, last ? 0 : op * sel); });
    thin.forEach(({ c, i }, j) => { const q = pos[i]; c.set(NEW, v3(q[0], 0.12, q[1]), 0.5 + (3 - q[1]) * 0.19, 0, last ? 0 : p(t, tScore + hash(j) * 0.9, 1.1) * (od0 ? 1 : 1), 0.008, (last ? 0 : od0 ? 0.25 : 0.5) * (0.6 + 0.4 * Math.sin(t * 2 + j))); });
    other.forEach((c, j) => { const k = vis(t, tReal + 0.2 + (j % 3) * 0.7, tTake - 0.2, 0.8, 0.7), q = pos[Math.floor(hash(j * 3.1) * 260)]; c.set(v3(NEW.x, NEW.y, NEW.z), v3(q[0], 0.12, q[1]), 0.8 + (3 - q[1]) * 0.24, 0, k, 0.012 + 0.03 * hash(j), k * 0.8); });
    drops.forEach((D, i) => D.forEach((d, j) => { const on = vis(t, tTake, tAg, 0.5, 0.3), u = (t * 0.45 + j / 6) % 1, q = cab[i].point(KEY[i].at, NEW, arch[i], u); setGlow(d, q.x, q.y, q.z, 0.35 + KEY[i].v * 1.6, on * Math.sin(Math.PI * u)); }));
    if (last) { // one thread crosses a vast field; the next one runs off the edge of the desk
      const r = p(t, tReach + 0.1, 1.9), hold = 1 - p(t, tCant - 0.1, 0.6), far = v3(-1.8, 0.2, -18.6); cab[0].set(NEW, far, 4.6, 0, r, 0.045, hold); cab[0].color(COL.cyan); setGlow(drops[0][0], far.x, 0.4, far.z, 3.4, p(r, 0.93, 0.07) * hold);
      const r2 = p(t, tCant + 0.2, 2.0), die = p(t, tCant + 1.7, 0.8); cab[1].set(NEW, v3(13, 3, -13), 3.2, die * 0.8, r2, 0.045, (1 - die) * (0.75 + 0.25 * Math.sin(t * 30))); cab[1].color(COL.amber);
      W.path(t, [[tWhy - 0.5, [0, 2.6, 8.4], [0, 0.6, -2], 42], [tReach, [0, 2.6, 8.6], [0, 0.7, -5], 42], [tReach + 2, [1.4, 5.0, 8.6], [0, 0.4, -8], 42], [tCant + 1.8, [-1.5, 5.4, 9.4], [3.6, 0.8, -6], 44], [tEnd + 1, [-1.7, 5.6, 9.8], [3.8, 0.8, -6], 44]]); return;
    }
    cab[0].color(COL.amber); cab[1].color(COL.amber);
    if (!od0) {
      const k = [t40, tAl + 0.6, t20 + 0.6]; KEY.forEach((q, i) => { const s = W.px(v3(q.at.x, i < 2 ? 0.95 : 0.6, q.at.z)), o = vis(t, k[i] - 0.15, tTake, 0.3, 0.5); pc[i].set(s.x + (i === 0 ? 36 : i === 1 ? -36 : 0), s.y - (i < 2 ? 26 : 34), o, 1, `${Math.round(q.v * 100 * p(t, k[i] - 0.15, 0.7, easeOut))}%`); });
      const s = W.px(v3(3.4, 0.4, -2.4)); pr.set(s.x, s.y, vis(t, tRest, tTake, 0.3, 0.5), 1, `${Math.round(10 * p(t, tRest, 0.6))}%`); mk.set(250, 1030, vis(t, t40 - 1, tReal, 0.4, 0.4)); at.set(960, 170, vis(t, tCall + 0.7, tAg - 0.3, 0.4, 0.3));
      W.path(t, [[0, [0, 11, 10], [0, 0, -4], 42], [tQ + 0.6, [0, 1.9, 7.6], [0, 0.4, 1.2], 38], [tW, [0, 1.9, 7.4], [0, 0.4, 0.8], 38], [tFar + 0.4, [0, 3.0, 0.6], [0.3, 0.2, -9], 38], [tHow + 0.2, [0, 3.6, 9.6], [0, 0.4, -2.6], 42], [tRem - 0.2, [0, 2.4, 6.4], [0, 0.4, 0], 40], [tNow - 0.4, [0, 2.4, 8.4], [0, 0.6, -2], 42], [tScore + 1.5, [1.9, 4.6, 9.6], [0, 0.6, -2.4], 44], [tPct, [0.8, 5.2, 9.0], [0.1, 0.3, -2.4], 42], [tReal, [0.8, 5.0, 8.8], [0.1, 0.4, -2.6], 43], [tTake, [-2.6, 4.2, 8.4], [0, 0.8, -2.6], 44], [tCall + 0.4, [-1.2, 2.6, 7.6], [0, 0.6, 0.6], 40], [tAg, [-0.8, 2.4, 7.2], [0, 0.6, 1.2], 40]]);
    } else {
      const inO = p(t, tWith - 0.3, 0.7) * (1 - p(t, tWhy - 0.9, 0.4)), q = p(t, tJump + 0.3, 1.1, easeBack), m0 = p(t, tMan, t60 + 0.8 - tMan), n0 = p(t, tPea, 0.6); show(od, inO); move(od, 1480, 800, 1); oB.set([lerp(0.6 * m0, 0.4, q), lerp(0.006 * n0, 0.25, q)], 1, (v, i) => (i === 1 && q < 0.02 ? (n0 > 0.3 ? '<1%' : '') : `${Math.round(v * 100)}%`)); say.set(lerp(960, 1480, p(t, tWith - 0.5, 0.8)), lerp(880, 170, p(t, tWith - 0.5, 0.8)), vis(t, tHab - 0.1, tWhy - 0.8, 0.4, 0.4)); mk.set(1480, 950, inO * 0.9);
      W.path(t, [[tSo - 0.4, [0, 3.2, 8.6], [0, 0.6, -2.6], 42], [tWith, [1.6, 4.8, 9.4], [1.9, 0.5, -3], 42], [tAway, [1.6, 4.4, 6.6], [2.0, 0.9, -5], 42], [tAway + 2.4, [1.4, 4.4, 5.6], [2.1, 1.3, -6], 42], [tOne, [1.6, 5.0, 9.4], [1.9, 0.5, -3], 42], [tWhy, [1.6, 5.0, 9.8], [1.7, 0.5, -3], 42]]);
    }
  };
}
import { glowTex as glowT } from './world.js';
