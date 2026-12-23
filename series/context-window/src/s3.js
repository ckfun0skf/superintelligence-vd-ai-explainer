// 3. What's on the desk? Seen from straight above: pages arrive one after another, then the desk becomes a tiny island of light.
import { p, pl, vis, clamp, lerp, easeOut, easeIO, show, set, C, hash } from './engine.js';
import { THREE, COL, sheet, paperTex, put, v3, canvasTex, swarm } from './world.js';
import { tag } from './kit5.js';

export const CHATWORDS = ["It's for my friend Mia.", 'No peanuts. Got it!', 'Twelve guests?', 'One long table.', 'Which music?', 'Soft jazz first.', 'And flowers?', 'White lilies.'];
export function createS3({ W, svg, cue, group }) {
  const T = q => cue.at(q), E = q => cue.end(q);
  const tMine = T("You'd expect your"), tAlone = T("But it isn't alone"), tTop = T('At the top is'), tCo = T('It comes from'), tSays = T('It says things'), tHelp = T('be helpful,'), tPol = T('be polite,'), tDate = T("here is today's date"), tConv = T('Next comes your'), tYou = T('Everything you said,'), tIt = T('and everything it'), tFiles = T('Then any files'), tWeb = T('or pages it found'), tQ = T('And at the bottom,'), tQn = T('newest question.'), tThat = T("That's it."), tFor = T('For you,'), tMia = T('for Mia,'), tParty = T('and for this party,'), tWorld = T("that desk is the model's");
  const mk = (tex, w, h, o) => sheet(group, tex, w, h, o);
  const q = mk(paperTex('text', { w: 900, h: 300, text: 'So what should we have for dessert?', size: 66, weight: 800, seed: 5 }), 2.7, 0.9);
  const rules = mk(paperTex('text', { w: 1024, h: 330, bg: '#cfd9e8', title: 'INSTRUCTIONS FROM THE APP', titleInk: '#3c5a86', text: 'Be helpful. Be polite.', size: 72, weight: 800 }), 4.6, 1.3);
  const cal = [['8', 1], ['9', 2], ['13', 3], ['14', 4]].map(([d]) => mk(paperTex('calendar', { w: 300, h: 360, day: d }), 0.95, 1.14));
  const strip = mk(paperTex('chat', { w: 640, h: 900, rows: 8, words: CHATWORDS, bg: '#e9ecef' }), 2.1, 2.95), stripU = strip.geometry.attributes.uv;
  const docs = [0, 1].map(i => mk(paperTex('doc', { seed: 3 + i }), 1.25, 1.7)), pile = swarm(group, new THREE.BoxGeometry(1.25, 0.014, 1.7), new THREE.MeshStandardMaterial({ color: 0xcfcabd, roughness: 0.9 }), 10, { cast: true, receive: true });
  const webs = [0, 1, 2].map(i => mk(paperTex('web', { seed: 21 + i }), 1.15, 1.5));
  const note = W.mkNote(group, 0.8);
  const stars = [];
  cue.mark('paper', tMine + 0.5); [tTop + 0.5, tDate + 0.9, tConv + 0.4, tFiles + 0.7, tWeb + 0.4, tWeb + 0.75, tWeb + 1.1, tQ + 0.6].forEach(x => cue.mark('paper', x)); cue.mark('chime', tMia); cue.mark('whoosh', tThat);
  const lbl = ['hidden page', 'your chat', 'files', 'web pages', 'new question'].map(s => tag(svg, s, 34, '#cfe3ea'));
  return t => {
    const up = p(t, tThat - 0.2, tWorld + 3.4 - tThat, k => k * k * (3 - 2 * k)), h = lerp(9.2, 62, Math.pow(up, 2.1));
    W.ambient(0.35 * (1 - up * 0.85), 0.3, 60, 400); W.desk({ frame: 0.9 + 0.15 * Math.sin(t * 2), w: 9.4, d: 5.6, th: 0.035 + 0.05 * up }); W.lamp({ y: 6.5, angle: 0.72, body: 0, cone: 0, power: 1.0, lift: 1 });
    // open looking across the desk, then rise to straight above
    const rise = p(t, 0.2, 3.0); const cz = lerp(6.4, 0.001, rise), cyy = lerp(3.4, h, rise);
    W.shot([0, cyy, cz], [0, lerp(0.4, 0, rise), lerp(-1.2, 0, rise)], 38, 0, t); if (rise > 0.999) W.shot([0, h, 0], [0, 0, 0], 38, up * 0.05, t * (1 - up));
    const drop = (m, a, x, z, r = 0, o = {}) => { const k = p(t, a, o.d ?? 0.7, easeOut); m.visible = k > 0; put(m, lerp(o.fx ?? x, x, k), 0.02 + (o.y || 0) + (1 - k) * 2.2, lerp(o.fz ?? z, z, k), 1, 0, r + (1 - k) * (o.spin ?? 0.5), 0); m.material.opacity = clamp(k * 3); return k; };
    const shift = p(t, tTop - 0.2, 1.2);
    drop(q, tMine + 0.1, 0, 0, -0.02, { fz: 4 }); const lift = Math.sin(Math.PI * p(t, tQ - 0.1, 1.1)); q.position.z = lerp(lerp(0, 1.5, shift), 2.12, p(t, tConv - 0.3, 0.8)); q.position.y += lift * 0.7; q.material.emissiveIntensity = 0.16 + 0.5 * vis(t, tQ, tThat, 0.3, 0.8);
    const kr = p(t, tTop, 1.0, easeOut); rules.visible = kr > 0; put(rules, -0.6, 0.02 + (1 - kr) * 0.4, lerp(-6.4, -1.98, kr), 1, 0, 0.01); W.hands[1].set(1.2, 0.35, lerp(-7.2, -2.75, kr) - p(t, tCo + 0.2, 1.2) * 5, { ry: Math.PI, rx: 0.1, curl: 0.3, k: vis(t, tTop - 0.1, tCo + 1.2, 0.3, 0.4), s: 0.9 });
    cal.forEach((m, i) => { const a = tDate - 0.1 + i * 0.28, k = p(t, a, 0.32, easeOut); m.visible = k > 0 && (i === 3 || t < a + 0.62); put(m, 2.75, 0.04 + i * 0.006 + (1 - k) * 0.7, -1.98 - (1 - k) * 0.5, 1, -(1 - k) * 1.3, -0.04); });
    // the chat unrolls
    const ks = p(t, tConv + 0.1, tIt + 1.6 - tConv), L = 2.95 * ks; strip.visible = ks > 0.01; strip.scale.set(1, 1, Math.max(ks, 0.01)); put(strip, -3.2, 0.02, -1.2 + L / 2 + 0.05, [1, 1, Math.max(ks, 0.01)]); for (let i = 0; i < stripU.count; i++) { const row = Math.floor(i / 9) / 8; stripU.setY(i, 1 - row * ks); } stripU.needsUpdate = true;
    const kd = drop(docs[0], tFiles + 0.1, -0.72, 0.28, 0.05, { y: 0.15, d: 0.6, spin: 0.2 }); docs[1].visible = false; for (let i = 0; i < 10; i++) pile.set(i, -0.72 + (hash(i) - 0.5) * 0.05, docs[0].position.y - 0.012 - i * 0.014, 0.28 + (hash(i + 9) - 0.5) * 0.05, kd > 0 ? 1 : 0, 0, 0.05 + (hash(i + 4) - 0.5) * 0.05, 0); pile.flush();
    webs.forEach((m, i) => { drop(m, tWeb + 0.05 + i * 0.35, 1.1 + i * 1.12, 0.22 + (i % 2) * 0.22, [-0.08, 0.05, -0.04][i], { fx: 6 + i, fz: -3, spin: 2.2, d: 0.9, y: i * 0.008 }); });
    const kn = p(t, tYou - 0.2, 0.5); note.set(-2.75, 0.05, -0.93, { k: kn, s: 0.9 + up * 1.6, ry: -0.06, lit: 0.35 + 0.65 * vis(t, tMia, tWorld + 9, 0.3, 1) });
    const P = [[-0.6, -1.0, tTop + 0.7, tConv], [-3.2, 1.98, tYou + 0.3, tFiles], [-0.72, 1.42, tFiles + 0.6, tWeb + 0.2], [2.25, 1.38, tWeb + 0.8, tQ], [1.35, 2.12, tQ + 0.3, tThat]]; P.forEach(([x, z, a, b], i) => { const s = W.px(v3(x, 0, z)); lbl[i].set(i === 4 ? s.x + 130 : s.x, s.y, vis(t, a, b, 0.35, 0.35)); });
  };
}
