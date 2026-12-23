// 4. One small piece at a time: text → tiles → numbers → 24 layers → scores → one pick → again. Then scratch paper and effort.
import { p, pl, vis, clamp, lerp, easeOut, easeBack, show, set, move, g, C, hash, rect, txt, mix, el } from './engine.js';
import { THREE, COL, sheet, paperTex, put, glow, setGlow, v3, tile3, swarm, box, cable, RoundedBoxGeometry, label3 } from './world.js';
import { tag, counter, chat } from './kit5.js';

const PAL = [COL.teal, COL.cyan, COL.violet, COL.rose, COL.green, COL.blue, 0xfb923c];
/** A tower of glass layers, each a field of small lights. Used here and in sections 5 and 7. */
export function tower(parent, n = 24, o = {}) {
  const gg = new THREE.Group(); parent.add(gg); const S = o.size || 3.2, H = o.gap || 0.5, per = 36;
  const slab = swarm(gg, new RoundedBoxGeometry(S, 0.05, S, 2, 0.02), new THREE.MeshStandardMaterial({ color: 0x123047, emissive: 0x1b5a78, emissiveIntensity: 0.5, transparent: true, opacity: 0.34, roughness: 0.2, depthWrite: false }), n);
  const rimG = new THREE.BufferGeometry(); { const a = S / 2, q = [[-a, -a], [a, -a], [a, a], [-a, a]], v = []; for (let l = 0; l < n; l++) q.forEach(([x, z], i) => { const [x2, z2] = q[(i + 1) % 4]; v.push(v3(x, l * H, z), v3(x2, l * H, z2)); }); rimG.setFromPoints(v); }
  const rims = new THREE.LineSegments(rimG, new THREE.LineBasicMaterial({ color: 0x3fa6c9, transparent: true, opacity: 0.55 })); gg.add(rims);
  const dots = swarm(gg, new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), n * per), c = new THREE.Color(), dim = new THREE.Color(0x1d4a63), hot = new THREE.Color(0xd8fbff), mid = new THREE.Color(COL.cyan);
  return { g: gg, H, n, S, set(level, amt = 1, grow = 1, t = 0) {
    for (let l = 0; l < n; l++) { const on = clamp(grow * (n + 3) - l), y = l * H + (1 - on) * -1.2; slab.set(l, 0, y, 0, on > 0 ? [1, 1, 1] : 0); const e = Math.exp(-Math.pow((l - level) * 0.55, 2)) * amt; for (let i = 0; i < per; i++) { const k = l * per + i, x = ((i % 6) - 2.5) * S / 6.6, z = (Math.floor(i / 6) - 2.5) * S / 6.6, h = hash(k * 1.3), q = clamp(e * (0.4 + 1.1 * h) + 0.12 * Math.max(0, Math.sin(t * 2 + h * 40)) * amt); c.copy(dim).lerp(mid, clamp(q * 1.6)).lerp(hot, clamp(q * 1.6 - 0.7)); dots.set(k, x, y + 0.03, z, on * (0.7 + q * 1.5), 0, 0, 0, c); } }
    slab.flush(); dots.flush(); rims.material.opacity = 0.55 * clamp(grow);
  } };
}

