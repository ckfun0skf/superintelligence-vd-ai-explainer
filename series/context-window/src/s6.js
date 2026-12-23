// 6. The trick behind the memory: the helper deals everything back onto the desk, every single turn.
import { p, pl, vis, clamp, lerp, easeOut, easeBack, show, set, move, g, C, hash, rect } from './engine.js';
import { THREE, COL, sheet, paperTex, put, glow, setGlow, v3, swarm, RoundedBoxGeometry } from './world.js';
import { tag, counter, chat, clip } from './kit5.js';
import { CHAT1 } from './s1.js';

const LINES = ["It's for my friend Mia. She's allergic to peanuts.", 'Got it. No peanuts for Mia.', 'Twelve guests?', 'Use one long table.', 'Which music?', 'Soft jazz first.', 'And flowers?', 'White lilies.', 'What time?', 'Seven.'];
export function createS6({ W, svg, cue, group }) {
  const T = (q, a) => cue.at(q, a), E = (q, a) => cue.end(q, a);
  const tIf = T('If the expert'), tHow = T('how did the AI'), tTen = T('ten messages later'), tTr = T("Here's the trick"), tEv = T('Every time you'), tSend = T('press send,'), tPuts = T('puts the whole'), tHelp = T('The helper is'), tComp = T('and the computers'), tRead = T('And the expert reads'), tFirst = T('from the very'), t2 = T('You send your second'), t2r = T('and the model reads'), t3 = T('You send your third'), t3r = T('and it reads the first'), t50 = T('By your fiftieth'), tLine = T('that first line'), tFifty = T('fifty times'), tAdd = T('And it adds up'), tSay = T('Say each message'), t200 = T('two hundred tokens'), tAf = T('After fifty rounds'), t10k = T('ten thousand'), tBut = T('But everything that'), t250 = T('almost two hundred'), tYou = T('To you, it'), tMod = T('To the model'), tNotR = T("It isn't remembering"), tRe = T("It's rereading");
  const D = new THREE.Group(), S = new THREE.Group(); group.add(D, S);
  const pg = LINES.map((s, i) => ({ m: sheet(D, paperTex('text', { w: 760, h: 200, text: s, size: i ? 58 : 42, weight: 700, bg: i % 2 ? '#c5d3cd' : '#c3d1e4', seed: i }), 3.1, 0.82), x: (i % 2 ? 1.05 : -1.05) * 1.6, z: -2.1 + Math.floor(i / 2) * 0.92 }));
  const q = sheet(D, paperTex('text', { w: 900, h: 210, text: 'So what should we have for dessert?', size: 40, weight: 800 }), 3.8, 0.88), note = W.mkNote(D, 0.72);
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 0.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 64; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#000'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, '#000'); x.fillStyle = gr; x.fillRect(0, 0, 8, 64); return new THREE.CanvasTexture(c); })(), color: 0xbfe6ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); D.add(scan);
  // the staircase: turn n has 2n−1 sheets; the amber line lies at the bottom of every stack
  const N = 50, SH = 0.115, tot = N * N, sh = swarm(S, new THREE.BoxGeometry(1.5, 0.095, 1.9), new THREE.MeshStandardMaterial({ roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0.05 }), tot, { cast: true, receive: true }), am = swarm(S, new THREE.BoxGeometry(1.54, 0.085, 1.94), new THREE.MeshBasicMaterial({ color: 0xffa812, toneMapped: false }), N), cA = [new THREE.Color(0xb9cbe2), new THREE.Color(0xbfd3c8)], cN = new THREE.Color(0xf6f3ea);
  const cW = new THREE.Color(); const off = []; { let k = 0; for (let n = 1; n <= N; n++) { off.push(k); k += 2 * n - 1; } } const amG = Array.from({ length: N }, () => glow(S, COL.amber, 1.6, 0));
  const X = n => (n - 1) * 1.72;
  const cChat = counter(svg, 0, 0, { size: 84, label: 'tokens: the finished chat', color: '#bfe0ff' }), cAll = counter(svg, 0, 0, { size: 112, label: 'tokens put on the desk along the way', color: '#fff' }), c50 = counter(svg, 960, 190, { size: 120, label: 'times on the desk', color: '#ffb52e' }), lab = ['1st message', '2nd', '3rd'].map(s => tag(svg, s, 34, '#cfe3ea'));
  const phoneG = g(svg), ph = chat(phoneG, 520, 880, CHAT1, { phone: true, size: 29, title: 'AI chat' }), split = rect(svg, 957, 0, 6, 1080, { r: 0, fill: '#24384a', stroke: 'none' });
  LINES.forEach((_, i) => cue.mark('paper', tPuts - 0.1 + i * 0.2)); cue.mark('click', tSend + 0.3); [t2, t3].forEach(x => cue.mark('stack', x + 0.4)); cue.mark('stairs', t50); cue.mark('chime', tFifty); cue.mark('count', tBut + 1);
  return t => {
    const wp = ((t - tAdd) * 24) % 74, wave = n => (t > tAdd ? 0.95 * Math.exp(-Math.pow((n - wp + 8) * 0.28, 2)) : 0);
    const inS = t >= t2 - 0.7 && t < tYou - 0.3, inP = t >= tYou - 0.3; D.visible = !inS; S.visible = inS; [cChat, cAll, c50].forEach(c => show(c.g, 0)); lab.forEach(l => l.set(0, 0, 0)); show(phoneG, 0); show(split, 0);
    if (inS) {
      W.floor(true); W.ambient(0.55, 0.9, 60, 240); W.sun(2.1, -30, 34, 40);
      const g50 = p(t, t50 + 0.1, 2.9, k => k * k * (3 - 2 * k)), nn = t < t50 ? 1 + p(t, t2 + 0.2, 1.4) + p(t, t3 + 0.2, 1.4) : lerp(3, N, g50);
      for (let n = 1; n <= N; n++) { const k = clamp(nn - n + 1), cnt = 2 * n - 1, o = off[n - 1]; const slow = n <= 3 && t < t50 + 1; am.set(n - 1, X(n), -2.52, 0, k > 0 ? [1, 1, 1] : 0); setGlow(amG[n - 1], X(n), -2.45, 1.1, 1.6, k > 0 ? 0.35 + 0.65 * vis(t, tLine - 0.4 + n * 0.02, tAdd + 1, 0.3, 1) : 0);
        for (let i = 1; i < cnt; i++) { const e = clamp(k * (cnt + 3) - i), y = -2.52 + i * SH + (1 - e) * (slow ? 3 : 0.7), fresh = i >= cnt - 2; sh.set(o + i, X(n) + (hash(o + i) - 0.5) * 0.09, y, (hash(o + i + 7) - 0.5) * 0.09, e > 0 ? 1 : 0, 0, (hash(o + i + 3) - 0.5) * 0.07, 0, fresh ? cN : cW.copy(cA[i % 2]).lerp(cN, wave(n))); }
        sh.set(o, 0, -90, 0, 0); } sh.flush(); am.flush();
      // the finished chat, one thin column beside the mountain
      c50.set(Math.round(nn), vis(t, t50 + 0.4, tAdd - 0.2, 0.4, 0.4)); const kk = p(t, tBut + 0.6, t250 + 2.2 - tBut - 0.6);
      cChat.set(Math.round(10000 * p(t, tAf, t10k + 0.5 - tAf)), vis(t, tAf, tYou - 0.5, 0.4, 0.3), 1, 500, 190); cAll.set(Math.round(247500 * kk), vis(t, tBut + 0.4, tYou - 0.5, 0.4, 0.3), 1, 640, 400);
      lab.forEach((l, i) => { const q0 = W.px(v3(X(i + 1), -2.62, 1.5)); l.set(q0.x, q0.y + 34, vis(t, [t2 - 0.5, t2 + 0.6, t3 + 0.6][i], t50 + 0.4, 0.3, 0.3)); });
      W.path(t, [[t2 - 0.7, [1.6, 0.0, 8.4], [1.3, -1.9, 0], 38], [t3 + 1, [2.6, 0.0, 8.8], [2.1, -1.8, 0], 38], [t50 + 0.2, [3, 0.4, 10], [3, -1.6, 0], 38], [t50 + 1.9, [24, 1.4, 17], [31, 0.6, 0], 44], [tLine + 0.5, [74, -0.6, 13], [84, 2.6, 0], 48], [tFifty + 1, [97, 0.6, 19], [66, 3.4, 0], 50], [tAdd + 0.8, [108, 6, 27], [58, 2.2, 0], 46], [tAf, [84, 9, 50], [44, 5.4, 0], 46], [tBut + 1, [80, 12, 58], [40, 6.4, 0], 46], [tYou, [90, 16, 66], [42, 6.6, 0], 46]]);
      return;
    }
    W.ambient(0.4); W.desk({ frame: 0.75, w: 9.4, d: 5.6 }); W.lamp({ y: 5.0, angle: 0.85 }); W.shelves({ k: 1, z: -10.5, light: 0.45 });
    if (!inP) {
      const deal = tPuts - 0.15, sw = p(t, 0, 0.01); q.visible = true; const ql = p(t, 0.3, 0.8, easeOut), qm = p(t, deal - 0.2, 1.2); put(q, 0, 0.03 + (1 - ql) * 2, lerp(0.2, 2.35, qm)); q.material.emissiveIntensity = 0.16 + 0.4 * vis(t, tSend, tPuts, 0.2, 0.6);
      let hand = [0, 0, 0], act = 0; pg.forEach((o, i) => { const a = deal + i * 0.2, k = p(t, a, 0.42, easeOut); o.m.visible = k > 0; put(o.m, lerp((i % 2 ? 7 : -7), o.x, k), 0.02 + i * 0.002 + Math.sin(k * Math.PI) * 0.5, lerp(o.z + 1.5, o.z, k), 1, 0, (1 - k) * (i % 2 ? 1 : -1) + (hash(i) - 0.5) * 0.04); });
      const nk = p(t, deal + 0.35, 0.4); note.set(-0.35, 0.06, -2.1, { k: nk, lit: 0.45 + 0.55 * vis(t, tFirst - 0.6, t2, 0.4, 1), ry: -0.08 });
      const hv = vis(t, tSend + 0.2, tComp + 2.0, 0.5, 0.7), cyc = pl(t, deal, 2.4) * 5; [0, 1].forEach(s => { const c = ((cyc + s * 0.5) % 1), out = Math.abs(c * 2 - 1), dealing = t > deal - 0.1 && t < deal + 2.4; const sd = s ? 1 : -1, zz = dealing ? -2.1 + Math.floor(cyc) * 0.92 : lerp(1.2, 0.6, 0.5 + 0.5 * Math.sin(t * 1.3 + s)); W.hands[s].set(sd * (dealing ? lerp(2.9, 6.2, out) : 4.2), 0.4 + (dealing ? 0.2 : 0.35 + 0.08 * Math.sin(t * 2 + s)), zz + 0.35, { k: hv, ry: sd * 0.95, rx: 0.12, curl: 0.35, s: 0.95 }); });
      { const k = vis(t, tHow - 0.5, tTr - 0.2, 0.7, 0.5); if (k > 0) { show(phoneG, k); move(phoneG, 1960 - 420 * k, 560, 0.94, 3); ph.frame({ scroll: ph.to(11), t, hl: p(t, tHow + 0.4, 0.6) }); } }
      const rd = t > tRead - 0.2 ? pl(t, tRead + 0.2, t2 - tRead - 1.0) : 0, zS = lerp(-2.5, 2.7, rd); scan.visible = rd > 0 && rd < 1; scan.position.set(0, 0.12, zS); scan.material.opacity = 0.75; pg.forEach(o => { o.m.material.emissiveIntensity = 0.14 + 0.5 * Math.exp(-Math.pow((zS - o.z) * 2, 2)) * (rd > 0 && rd < 1 ? 1 : 0); });
      W.figure({ t, tint: 0.7 * p(t, tRead + 0.8, 1) * 1, color: COL.amber, nod: 0.25 * p(t, 0.8, 0.8) * (1 - p(t, tHow, 0.7)) - 0.1 * vis(t, tHow, tTr, 0.6, 0.6) + 0.28 * p(t, tRead, 0.6), turn: 0.3 * Math.sin(t * 1.2) * vis(t, tHow, tTr, 0.5, 0.5) });
      W.path(t, [[0, [0, 3.4, 8.2], [0, 0.8, -1.6], 38], [tHow, [0.5, 2.7, 6.0], [0, 1.2, -2.6], 38], [tTr, [0, 3.2, 7.4], [0, 0.8, -1.6], 38], [tPuts - 0.4, [0, 6.6, 6.2], [0, 0, -0.2], 40], [tHelp, [0, 6.4, 6.4], [0, 0, -0.2], 40], [tComp + 1, [0.4, 4.2, 8.2], [0, 0.5, -1.2], 40], [tRead + 0.6, [0, 5.4, 6.2], [0, 0.1, -0.6], 40], [t2 - 0.6, [-0.8, 5.6, 4.6], [-0.5, 0, -0.9], 38]]);
      return;
    }
    // split view: a smooth chat outside, a figure that starts from nothing inside
    const sp = p(t, tMod - 0.9, 1.0), cyc = t > tMod ? ((t - tMod) % 1.9) / 1.9 : 0.5, wake = t < tMod - 0.2 ? 1 : clamp(Math.min(cyc * 5, (1 - cyc) * 4)); show(phoneG, p(t, tYou - 0.2, 0.7)); move(phoneG, lerp(960, 480, sp), 545); show(split, sp * 0.9);
    ph.frame({ scroll: lerp(0, ph.to(11), pl(t, tYou, tMod - tYou + 1.5)), t }); q.visible = false; note.set(0, 0, 0, { k: 0 }); scan.visible = false;
    const nP = Math.floor(clamp(cyc * 2.2) * 10 + 0.01); pg.forEach((o, i) => { o.m.visible = t > tMod && i < nP && cyc < 0.86; put(o.m, o.x * 0.8, 0.02, o.z, 0.8); o.m.material.emissiveIntensity = 0.3; }); W.figure({ t, k: 0.15 + 0.85 * wake, tint: 0.6 * wake * (cyc > 0.35 ? 1 : 0), color: COL.amber, nod: 0.3 * (1 - wake) + 0.12 }); W.lamp({ y: 5.0, angle: 0.85, k: 0.35 + 0.65 * wake });
    const c = [3.4 - 7.2 * 0, 3.2, 8.6]; W.shot([lerp(0, -3.0, sp), 3.6, 9.2], [lerp(0, -3.0, sp), 0.9, -1.6], 40, 0, t);
  };
}
