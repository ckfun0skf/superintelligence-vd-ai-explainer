// 2. The expert at the desk: one lamp, a figure of light, endless books, and the rule of the desk.
import { p, pl, vis, clamp, lerp, easeOut, easeBack, easeIO, show, set, move, g, C, hash, el } from './engine.js';
import { THREE, COL, sheet, paperTex, put, glow, setGlow, v3, tile3, label3 } from './world.js';
import { tag } from './kit5.js';

export function createS2({ W, svg, cue, group }) {
  const T = q => cue.at(q), E = q => cue.end(q);
  const tMore = T('They\'ve read more'), tCook = T('They can cook'), tTr = T('translate,'), tPo = T('write poems'), tMoon = T('and explain the moon'), tProb = T('But this expert'), tForget = T('they forget the whole'), tStill = T('Everything they once'), tYou = T('But you?'), tQ = T('Your question?'), tGone = T('Gone.'),
    tHow = T('So how can they'), tRule = T('whatever is on the desk,'), tRead = T('they can read'), tOff = T('Whatever isn\'t on'), tNo = T('doesn\'t exist'), tClose = T('That\'s surprisingly'), tModel = T('The expert is the'), tName = T('And the desk has'), tCall = T('It\'s called the context'), tMeans = T('It means all'), tSee = T('can see right now'), tNoP = T('There\'s no little'), tPic = T('It\'s just a picture'), tKeep = T('But keep that desk'), tEnd = cue.duration;
  // four small things it can do: they rise out of the shelves as glowing cards
  const ghosts = ['You', 'Your question'].map((s, i) => sheet(group, paperTex('text', { w: 800, h: 420, text: s, size: 96, weight: 800, align: 'center', center: true, bg: '#c9d8ea', seed: i }), 2.5, 1.3, { ei: 0.5 })), GN = 160, bits = Array.from({ length: GN }, (_, i) => i), motes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.012, 0.06), new THREE.MeshBasicMaterial({ color: 0xbfd8f2, toneMapped: false }), GN), mm = new THREE.Matrix4(); motes.frustumCulled = false; group.add(motes);
  const skills = [['cook', 0xfb923c], ['translate', COL.cyan], ['poems', COL.violet], ['moon', 0xe8e4da]].map(([k, c], i) => {
    const gg = new THREE.Group(); group.add(gg);
    const M = (geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.4, transparent: true, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); gg.add(m); return m; };
    if (k === 'cook') { M(new THREE.CylinderGeometry(0.5, 0.42, 0.42, 32, 1, true), 0x9aa7b5); M(new THREE.CircleGeometry(0.47, 32), 0xfb923c, 0, 0.12, 0, -Math.PI / 2); M(new THREE.TorusGeometry(0.13, 0.035, 8, 20), 0x9aa7b5, 0.6, 0.05, 0); M(new THREE.TorusGeometry(0.13, 0.035, 8, 20), 0x9aa7b5, -0.6, 0.05, 0); }
    if (k === 'translate') { const a = label3(gg, 'hello', 0.42, { color: '#d9f3ff' }), b = label3(gg, '你好', 0.5, { color: '#7dd3fc' }); a.position.set(-0.35, 0.26, 0); b.position.set(0.35, -0.26, 0.05); }
    if (k === 'poems') { const pg = sheet(gg, paperTex('scratch', { seed: 4, n: 6 }), 0.85, 1.1, { bend: 0.1, ei: 0.35 }); pg.rotation.x = Math.PI / 2; const q = M(new THREE.ConeGeometry(0.05, 0.9, 12), COL.violet, 0.4, 0.05, 0.15, 0, 0, 2.6); q.material.emissiveIntensity = 0.7; }
    if (k === 'moon') { const m = M(new THREE.SphereGeometry(0.5, 32, 24), 0xd9d6cc); m.material.map = paperTex('text', { w: 256, h: 128, text: ' ', bg: '#dcd8cd', after: (x, w, h) => { for (let j = 0; j < 26; j++) { x.fillStyle = `rgba(110,110,120,${0.12 + 0.2 * hash(j)})`; x.beginPath(); x.arc(hash(j * 3) * w, hash(j * 5 + 1) * h, 4 + 15 * hash(j * 7), 0, 7); x.fill(); } } }); }
    const gl = glow(gg, c, 2.6, 0.35); return { gg, gl, k, i };
  });
  const tS = [tCook, tTr, tPo, tMoon];
  const ans = sheet(group, paperTex('lines', { seed: 3, n: 9 }), 1.25, 1.65), q1 = sheet(group, paperTex('text', { text: 'My question …', size: 58, more: 6, seed: 9 }), 1.25, 1.65);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 96), new THREE.MeshBasicMaterial({ color: 0xa9d4ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); ring.rotation.x = -Math.PI / 2; group.add(ring);
  const sheets = [['text', 'Guests: 12', COL.green], ['text', 'Playlist', COL.violet], ['text', 'Budget', COL.cyan]].map(([k, t, c], i) => ({ m: sheet(group, paperTex(k, { text: t, size: 62, more: 6, seed: 12 + i }), 1.25, 1.65), c }));
  const lbl = tag(svg, 'the AI model', 44, '#dbe8ff'), carve = glow(group, COL.teal, 0.9, 0);
  // the rule, shown twice: on, off, on, off
  const on = [[tRule - 0.35, tOff - 0.1, 0], [tOff + 1.9, tOff + 2.6, 1]];
  return t => {
    const warm = p(t, 0.4, 2.6, easeOut), fl = t < 1.6 ? 0.72 + 0.28 * Math.sin(t * 31) * Math.sin(t * 17) : 1;
    const back = p(t, tMore - 0.2, 4.2), intoDesk = p(t, tName - 0.4, 2.4), wide = p(t, tKeep - 0.3, 4.5);
    W.ambient(0.2 + 0.28 * warm); W.lamp({ k: warm * fl, y: 4.9, swing: Math.sin(t * 0.7) * 0.05 * (1 - p(t, 8, 6)) });
    const books = p(t, tMore - 0.6, 3.4, easeOut); W.shelves({ k: books, light: 0.55 + 1.5 * vis(t, tStill, tYou, 0.7, 0.6) * (0.8 + 0.2 * Math.sin(t * 3)), z: -10 });
    const frame = p(t, tCall - 0.3, 1.5) * (1 + 0.12 * Math.sin(t * 2)); const label = p(t, tCall, 1.7, k => k);
    W.desk({ frame, label, labelS: 1.05 });
    if (label > 0.01 && label < 0.995) setGlow(carve, lerp(-3.6, 3.6, label), 0.2, 2.28, 1.5, 0.9); else setGlow(carve, 0, 0, 0, 1, 0);
    // tint: what is on the desk colours the figure
    let tint = 0, col = COL.fig;
    sheets.forEach(({ m, c }, i) => {
      const [a, b] = i === 0 ? [tRule - 0.3, tOff - 0.2] : i === 1 ? [tRead + 0.55, tOff - 0.2] : [tOff + 1.5, tNo + 0.25];
      const land = p(t, a, 0.55, easeOut), off = p(t, b, 0.8), k = land * (1 - off);
      m.visible = land > 0 && off < 1; if (!m.visible) return;
      const x = [-1.5, 1.5, 0][i], s = i === 1 ? 1 : -1;
      put(m, x + s * off * 9, 0.03 + (1 - land) * 3 + Math.sin(off * Math.PI) * 0.7, 0.1 + (1 - land) * 1.2, 1, (1 - land) * 0.8, 0.06 * s + off * s * 0.6, s * off * 0.5); m.material.opacity = clamp(land * 2) * (1 - p(t, b + 0.35, 0.45));
      if (k > 0.05) { const q = k * (0.55 + 0.45 * Math.min(1, land)); if (q > tint) { tint = q; col = c; } }
    });
    const mach = vis(t, tNoP + 0.4, tKeep + 0.3, 0.9, 1.1), hand = vis(t, tProb + 1.2, tForget + 1.2, 0.8, 0.6);
    W.figure({ t, k: warm, tint: Math.max(tint * 0.9, 0.35 * vis(t, tModel, tName, 0.4, 0.6)), color: tint > 0.1 ? col : COL.cyan, nod: 0.22 * vis(t, tProb + 0.3, tForget + 0.4, 0.6, 0.4) - 0.12 * p(t, tForget + 1.4, 0.5) * (1 - p(t, tHow, 1)) + 0.2 * tint, turn: 0.28 * Math.sin((t - tHow) * 1.6) * vis(t, tHow, tRule - 0.3, 0.4, 0.4), machine: mach });
    // question lands, answer is handed over, then the wave wipes the conversation away
    const ql = p(t, tProb - 0.1, 0.7, easeOut), qa = p(t, tProb + 1.3, 1.6), sw = p(t, tForget + 0.5, 1.5);
    q1.visible = ql > 0 && sw < 1; put(q1, -0.9 - sw * 7, 0.03 + (1 - ql) * 2.6 + sw * 0.6, 0.2, 1, sw * 0.4, 0.05 - sw, sw); q1.material.opacity = clamp(ql * 2) * (1 - sw);
    ans.visible = qa > 0 && sw < 1; put(ans, 0.9 + sw * 7, 0.03 + Math.sin(qa * Math.PI) * 0.7 + sw * 0.6, lerp(-3, 0.5, qa), 1, sw * 0.4, -0.05 + sw, -sw); ans.material.opacity = clamp(qa * 3) * (1 - sw);
    // you, your question: two pages that turn to dust
    motes.visible = false; ghosts.forEach((m, i) => { const a = [tYou, tQ][i], k = p(t, a - 0.25, 0.5, easeOut), d = p(t, tGone - 0.15 + i * 0.12, 1.1); m.visible = k > 0 && d < 1; put(m, i ? 1.75 : -1.75, 0.35 + (1 - k) * 0.8 + 0.08 * Math.sin(t * 2 + i), 0.4, 1, 0.35, i ? -0.08 : 0.08); m.material.opacity = k * Math.pow(1 - d, 1.5) * 0.95; });
    { const d = pl(t, tGone, 2.0); if (d > 0 && d < 1) { motes.visible = true; bits.forEach(i => { const s = i % 2 ? 1 : -1, x = s * 1.75 + (hash(i) - 0.5) * 2.4, z = 0.4 + (hash(i + 7) - 0.5) * 1.2, e = clamp(d * 1.3 - hash(i * 3) * 0.3); mm.makeRotationY(i + e * 6).setPosition(x + e * (hash(i * 5) - 0.5) * 2, 0.4 + e * (1 + 2 * hash(i * 9)), z - e * 1.5); const q0 = Math.max(0.001, (e > 0 ? 1 : 0) * (1 - e)); mm.scale(new THREE.Vector3(q0, q0, q0)); motes.setMatrixAt(i, mm); }); motes.instanceMatrix.needsUpdate = true; } }
    const rk = p(t, tForget + 0.2, 1.9, easeOut); ring.visible = rk > 0 && rk < 1; ring.position.set(0, 0.35, -3.2); ring.scale.setScalar(0.5 + rk * 9); ring.material.opacity = (1 - rk) * 0.9;
    skills.forEach(({ gg, gl, i }) => {
      const a = tS[i] - 0.15, k = p(t, a, 1.1, easeOut) * (1 - p(t, tProb - 0.4, 0.8)); gg.visible = k > 0.01; if (!gg.visible) return;
      const x = [-3.5, -1.95, 1.95, 3.5][i], y = [1.7, 3.15, 3.15, 1.7][i];
      put(gg, x, lerp(y - 0.9, y, k) + Math.sin(t * 1.3 + i) * 0.08, lerp(-8, -2.2, k), 1.25 * k, i === 0 ? 0.35 : 0, Math.sin(t * 0.8 + i) * 0.25 + (i === 3 ? t * 0.3 : 0)); gl.material.opacity = 0.35 * k;
    });
    W.path(t, [[0, [0, 1.6, 5.2], [0, 1.6, -3], 34], [tMore - 0.3, [0, 1.9, 7.2], [0, 1.6, -3], 36], [tCook, [0, 0.7, 10.4], [0, 4.6, -6], 44], [tTr + 1.2, [0, 2.2, 8.2], [0, 1.9, -3], 38], [tProb + 1, [0.8, 4.2, 6.4], [0, 0.6, -1.6], 40], [tForget + 0.6, [0.4, 4.0, 6.8], [0, 0.6, -1.6], 40], [tStill, [-0.6, 2.4, 8.2], [0, 2.6, -5], 40], [tHow, [0, 3.6, 7.6], [0, 0.7, -1.6], 38], [tRule - 0.2, [-0.5, 4.8, 6.2], [0, 0.4, -1.3], 40], [tNo, [0.5, 4.8, 6.0], [0, 0.4, -1.3], 40], [tModel - 0.4, [0, 2.2, 6.2], [0, 1.5, -3], 34], [tModel + 1.6, [0, 2.2, 6.0], [0, 1.4, -3], 34], [tCall - 0.1, [0, 3.6, 6.9], [0, -0.1, 0.4], 40], [tSee, [0, 4.2, 7.6], [0, 0.0, -0.4], 40], [tNoP + 0.6, [1.5, 2.0, 4.4], [0, 1.6, -3.4], 36], [tPic + 0.6, [-1.3, 2.0, 4.6], [0, 1.6, -3.4], 36], [tEnd + 1, [0, 3.4, 11.5], [0, 1.0, -2], 38]]);
    const q = W.px(v3(0, 3.9, -3.7)); lbl.set(q.x, Math.max(120, q.y), vis(t, tModel + 0.3, tName - 0.1, 0.4, 0.4));
  };
}