export function createS4({ W, svg, cue, group }) {
  const T = (q, a) => cue.at(q, a), E = (q, a) => cue.end(q, a);
  const tHow = T('So how does the'), tNot = T('Not all at once'), tOne = T('It writes one small'), tTok = T('Those pieces are'), tWhole = T('Often, a token'), tPart = T("it's only part"), tEv = T('Everything on the desk'), tNum = T('And each token is'), tNumB = T('because numbers are'), tFlow = T('Then all those numbers'), tLay = T('layer after layer'), t24 = T('One well-known'), t24b = T('twenty-four'), tFar = T('And at the far'), tScore = T('gets a score'), tSoft = T('Then the software'), tPick = T('picks one of'), tNext = T("That's the next"), tGoes = T('That token goes'), tAgain = T('Then the model runs'), tA1 = T('And again.'), tA2 = T('And again.', tA1 + 0.3), tLong = T('A long answer'),
    tThink = T('Now, some apps'), tWhat = T("What's going on"), tScr = T('Picture some scratch'), tNotes = T('writes notes'), tBr = T('It breaks the'), tTry = T('tries something,'), tChk = T('and checks it'), tSee = T('What you see'), tSum = T('just a summary'), tSame = T("It's the same process"), tBut = T('But now those'), tBuild = T('so the answer can'), tEff = T('Some apps even'), tLow = T('low,'), tMed = T('medium,'), tHigh = T('high,', tMed), tMore = T('or even more'), tUs = T("That usually isn't"), tSE = T("It's the same expert"), tEx = T('In one example'), tFif = T('fifteen'), tThou = T('and thousands'), tHard = T('It can really'), tEasy = T('But it takes'), tNoD = T('you may not');
  const A = new THREE.Group(), M = new THREE.Group(), B = new THREE.Group(); group.add(A, M, B);

  // ---- part A: the desk, tiles
  const blank = sheet(A, paperTex('text', { w: 1100, h: 420, text: ' ' }), 6.4, 1.7);
  const words = ['How', 'about', 'a', 'mango', 'pudding', '?'], tiles = words.map((w, i) => tile3(A, w, PAL[i % PAL.length], { h: 0.5 }));
  const xs = (() => { const g1 = 0.12, tot = tiles.reduce((s, m) => s + m.userData.w, 0) + g1 * (tiles.length - 1); let x = -tot / 2; return tiles.map(m => { const c = x + m.userData.w / 2; x += m.userData.w + g1; return c; }); })();
  const whole = tile3(A, 'birthday', COL.cyan, { h: 0.8 }), parts = ['un', 'forget', 'table'].map((w, i) => tile3(A, w, PAL[i + 1], { h: 0.8 }));
  const TXT = "It's for my friend Mia . She's all ergic to pean uts . Twelve guests . One long table . Which music ? Soft jazz first , then dancing . And flowers ? White lil ies and euc aly ptus . Be helpful . Be polite . Today is the 14 th . Seven . Dinner at half past . So what should we have for dessert ?".split(' ');
  const F = []; { let x = -4.2, z = -2.05; TXT.forEach((w, i) => { const c = ['Mia', 'all', 'ergic', 'pean', 'uts'].includes(w) ? COL.amber : PAL[Math.floor(hash(i * 3) * PAL.length)], m = tile3(A, w, c, { h: 0.42 }), d = tile3(A, w, c, { h: 0.42, w: m.userData.w, digits: true }); if (x + m.userData.w > 4.25) { x = -4.2; z += 0.56; } F.push({ m, d, x: x + m.userData.w / 2, z, i }); x += m.userData.w + 0.09; }); }
  const pages = [[-3, -0.9], [0, -1.0], [3, -0.9], [-1.6, 1.15], [1.7, 1.15]].map(([x, z], i) => ({ m: sheet(A, paperTex(['chat', 'lines', 'doc', 'text', 'web'][i], { seed: i + 2, text: 'Be helpful. Be polite.', size: 60, more: 5, words: ["It's for my friend Mia."] }), 1.7, 2.1), x, z }));
  const blade = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 5.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true })); A.add(blade); const bladeG = glow(A, COL.teal, 1, 0);

  // ---- part M: the machine
  const TW = tower(M, 24, { size: 3.4, gap: 0.5 }), top = 24 * 0.5;
  const river = swarm(M, new RoundedBoxGeometry(0.34, 0.09, 0.2, 2, 0.03), new THREE.MeshStandardMaterial({ roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.18 }), 260), cc = new THREE.Color();
  const cand = [['mango', 0.92], ['coconut', 0.62], ['lemon', 0.5], ['chocolate', 0.42], ['fruit', 0.36], ['rice', 0.26], ['cake', 0.22]].map(([w, v], i) => ({ w, v, b: box(M, 0.5, 1, 0.5, PAL[i % 7], { r: 0.06, emissive: PAL[i % 7], ei: 0.35 }), l: label3(M, w, 0.32, { color: '#e9f4fb' }), x: (i - 3) * 1.12 }));
  const tailN = 150, tail = swarm(M, new THREE.BoxGeometry(0.07, 1, 0.3), new THREE.MeshStandardMaterial({ color: 0x6d87a0, emissive: 0x334a60, emissiveIntensity: 0.6, roughness: 0.6 }), tailN);
  const picked = tile3(M, 'mango', COL.teal, { h: 0.6 }), shaft = glow(M, COL.cyan, 1, 0);

  // ---- part B: scratch paper and effort
  const ansS = sheet(B, paperTex('text', { w: 900, h: 640, text: ' ', title: 'ANSWER', size: 60 }), 3.6, 2.5), scr = sheet(B, paperTex('text', { w: 900, h: 1000, text: ' ', title: 'SCRATCH PAPER', size: 56, bg: '#cfd4cf' }), 3.2, 3.5);
  const mk = (n, seed, x0, w, z0, dz, h, col) => { const out = []; let x = x0, z = z0, k = 0; while (out.length < n) { const ww = 0.2 + 0.34 * hash(seed + k * 1.7); if (x + ww > x0 + w) { x = x0; z += dz; } out.push([x + ww / 2, z, ww, h, col(k)]); x += ww + 0.05; k++; } return out; };
  const sT = mk(64, 3, -3.65, 2.7, -0.95, 0.27, 0.17, k => (k > 26 && k < 36 ? 0xc0565b : k > 52 ? 0x3f9d63 : 0x5f7391)), aT = mk(34, 9, 0.75, 3.1, -0.55, 0.3, 0.19, k => PAL[k % 7]);
  const inst = swarm(B, new RoundedBoxGeometry(1, 1, 1, 2, 0.12), new THREE.MeshStandardMaterial({ roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.05 }), sT.length + aT.length, { cast: true });
  const strike = box(B, 2.5, 0.03, 0.05, 0xd0484f), tick = label3(B, '✓', 0.7, { color: '#57d68a', flat: true }); const thr = Array.from({ length: 7 }, () => cable(B, COL.teal, { halo: 0.16 }));
  const NP = 260, pile = swarm(B, new THREE.BoxGeometry(1.6, 0.03, 2.1), new THREE.MeshStandardMaterial({ roughness: 0.9, emissive: 0xfff4e0, emissiveIntensity: 0.1 }), NP, { cast: true, receive: true }), pc = [new THREE.Color(0xc9ccc5), new THREE.Color(0xb7bcb4), new THREE.Color(0xd6d6cc)];
  const phone = g(svg); const ph = chat(phone, 470, 760, [{ me: true, t: 'Plan a dessert for Mia' }, { t: 'Checked the guests, allergies and season.' }], { phone: true, size: 31, title: 'Thinking …' });
  const dial = g(svg); const LV = ['low', 'medium', 'high', 'max']; rect(dial, -430, -62, 860, 124, { r: 62, fill: '#0c1826ee', stroke: '#3b5a72', sw: 3 }); const knob = rect(dial, -420, -52, 200, 104, { r: 52, fill: C.violet, stroke: 'none' }); const lv = LV.map((l, i) => txt(dial, -320 + i * 213, 3, l, { size: 38, weight: 800 }));
  const cL = counter(svg, 0, 0, { size: 88, label: 'thinking tokens', color: '#dcd3ff' }), runs = counter(svg, 1560, 250, { size: 96, label: 'runs of the model', color: '#9fe8ff' }), lay = counter(svg, 1500, 500, { size: 150, label: 'layers', color: '#9fe8ff' });
  // a hard knot comes loose with more thinking; an easy sum gets the same answer either way
  const HP = g(svg), knot = el('path', { fill: 'none', stroke: '#dcd3ff', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, HP), kT = tag(HP, '✓', 100, '#57d68a', { weight: 800 }), EZ = g(svg), ez = ['low', 'max'].map((s, i) => { const gg = g(EZ); move(gg, i ? 230 : -230, 0); rect(gg, -190, -70, 380, 140, { r: 30, fill: '#0f1e2dee', stroke: i ? '#b79bff' : '#4a637a', sw: 4 }); tag(gg, '2 + 2 = 4', 54, '#eef5f8', { weight: 800, mono: true }).set(0, 4, 1); tag(gg, s, 34, i ? '#cdb8ff' : '#9fb4c4').set(0, -104, 1); return gg; });
  const wT = tag(svg, 'one word, one token', 38, '#cfe3ea'), wP = tag(svg, 'one word, three tokens', 38, '#cfe3ea');
  [tHow + 1.2, tHow + 2.6, tNot + 0.6, tOne + 0.5, tOne + 1.3, tOne + 2.0].forEach(x => cue.mark('tile', x)); cue.mark('snip', tPart + 0.5); cue.mark('sweep', tEv + 0.2); cue.mark('flip', tNum + 0.6); cue.mark('rise', tFlow + 0.4); cue.mark('chime', tPick + 0.4); cue.mark('fast', tA1); [tLow, tMed, tHigh, tMore].forEach(x => cue.mark('click', x));
  return t => {
    const inM = t >= tFlow - 0.15 && t < tGoes + 0.2, inB = t >= tThink - 0.6, loop = t >= tGoes + 0.2 && t < tThink - 0.6; A.visible = !inM && !inB; M.visible = inM; B.visible = inB;
    [phone, dial, HP, EZ].forEach(n => show(n, 0)); [cL, runs, lay].forEach(c => show(c.g, 0)); wT.set(0, 0, 0); wP.set(0, 0, 0);
    if (inM) { // ------------------------------------------------ inside the machine
      W.floor(false); W.ambient(0.6, 0.5, 14, 50);
      const k = pl(t, tFlow, tScore - tFlow - 0.2), lvl = lerp(-3, 26, k) , u = t - tFlow; TW.set(lvl, 1, 1, t);
      for (let i = 0; i < 260; i++) { const y = -4 + ((hash(i) * 7 + u * 2.3 + i * 0.017) % 1) * 0 + lerp(-5, top + 0.5, clamp(k * 1.25 - hash(i * 1.9) * 0.3)), a = hash(i * 3.3) * 6.28 + y * 0.35, R = 0.25 + 1.2 * hash(i * 7.7) * (0.55 + 0.45 * Math.sin(y * 0.8 + i)); const on = y > -4.9 && y < top + 0.2; cc.set(i % 31 === 0 ? COL.amber : PAL[i % 7]); river.set(i, Math.cos(a) * R, y, Math.sin(a) * R, on ? 0.9 : 0, a, i + u, 0, cc); } river.flush();
      const fan = p(t, tFar + 0.5, 1.6, easeOut), sel = p(t, tPick - 0.1, 0.5), out = p(t, tNext - 0.3, 1.2);
      cand.forEach((c, i) => { const g1 = clamp(fan * 1.5 - i * 0.06), h = Math.max(0.01, c.v * 3 * easeOut(g1)); c.b.visible = c.l.visible = g1 > 0; put(c.b, c.x, top + 0.5 + h / 2, 0, [1, h, 1]); const lit = i === 0 ? sel : -sel; c.b.material.emissiveIntensity = 0.35 + (lit > 0 ? lit * 0.9 : lit * 0.3); put(c.l, c.x, top + 0.22, 0.9, 1, -0.5); c.l.material.opacity = g1 * (i === 0 ? 1 : 1 - sel * 0.6); });
      for (let i = 0; i < tailN; i++) { const s = i % 2 ? 1 : -1, h = (0.06 + 0.34 * hash(i * 2.1)) * clamp(fan * 2 - i / tailN); tail.set(i, s * (4.05 + (i >> 1) * 0.12), top + 0.5 + h / 2, 0, [1, h, 1]); } tail.flush();
      picked.visible = sel > 0.02; const pp = [lerp(-3.36, -1.0, out), top + 3.7 + Math.sin(sel * Math.PI) * 0.4 + out * 0.6, lerp(0.4, 3.2, out)]; put(picked, ...pp, sel * (1 + out * 0.35), 0.9, 0, 0); picked.userData.light(0.5 + 0.5 * Math.sin(t * 6));
      W.hands[1].set(pp[0] + 1.35 + (1 - sel) * 5, pp[1] + 0.02 + (1 - sel) * 1.5, pp[2] + 0.45, { k: vis(t, tSoft, tGoes + 0.1, 0.5, 0.3), rx: 0.15, ry: 1.0, curl: 0.3 + sel * 0.35, s: 1 });
      setGlow(shaft, 0, lvl * 0.5, 0, 7, 0.4 * (1 - fan));
      const cy = lerp(-1, top - 2, clamp(k * 1.05)); W.path(t, [[tFlow, [0, 1.5, 8.6], [0, -0.5, 0], 42], [tLay + 1, [4.6, 5.2, 8.6], [0, 4.4, 0], 42], [t24b + 0.4, [15, 7.5, 15], [2.6, 6.2, 0], 42], [tFar + 0.4, [8, 13.5, 11], [0, 11, 0], 42], [tScore + 0.6, [0, 15.6, 11], [0, 13.6, 0], 42], [tPick + 0.5, [-1.6, 16.6, 9], [-1.5, 14.6, 0], 40], [tGoes + 0.3, [-1, 16.8, 7.4], [-1.0, 15.6, 2], 38]]);
      lay.set(Math.round(24 * p(t, t24b - 0.9, 1.3)), vis(t, t24b - 0.9, tFar - 0.1, 0.3, 0.4));
      return;
    }
    if (!inB) { // ------------------------------------------------ the desk
      W.ambient(0.4); W.desk({ frame: 0.7, w: 9.4, d: 5.6 }); W.lamp({ y: 5.4, body: 0, angle: 0.75, cone: 0 });
      const s2 = p(t, tTok + 1.2, 1.1), gone = p(t, tEv - 0.3, 0.7), app = [tHow + 1.1, tHow + 2.5, tNot + 0.5, tOne + 0.4, tOne + 1.2, tOne + 1.95];
      blank.visible = t < tTok + 2.4 || loop; const bo = loop ? 1 : p(t, 0.3, 0.9, easeOut) * (1 - s2); put(blank, 0, 0.02 + (loop ? 0 : (1 - p(t, 0.3, 0.9, easeOut)) * 1.5), 0.3 - (loop ? 0 : s2 * 1.4)); blank.material.opacity = bo;
      // looped writing: the lights of the machine flicker while words pour out
      const rate = loop ? lerp(0, 1, clamp((t - tGoes) / (tThink - tGoes))) : 0, nLoop = loop ? 3 + Math.floor(Math.pow(clamp((t - tGoes - 0.4) / (tThink - tGoes - 1.4)), 2.4) * 77) : 0;
      tiles.forEach((m, i) => { const k = loop ? (i < 4 ? 1 : 0) : p(t, app[i], 0.42, easeOut), o = loop ? 0 : k * (1 - s2); m.userData.fade(o); put(m, xs[i], 0.1 + (1 - k) * 1.8, 0.3 - s2 * 1.4, 1, (1 - k) * 0.7); m.userData.light(1 - p(t, app[i] + 0.1, 0.7)); });
      const wh = p(t, tWhole + 0.2, 0.5, easeOut), pr = p(t, tPart - 0.7, 0.5, easeOut), sp = p(t, tPart + 0.45, 0.45, easeBack); whole.userData.fade(wh * (1 - gone)); put(whole, 0, 0.12 + (1 - wh) * 1.5, -0.75); const pw = parts.map(m => m.userData.w), tot = pw[0] + pw[1] + pw[2]; let px = -tot / 2; parts.forEach((m, i) => { m.userData.fade(pr * (1 - gone)); put(m, px + pw[i] / 2 + (i - 1) * 0.32 * sp, 0.12 + (1 - pr) * 1.5 + 0.18 * Math.sin(sp * Math.PI), 0.75, 1, 0, (i - 1) * -0.06 * sp); px += pw[i]; });
      if (t < tEv && t > tWhole) { let q = W.px(v3(0, 0, -0.1)); wT.set(q.x, q.y, vis(t, tWhole + 0.7, tEv - 0.3, 0.3, 0.3)); q = W.px(v3(0, 0, 1.4)); wP.set(q.x, q.y, vis(t, tPart + 0.7, tEv - 0.3, 0.3, 0.3)); }
      const sw = p(t, tEv + 0.15, 1.7, k => k), bx = lerp(-4.9, 4.9, sw), swOn = sw > 0 && sw < 1; blade.visible = swOn; blade.position.set(bx, 0.16, 0); setGlow(bladeG, bx, 0.2, 0, 4, swOn ? 0.5 : 0);
      pages.forEach(({ m, x, z }, i) => { const k = p(t, tEv - 0.55 + i * 0.05, 0.4, easeOut), o = k * (1 - clamp((bx - x + 0.6) / 0.9)); m.visible = o > 0.01 && !loop; put(m, x, 0.02 + (1 - k) * 1.2, z, 1, 0, (hash(i) - 0.5) * 0.2); m.material.opacity = o; });
      F.forEach(f => {
        if (loop) { const o = f.i < nLoop ? 1 : 0; f.m.userData.fade(o); f.d.visible = false; put(f.m, f.x, 0.08, f.z); f.m.userData.light(f.i === nLoop - 1 ? 1 : 0); return; }
        const c = clamp((bx - f.x) / 0.5), fl = p(t, tNum + 0.3 + (f.x + 4.2) * 0.13 + (f.z + 2) * 0.1, 0.55), hop = Math.sin(Math.PI * clamp(c)) * 0.25 + Math.sin(Math.PI * fl) * 0.5; const a = fl < 0.5; f.m.userData.fade(a ? c : 0); f.d.userData.fade(a ? 0 : c); const m = a ? f.m : f.d; put(m, f.x, 0.07 + hop, f.z, 1, a ? -fl * Math.PI : (1 - fl) * Math.PI); m.userData.light(Math.sin(Math.PI * fl) * 0.6 + (t > tNumB ? 0.25 * Math.max(0, Math.sin(t * 5 - f.x * 1.2)) : 0)); });
      if (loop) { blank.visible = false; const fk = 0.5 + 0.5 * Math.sin(Math.pow(clamp((t - tGoes) / 13), 2) * 520); W.figure({ t, machine: 0.85, z: -4.2, tint: 0, color: COL.cyan }); W.lamp({ y: 5.4, body: 0, angle: 0.8, cone: 0, power: 0.8 + 0.3 * fk }); runs.set(Math.round(lerp(1, 4096, Math.pow(clamp((t - tGoes - 0.4) / (tThink - tGoes - 1.4)), 4))), vis(t, tAgain, tThink - 0.7, 0.4, 0.3)); W.path(t, [[tGoes, [0, 5.4, 6.2], [0, 0, 0], 40], [tAgain + 1, [0, 5.0, 8.6], [0, 0.4, -1.2], 42], [tThink, [0, 5.6, 9.6], [0, 0.5, -1.4], 42]]); return; }
      W.path(t, [[0, [0, 3.6, 7.4], [0, 0, -0.3], 38], [tOne, [0, 4.9, 5.0], [0, 0, 0.1], 38], [tTok + 2, [0, 5.0, 3.4], [0, 0, 0.1], 38], [tEv - 0.3, [0, 5.0, 3.3], [0, 0, 0.1], 38], [tEv + 0.9, [0, 8.6, 1.6], [0, 0, 0.05], 38], [tNumB, [0, 7.0, 3.4], [0, 0, -0.1], 38], [tFlow, [0, 3.4, 4.4], [0, 0, -1.2], 40]]);
      return;
    }
    // ------------------------------------------------ scratch paper, then the dial
    const eff = t >= tEff - 0.5, eI = p(t, tEff - 0.5, 0.9); W.ambient(0.42); W.desk({ frame: 0.7, w: 9.4, d: 5.6 }); W.lamp({ y: 5.2, body: 1, angle: 0.8 }); W.shelves({ k: 1, z: -11, light: 0.5 });
    const pIn = p(t, tScr - 0.1, 0.9, easeOut), aIn = p(t, tThink - 0.2, 0.9, easeOut);
    scr.visible = pIn > 0 && !eff; put(scr, -2.3 - (1 - pIn) * 5, 0.02, 0.25, 1, 0, 0.03 + (1 - pIn) * 0.8); ansS.visible = aIn > 0 && !eff; put(ansS, 2.3 + (1 - aIn) * 5, 0.02, 0.05, 1, 0, -0.03 - (1 - aIn) * 0.6);
    const nS = Math.floor(lerp(0, 26, pl(t, tScr + 0.6, tBr - tScr - 0.8)) + lerp(0, 11, pl(t, tBr + 0.2, tTry + 0.8 - tBr)) + lerp(0, 27, pl(t, tTry + 0.9, tChk + 1.2 - tTry - 0.9))), nA = Math.floor(lerp(0, 34, pl(t, tSame + 0.2, tEff - tSame - 1.2)));
    [...sT, ...aT].forEach(([x, z, w, h, c], i) => { const s = i < sT.length, on = !eff && (s ? i < nS : i - sT.length < nA); inst.set(i, x, 0.06, z, on ? [w, 0.07, h] : 0, 0, s ? 0.03 : -0.03, 0, c); }); inst.flush();
    const st = p(t, tTry + 0.75, 0.4); strike.visible = st > 0 && !eff; put(strike, -3.6 + 1.3 * st, 0.12, 0.02, [st, 1, 1], 0, 0.06); tick.visible = t > tChk + 0.4 && !eff; put(tick, -1.0, 0.14, 1.7, p(t, tChk + 0.4, 0.5, easeBack) || 0.001, -Math.PI / 2);
    thr.forEach((c, i) => { const k = p(t, tBut + 0.3 + i * 0.22, 1.1), s = sT[8 + i * 8], a = aT[3 + i * 4]; c.set(v3(s[0], 0.1, s[1]), v3(a[0], 0.1, a[1]), 0.75, 0, k, 0.018, eff ? 0 : k * (0.7 + 0.3 * Math.sin(t * 4 + i))); });
    if (!eff) { const px = vis(t, tThink, tScr - 0.1, 0.6, 0.6) + vis(t, tSee - 0.4, tSame, 0.7, 0.6); show(phone, px); move(phone, lerp(1980, 1610, px), 540, 1, 3); ph.frame({ pop: i => (i ? p(t, tSum - 0.5, 0.5, easeOut) : 1), type: i => (i ? pl(t, tSum - 0.3, 1.2) : 1), t }); }
    // effort: same figure, same shelves, more paper
    const L = clamp(p(t, tLow - 0.15, 0.3) + p(t, tMed - 0.15, 0.4) + p(t, tHigh - 0.15, 0.4) + p(t, tMore, 0.5), 0, 4) - 1, re = p(t, tEx + 0.6, 1.0), Lx = t < tUs - 0.2 ? Math.max(L, 0) : t < tEx ? lerp(lerp(3, 0, p(t, tUs - 0.2, 1.3)), 3, p(t, tSE + 1.0, 1.6)) : lerp(lerp(3, 0, re), 3, p(t, tThou - 0.1, 0.9)), n = L < 0 && t < tEx ? 0 : Math.round(3 + (NP - 3) * Math.pow(Math.max(0, Lx) / 3, 2.2));
    for (let i = 0; i < NP; i++) { const col = i % 3, lev = Math.floor(i / 3), on = eff && i < n, dx = [-3.2, 3.2, -1.35][col], dz = [0.1, 0.1, 0.8][col]; pile.set(i, dx * 1.0 + (hash(i) - 0.5) * 0.16, 0.03 + lev * 0.034, dz - 0.3 + (hash(i + 3) - 0.5) * 0.16, on ? 1 : 0, 0, (hash(i + 8) - 0.5) * 0.35, 0, pc[i % 3 === 0 ? (lev % 3) : (lev + col) % 3]); } pile.flush();
    W.figure({ t, k: 1, z: -3.9, tint: eff ? 0.25 + 0.2 * Math.max(0, Lx) / 3 : 0.18 * vis(t, tScr, tEff), color: COL.violet, nod: eff ? 0.05 : 0.2 });
    if (eff) { show(dial, eI * (1 - p(t, tHard, 0.8) * 0)); move(dial, 960, 950 + (1 - eI) * 120); set(knob, { x: -420 + 213 * Math.max(0, Lx), opacity: L < 0 && t < tEx ? 0 : 1 }); lv.forEach((n2, i) => set(n2, { fill: Math.abs(i - Lx) < 0.5 && L >= 0 ? '#120a24' : '#b9c9d6' })); cL.set(t < tThou - 0.1 ? 15 : Math.round(lerp(15, 6400, p(t, tThou - 0.1, 1.3))), vis(t, tFif - 0.2, tHard - 0.1, 0.3, 0.4), 1, 960, 150);
      const hk = vis(t, tHard - 0.1, tNoD - 0.6, 0.4, 0.4), un = p(t, tHard + 0.6, 1.9); if (hk > 0) { let d = ''; for (let i = 0; i <= 90; i++) { const u = i / 90, a = u * 21, R = 82 * (0.55 + 0.45 * Math.sin(u * 9 + 1)), x = lerp(Math.cos(a) * R * 1.9, (u - 0.5) * 620, un), y = lerp(Math.sin(a * 1.3) * R, 0, un); d += `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)} `; } set(knot, { d, stroke: mix('#dcd3ff', '#57d68a', un) }); show(HP, hk); move(HP, 960, 175); kT.set(400, 0, p(t, tHard + 2.2, 0.3)); } show(EZ, p(t, tNoD - 0.4, 0.5)); move(EZ, 960, 210); }
    W.path(t, [[tThink - 0.6, [0, 4.4, 8.0], [0, 0.6, -1.2], 40], [tScr, [0, 5.4, 5.4], [0, 0, 0], 40], [tBr, [-1.3, 5.2, 4.2], [-1.6, 0, 0.3], 38], [tChk + 1, [-1.2, 5.3, 4.3], [-1.5, 0, 0.35], 38], [tSee + 0.4, [0.6, 5.6, 5.6], [0.6, 0, 0], 40], [tSame + 0.6, [0, 5.8, 5.0], [0, 0, 0.1], 38], [tEff - 0.4, [0, 5.4, 5.6], [0, 0, 0], 38], [tEff + 0.8, [0, 3.6, 8.4], [0, 0.7, -1.4], 40], [tUs, [0, 3.6, 8.4], [0, 0.9, -1.6], 40], [tSE + 1.5, [0, 2.6, 7.2], [0, 1.3, -2.4], 38], [tEx + 0.5, [0.4, 3.4, 8.4], [0.5, 1.0, -1.6], 40], [tEasy, [-0.4, 3.0, 9.0], [0.2, 1.2, -1.6], 40], [tEasy + 6, [-1.2, 3.2, 9.4], [0, 1.2, -1.6], 40]]);
  };
}
