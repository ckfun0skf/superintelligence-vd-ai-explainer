// All beats of the LLM short. Outside: the tower on the plaza. Inside (x = 40): the close-up demos.
// Everything is a pure function of film time, keyed to spoken words.
import { THREE, RoundedBoxGeometry, M, COL, Label, FONT, MONO, ringCallout, arrow3d, dropY } from '../../nn-short-snake/src/world.js';
import { clamp, lerp, easeIO, easeOut, hash } from '../../nn-short-snake/src/engine.js';
import { pulse, popIn, track, within } from '../../nn-short-snake/src/timeline.js';
import { at, WORDS } from './cues.js';
import { createMeadow } from './meadow.js';
import { TOK, BLUE, SENT, textBlock, rowX, sentence, faceUnit, glassHead, arc, storeys, H, lampWall, ribbon, dialWall, crossMark, mesh } from './parts.js';

const K = (t, a, d = 0.5) => clamp((t - a) / d);
const E = (t, a, d = 0.5) => easeIO(K(t, a, d));
const IN = 40, DUO = -40;

export const T = {
  machine: at('machine that'), think: at('think like'), learn: at('So first'), lang: at('language.'),
  prob: at("But there's a problem"), dont: at("Machines don't"), only: at('They only understand'),
  chop: at('So you chop'), small: at('small pieces'), called: at('called tokens'), give: at('give each one'), tok: at("Congratulations. You've just built a tokenizer"),
  label: at('But that number'), nothing: at('It says nothing'), means: at('means.'), every: at('So you give every'), list: at('whole list'), thou: at('thousands of them'), capture: at('to capture'), emb: at("Congratulations. You've just built an embedding"),
  around: at('But meaning also'), river: at('A river bank'), savings: at('savings bank'), look: at('So you let the tokens'), matter: at('which ones matter'), again: at('Do that again'), layer: at('layer after'), tra: at("Congratulations. You've just built a transformer"),
  say: at("But it still can't"), last: at('So you add one last'), chance: at('that gives every'), pick: at('Pick one'), addEnd: at('add it to the end'), go: at('go again'), lm: at("Congratulations. You've just built a language"),
  nonsense: at('But all it speaks'), random: at('because its numbers'), real: at('So you show it'), hide: at('hide the next'), guess: at('make it guess'), wrong: at('Wrong?'), nudge: at('Nudge the'), bil: at('Now do that with'), tril: at('trillions'), slow: at('and the nonsense'), llm: at("Congratulations. You've just built a large"), llmTag: at('large language model') - 0.1,
  ask: at('But ask it'), notGet: at('you might not'), predicts: at('It only predicts'), carry: at('carry on'), more: at('or even add'), sp: at('So you add special'), you: at('you or the machine'), mach: at('the machine, and train'), train: at('train it on'), every2: at('And every time'), whole: at('reads the whole'), top: at('very top'), ai: at("Congratulations. You've just built an AI"),
  under: at('And underneath'), just: at('still just predicting'), next: at('next.', 118), so: at('So... does'), does: at('does it really'), human: at('human?', 120), tell: at('Tell me'), want: at('And if you want'), watch: at('watch the full'),
};
// inside windows: [from, to] (the iris closes at each edge)
export const INSIDE = [[T.chop - 0.3, T.tok - 0.3], [T.label - 0.3, T.emb - 0.3], [T.around - 0.3, T.look - 0.25], [T.look - 0.25, T.tra - 0.3], [T.chance - 0.25, T.lm - 0.3], [T.random - 0.1, T.bil - 0.3], [T.slow - 0.12, T.llm - 0.35], [T.ask - 0.25, T.ai - 0.35]];
export const MEADOW = INSIDE[2];
export const CUTS = [...new Set(INSIDE.flat()), T.so - 0.3];
export const LEVELS = [T.tok, T.emb, T.tra, T.last, T.llm, T.ai];
export const isInside = t => INSIDE.some(([a, b]) => t >= a && t < b);

/** light over the film: morning → afternoon → day/night time-lapse → sunset → night → dusk */
export function mood(t) {
  const cyc = within(t, T.bil - 0.3, T.slow) ? (t - T.bil + 0.3) * 2.6 : 0;
  const day = cyc ? 0.5 + 0.5 * Math.cos(cyc) : t < T.nonsense - 1 ? 1 : t < T.bil ? 0.95 : t < T.ask ? 0.62 : 0;
  const sunset = cyc ? 0.85 * Math.pow(Math.abs(Math.sin(cyc)), 3) : t < T.bil ? 0 : t < T.ask ? 1 : t >= T.so - 0.3 ? 0.75 : 0;
  return { day: t >= T.so - 0.3 ? 0.3 : day, sunset, sweep: cyc ? Math.sin(cyc * 0.9) * 1.5 : 0, inside: isInside(t) && !within(t, ...MEADOW) ? 1 : 0, meadow: within(t, ...MEADOW) };
}

export function createScenes(ctx) {
  const { scene, fx, mark, shot } = ctx;
  const cut = (t, p, l) => shot(t, 0.001, p, l);
  const icut = (t, p, l) => cut(t, [p[0] + IN, p[1], p[2]], [l[0] + IN, l[1], l[2]]);
  const ishot = (t, d, p, l) => shot(t, d, [p[0] + IN, p[1], p[2]], [l[0] + IN, l[1], l[2]]);
  const grp = x => { const g = new THREE.Group(); g.position.x = x; scene.add(g); return g; };
  const add = (g, ...o) => { g.add(...o); return o[0]; };
  const face = (o, s = 1) => { o.scale.setScalar(Math.max(0.0001, s)); o.visible = s > 0.002; };
  const ups = [];
  /** a set shown only during [a, b) */
  const set = (g, a, b, fn) => ups.push(t => { g.visible = within(t, a, b); if (g.visible) fn(t); });

  // ================================================================ outside: head, machine and tower
  const head = glassHead(scene); head.position.set(-1.25, 0, 0);
  const tower = grp(0);
  const st = storeys(); st.forEach(s => tower.add(s));
  const unit = faceUnit(); tower.add(unit);
  const baseY = [0, H[0], H[0] + H[1], H[0] + H[1] + H[2], H[0] + H[1] + H[2] + H[3]];
  const TLV = [T.tok, T.emb, T.tra, T.last + 0.35];       // when each storey arrives
  const words0 = ['hello', 'why', 'cat', 'love', 'maybe', 'home', 'dream', 'because', 'time'].map((s, i) => { const b = textBlock(s, { h: 0.36, color: TOK[i % 7], d: 0.24 }); scene.add(b); return b; });
  const hits = ['love', 'why?', 'home'].map((s, i) => { const b = textBlock(s, { h: 0.5, color: TOK[(i * 2 + 1) % 7] }); scene.add(b); return b; });
  const nums = ['7', '42', '3.14'].map(s => { const b = textBlock(s, { h: 0.5, color: COL.amber, ink: '#2a1a00' }); scene.add(b); return b; });
  const hitT = [0, 1, 2].map(i => T.dont + 0.25 + i * 0.62), numT = [0, 1, 2].map(i => T.only + 0.5 + i * 0.5);
  const junk = ['mat', 'blue', 'of', 'seven', 'the', 'soup', 'fly', 'under', 'nine', 'green'].map((s, i) => { const b = textBlock(s, { h: 0.42, color: TOK[(i * 3) % 7] }); scene.add(b); return b; });
  const hush = textBlock('. . .', { h: 0.6, w: 1.3 }); scene.add(hush);
  const bubbles = ['Hi!', 'Why is the sky blue?', 'Write me a poem', 'Fix my code', 'Thanks!', 'Tell me a joke'].map((s, i) => { const b = textBlock(s, { h: 0.62, d: 0.2, color: i % 2 ? COL.teal : BLUE, ink: i % 2 ? '#06231f' : '#ffffff' }); scene.add(b); return b; });
  // time-lapse text stream and its counter
  const NS = 260, stream = new THREE.InstancedMesh(new RoundedBoxGeometry(0.5, 0.2, 0.16, 2, 0.05), new THREE.MeshStandardMaterial({ roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.12 }), NS);
  stream.frustumCulled = false; stream.castShadow = true;
  for (let i = 0; i < NS; i++) stream.setColorAt(i, new THREE.Color(TOK[i % 7]));
  scene.add(stream);
  const counter = new Label({ w: 7, h: 0.8, font: MONO, color: '#ffd24a', bg: '#10161cee', size: 0.6 }); scene.add(counter.mesh);
  const next = sentence([...SENT, 'mat'], { h: 0.62 }); const nextX = rowX(next, 0.07); next.forEach(b => scene.add(b));
  // the whole robot IS the large language model: a dashed green frame around all of it
  const o = new THREE.Object3D(), BW = 4.6, BH = 13.5, PER = 2 * (BW + BH), ND = 58, frame = new THREE.Group(); scene.add(frame);
  const dash = new THREE.InstancedMesh(new RoundedBoxGeometry(0.38, 0.13, 0.13, 2, 0.05), new THREE.MeshBasicMaterial({ color: 0x35e07a, toneMapped: false }), ND); dash.frustumCulled = false; frame.add(dash);
  const llmTag = textBlock('Large language model (LLM)', { h: 0.9, w: 7.7, d: 0.3, color: 0x0b5c2c, ink: '#ffffff', maxSize: 0.62 }); frame.add(llmTag);

  ups.push(t => {
    const inside = isInside(t), duo = t >= T.so - 0.3;
    // ---- glass head: opening, beside the giant tower at sunset, and in the final face-off
    const h0 = t < T.prob + 0.6, h1 = within(t, T.llm - 0.35, T.ask);
    head.position.set(duo ? DUO - 1.12 : h1 ? -3.7 : -1.25 - E(t, T.prob - 0.2, 0.7) * 5, 0, h1 ? 1.5 : 0);
    head.update(t, duo || h0 || h1, 1);

    tower.visible = !inside && !duo;
    const fk = E(t, T.llm + 1.0, 0.95); frame.visible = within(t, T.llm + 1.0, T.ask) && !inside;
    if (frame.visible) {
      frame.position.set(0, 0.12, 0); frame.rotation.y = Math.atan2(ctx.camera.position.x, ctx.camera.position.z);
      for (let i = 0; i < ND; i++) {
        const u = (i / ND + t * 0.018) % 1; let s = u * PER; o.rotation.set(0, 0, 0);
        // clockwise from the bottom left corner
        if (s < BH) { o.position.set(-BW / 2, s, 1.6); o.rotation.z = Math.PI / 2; } else if ((s -= BH) < BW) o.position.set(-BW / 2 + s, BH, 1.6);
        else if ((s -= BW) < BH) { o.position.set(BW / 2, BH - s, 1.6); o.rotation.z = Math.PI / 2; } else o.position.set(BW / 2 - (s - BH), 0, 1.6);
        o.scale.setScalar(u < fk ? 1 : 0.0001); o.updateMatrix(); dash.setMatrixAt(i, o.matrix);
      }
      dash.instanceMatrix.needsUpdate = true;
      const tk = t > T.llmTag ? popIn(t, T.llmTag, 0.4) : 0; llmTag.position.set(0, BH + 0.05, 1.8); face(llmTag, tk * (1 + 0.02 * Math.sin(t * 6)));
    }
    // ---- word blocks: from the head to the machine
    words0.forEach((b, i) => {
      const k = K(t, T.learn - 0.1 + i * 0.2, 0.95); b.visible = k > 0 && k < 1; if (!b.visible) return;
      b.position.set(lerp(-0.6, 1.25, k), 1.9 + Math.sin(k * Math.PI) * (0.9 + hash(i) * 0.9) - k * 1.2, 0.75 + Math.sin(i * 2.1) * 0.35);
      b.rotation.set(0, 0, (hash(i + 3) - 0.5) * 0.9 * (1 - k)); face(b, Math.min(1, k * 5, (1 - k) * 6));
    });
    if (!tower.visible) { [hits, nums, junk, bubbles, next].flat().forEach(b => (b.visible = false)); hush.visible = stream.visible = counter.mesh.visible = false; return; }

    // ---- the machine and its storeys
    const grow = 1 + 0.35 * E(t, T.llm - 0.1, 1.1);
    tower.scale.setScalar(grow);
    let lvl = 0, y = 0, sq = 1;
    TLV.forEach((tl, i) => {
      const s = st[i]; s.visible = t > tl - 0.35;
      if (s.visible) { const k = easeOut(K(t, tl - 0.35, 0.75)); s.position.set(lerp(-7, 0, k), baseY[i], 0); s.rotation.z = Math.sin(clamp(k) * Math.PI) * 0.03; s.tick(t); }
      const hop = K(t, tl - 0.3, 0.85);
      if (hop > 0) { y = lerp(baseY[i], baseY[i + 1], Math.min(1, hop * 1.6)) + Math.sin(hop * Math.PI) * 0.75; lvl = i + 1; const b = t - tl - 0.55; sq = b > 0 && b < 0.4 ? 1 - 0.13 * Math.sin(b / 0.4 * Math.PI) : 1; }
    });
    const d0 = dropY(t, T.machine - 0.35, 9, 0, 0.5);
    unit.visible = t > T.machine - 0.35;
    unit.position.set(lerp(1.25, 0, E(t, T.prob - 0.1, 0.7)), t < 6 ? d0.y : y, 0);
    unit.rotation.set(0, t < T.prob ? -0.35 * E(t, 2.4, 0.6) * (1 - E(t, T.prob - 0.1, 0.7)) : 0, 0);
    unit.scale.set(1 / Math.sqrt(sq * d0.squash), sq * (t < 6 ? d0.squash : 1), 1);
    const hurt = hitT.some(h => within(t, h + 0.3, h + 0.62)), fed = numT.some(h => within(t, h + 0.35, h + 0.9));
    const cel = LEVELS.some((l, i) => i !== 3 && within(t, l + 0.3, l + 2.9)) || within(t, T.lm, T.nonsense - 0.2);
    const talk = within(t, T.say + 0.5, T.last - 0.1) ? 0.8 * (Math.sin(t * 5) > 0 ? 1 : 0) : within(t, T.nonsense + 0.5, T.random) ? 1 : 0;
    const joyful = within(t, T.llm - 0.35, T.ask);
    if (joyful) { const j = Math.abs(Math.sin((t - T.llm) * 5.2)); unit.position.y += j * 0.34; unit.rotation.z = Math.sin((t - T.llm) * 5.2) * 0.09; unit.scale.y *= 1 - 0.09 * (1 - j); } else unit.rotation.z = 0;
    unit.face(t, joyful ? 'laugh' : hurt ? 'bad' : fed || cel ? 'happy' : within(t, T.nonsense, T.random) ? 'bad' : 'ok', talk, t < T.prob ? -0.9 * E(t, 2.4, 0.4) : Math.sin(t * 0.8) * 0.4);
    if (hurt) unit.position.x += Math.sin(t * 70) * 0.03;

    // ---- words bounce off, numbers go in
    hits.forEach((b, i) => {
      const k = K(t, hitT[i], 0.32), q = (t - hitT[i] - 0.32) / 0.9; b.visible = k > 0 && q < 1; if (!b.visible) return;
      const sx = [-1.7, 1.7, -0.3][i];
      if (q < 0) b.position.set(lerp(sx, sx * 0.2, k), lerp(2.6, 0.75, k), lerp(4.5, 0.95, k));
      else b.position.set(sx * 0.2 - sx * q * 1.3, 0.75 + 2.2 * q - 3.4 * q * q, 0.95 + q * 2.4);
      b.rotation.set(q > 0 ? q * 5 : 0, 0, q > 0 ? q * 6 * (i % 2 ? 1 : -1) : 0); face(b, q > 0.75 ? (1 - q) * 4 : 1);
    });
    nums.forEach((b, i) => {
      const k = easeIO(K(t, numT[i], 0.5)); b.visible = k > 0 && k < 1; if (!b.visible) return;
      b.position.set(lerp([-1.4, 1.4, 0][i], 0, k), lerp(2.6, 0.65, k), lerp(4.2, 0.7, k)); b.rotation.y = (1 - k) * 2; face(b, k > 0.8 ? (1 - k) * 5 : 1);
    });
    hush.position.set(0.6, baseY[3] + 2.3 + Math.sin(t * 3) * 0.04, 0.7); face(hush, popIn(t, T.say + 0.75, 0.3) * (1 - K(t, T.last - 0.1, 0.25)) * (t > T.say + 0.75 ? 1 : 0));
    junk.forEach((b, i) => {
      const q = (t - T.nonsense - 0.45 - i * 0.2) / 1.5; b.visible = q > 0 && q < 1; if (!b.visible) return;
      b.position.set((i % 2 ? 1 : -1) * (0.5 + hash(i * 3)) * 1.7 * q, baseY[4] + 0.45 + (1.2 + hash(i * 7)) * q - 3.6 * q * q, 0.9 + q * 2.1);
      b.rotation.set(q * 3 * (hash(i) - 0.5), q * 2, q * 7 * (hash(i + 5) - 0.5)); face(b, Math.min(1, q * 7));
    });

    // ---- time-lapse
    stream.visible = counter.mesh.visible = within(t, T.bil - 0.3, T.slow);
    if (stream.visible) {
      for (let i = 0; i < NS; i++) {
        const k = (t * 0.75 + hash(i)) % 1, a = hash(i * 7) * Math.PI * 1.25 - 0.4, r = 15 * (1 - k) ** 1.4;
        o.position.set(Math.cos(a) * r, 0.75 + r * 0.14 * (0.4 + hash(i * 3)) + Math.sin(k * 9 + i) * 0.15, 0.85 + Math.abs(Math.sin(a)) * r);
        o.rotation.set(0, -a, Math.sin(k * 12 + i) * 0.4); o.scale.setScalar(1.3 * Math.min(1, k * 6, (1 - k) * 8)); o.updateMatrix(); stream.setMatrixAt(i, o.matrix);
      }
      stream.instanceMatrix.needsUpdate = true;
      const c = 1.5e13 * K(t, T.bil, T.slow - T.bil) ** 4;
      counter.set(Math.floor(c / 1000 + 1).toLocaleString('en-US') + (c > 1e4 ? ',' + String(Math.floor(hash(t * 30) * 1000)).padStart(3, '0') : '') + ' words');
      counter.mesh.position.set(0, 10.15, 0.6); face(counter.mesh, popIn(t, T.bil, 0.3)); counter.mesh.quaternion.copy(ctx.camera.quaternion);
    }
    // ---- assistant: chats float round the tower
    bubbles.forEach((b, i) => {
      const k = popIn(t, T.ai + 0.2 + i * 0.16, 0.4); b.visible = within(t, T.ai + 0.2 + i * 0.16, T.under + 0.4); if (!b.visible) return;
      b.position.set((i % 2 ? 1 : -1) * (1.75 + 0.12 * Math.sin(t + i)), 2.4 + i * 1.3 + Math.sin(t * 1.5 + i) * 0.15, 2.6); b.quaternion.copy(ctx.camera.quaternion); face(b, k * 1.35 * (1 - K(t, T.under, 0.4)));
    });
    // ---- still just the next token
    next.forEach((b, i) => {
      const t0 = i < 5 ? T.just - 0.25 + i * 0.12 : T.next, d = dropY(t, t0, 6, 0.75, 0.4);
      b.visible = t > t0; b.position.set(nextX[i] * 0.64, d.y, 3.1); b.scale.set(0.64, 0.64 * d.squash, 0.64);
      if (i === 5) b.box.material.color.set(COL.green);
    });
  });
  mark('drop', T.machine + 0.15); fx.dust.add(T.machine + 0.15, 1.25, 0, 1.1);
  words0.forEach((_, i) => i % 2 || mark('pop', T.learn + i * 0.2)); hitT.forEach(h => mark('buzz', h + 0.3)); numT.forEach(h => mark('chime', h + 0.45));
  TLV.forEach(l => { mark('whoosh', l - 0.2); mark('drop', l + 0.55); fx.dust.add(l + 0.42, 0, 0, 1.6); });
  mark('ratchet', T.llm + 1.0); mark('chime', T.llmTag + 0.1); mark('sink', T.say + 0.6); for (let i = 0; i < 10; i += 2) mark('pop', T.nonsense + 0.45 + i * 0.2);
  mark('fast', T.bil); mark('fast', T.bil + 1.9); mark('hum', T.bil); mark('hum', T.ai + 0.5); mark('dropSmall', T.just + 0.2); mark('chime', T.next + 0.4);
  [T.tok, T.emb, T.tra, T.lm, T.llm, T.ai].forEach((l, i) => { const t0 = l + (i < 3 ? 0.55 : 0.35); mark('win', t0); fx.confetti.add(t0, 0, [2.6, 4, 6.4, 7.5, 8, 8][i], [1, 1, 1, 1, 3, 3][i], [1.2, 1.5, 1.9, 2.2, 3.2, 3.6][i]); });

  shot(0, 0.001, [-0.4, 2.0, 5.6], [-1.1, 1.35, 0]);
  shot(0.35, 1.9, [0.5, 2.6, 11.4], [0, 1.55, 0]);
  shot(T.learn - 0.3, 2.6, [-0.5, 2.3, 10.4], [0, 1.5, 0]);
  shot(T.prob - 0.2, 1.0, [0.7, 2.0, 8.0], [0, 0.95, 0]);
  shot(T.only, 1.2, [-0.6, 1.8, 6.6], [0, 0.85, 0]);
  cut(T.tok - 0.3, [-2.6, 3.0, 9.4], [0, 1.35, 0]); shot(T.tok + 0.2, 3.2, [2.2, 2.6, 8.8], [0, 1.35, 0]);
  cut(T.emb - 0.3, [2.8, 3.6, 11.8], [0, 1.7, 0]); shot(T.emb + 0.2, 3.2, [-2.6, 3.2, 11.2], [0, 1.65, 0]);
  cut(T.tra - 0.3, [-3.8, 5.2, 16], [0, 2.7, 0]); shot(T.tra + 0.2, 3.2, [2.6, 4.4, 15.6], [0, 2.65, 0]);
  shot(T.say - 0.2, 0.9, [0.6, 7.2, 7.6], [0.1, 6.6, 0]);
  shot(T.last - 0.2, 1.1, [2.8, 8.0, 12.4], [0, 6.2, 0]);
  shot(T.last + 1.2, 1.2, [0.6, 7.0, 5.6], [0, 6.7, 0.8]);
  cut(T.lm - 0.3, [-5.8, 5.5, 18.2], [0, 3.35, 0]); shot(T.lm + 0.1, 3.2, [3.6, 5.2, 18.6], [0, 3.3, 0]);
  shot(T.nonsense - 0.2, 0.9, [1.3, 8.2, 8.6], [0, 7.2, 0.4]);
  cut(T.bil - 0.3, [7, 5.0, 19.5], [0, 3.9, 0]); shot(T.bil - 0.25, 4.2, [-6, 8.5, 19], [0, 4.1, 0]);
  cut(T.llm - 0.35, [2.6, 2.2, 21.5], [-0.3, 4.5, 0]); shot(T.llm - 0.2, 1.9, [-1.4, 5.8, 27.6], [-0.5, 5.25, 0]); shot(T.llm + 1.7, 2.0, [1.0, 5.8, 27.2], [-0.4, 5.25, 0]);
  cut(T.ai - 0.35, [6.5, 8.6, 25.5], [0, 4.6, 0]); shot(T.ai - 0.2, 3.4, [-4.5, 5.6, 25.5], [0, 4.6, 0]);
  shot(T.under - 0.1, 0.9, [0.6, 11.4, 10], [0, 9.9, 0]);
  shot(T.under + 0.8, 2.2, [0.2, 3.0, 13.2], [0, 1.7, 1]);

  // ================================================================ inside 1: chop, stamp a number
  {
    const g = grp(IN), row = grp(0), W = SENT.map((s, i) => textBlock(s, { h: 0.66, color: 0xffffff, pad: 0.16 })), ids = ['464', '412', '3332', '319', '262'].map(s => textBlock(s, { h: 0.46, color: COL.amber, ink: '#2a1a00', d: 0.24, pad: 0.12 }));
    g.add(row); row.add(...W, ...ids); const x0 = rowX(W, 0.0), x1 = rowX(W, 0.16); row.scale.setScalar(4.25 / (x1[4] - x1[0] + (W[0].w + W[4].w) / 2));
    const blades = [0, 1, 2, 3].map(i => { const b = mesh(new RoundedBoxGeometry(0.05, 1.5, 0.9, 2, 0.02), M.metal, 0, 0, 0); row.add(b); return b; });
    const col = new THREE.Color(), white = new THREE.Color(0xffffff);
    set(g, INSIDE[0][0], INSIDE[0][1], t => {
      const enter = easeOut(K(t, T.chop - 0.2, 0.8)); row.position.set(lerp(-6, 0, enter), 2.5, 0);
      W.forEach((b, i) => {
        const bt = T.small - 0.15 + Math.max(0, i - 1) * 0.16 + 0.12, k = easeOut(K(t, T.small - 0.03 + i * 0.12, 0.45)), wob = pulse(t, T.called + i * 0.09, 0.12, 0, 0.3);
        b.position.set(lerp(x0[i], x1[i], k), 0.45 + wob * 0.22, 0); b.rotation.x = -wob * 0.25; b.box.material.color.copy(col.copy(white).lerp(new THREE.Color(TOK[i]), k));
        const id = ids[i], t1 = T.give - 0.1 + i * 0.26, d = K(t, t1, 0.22); id.visible = d > 0; id.position.set(x1[i], lerp(-0.6, -0.42, d), lerp(3, 0.05, easeIO(d))); id.scale.setScalar(1 + 0.25 * pulse(t, t1 + 0.22, 0.05, 0, 0.2));
      });
      blades.forEach((b, i) => { const t0 = T.small - 0.15 + i * 0.12, k = K(t, t0, 0.13), up = E(t, t0 + 0.3, 0.45); b.visible = t > t0 - 0.4 && up < 1; b.position.set((x0[i] + W[i].w / 2 + x0[i + 1] - W[i + 1].w / 2) / 2 * 1.02, lerp(2.4, 0.45, k * k) + up * 4, 0); });
    });
    [0, 1, 2, 3].forEach(i => mark('stamp', T.small - 0.03 + i * 0.12)); [0, 1, 2, 3, 4].forEach(i => mark('click', T.give + 0.12 + i * 0.26));
    icut(INSIDE[0][0], [-1.6, 3.4, 9.6], [0, 2.1, 0]); ishot(T.small - 0.6, 1.0, [0.6, 3.0, 10.4], [0, 2.0, 0]); ishot(T.give - 0.2, 2.6, [0.9, 2.5, 9.9], [0, 1.95, 0]);
  }

  // ================================================================ inside 2: a label is not a meaning → long lists of numbers
  {
    const g = grp(IN), cat = new THREE.Group(), c1 = textBlock('412', { h: 1.0, w: 2.0, d: 0.5, color: COL.amber, ink: '#2a1a00' }), back = new Label({ w: 1.8, h: 0.9, font: FONT, color: '#e5322d', size: 0.8 });
    back.set('?'); back.mesh.rotation.y = Math.PI; back.mesh.position.z = -0.26; cat.add(c1, back.mesh); g.add(cat);
    const catW = add(g, textBlock('cat', { h: 0.62, color: TOK[1] })), ring = add(g, ringCallout(1.15));
    const names = ['cat', 'kitten', 'bank'], rb = names.map((s, i) => { const r = ribbon(i === 2 ? 9 : 4 + i * 1.7, i === 2 ? 9 : 4); r.material.fog = true; const b = textBlock(s, { h: 0.52, w: 1.2, color: TOK[[1, 1, 3][i]] }); g.add(r, b); return { r, b }; });
    // cat and kitten share the same base pattern
    const X = [-1.42, 0, 1.42], order = [0, 1, 2];
    const link = add(g, arc(X[0], X[1], 0, 0.42, 0.035, COL.green));
    set(g, INSIDE[1][0], INSIDE[1][1], t => {
      const p1 = 1 - E(t, T.every - 0.15, 0.45), flip = easeIO(K(t, T.nothing + 0.1, 0.8));
      face(cat, popIn(t, T.label - 0.2, 0.4) * p1); cat.position.set(0, 1.9, 0); cat.rotation.set(0, flip * Math.PI + Math.sin(t * 1.3) * 0.12, 0);
      catW.position.set(0, 3.1 + Math.sin(t * 2) * 0.03, 0); face(catW, popIn(t, T.label, 0.4) * p1);
      const rk = pulse(t, T.means - 0.15, 0.15, 0.5, 0.2); ring.position.set(0, 1.9, 0.5); face(ring, rk);
      rb.forEach(({ r, b }, i) => {
        const t0 = [T.every, T.capture - 0.3, T.capture + 0.1][i], k = E(t, i ? t0 : T.list - 0.1, i ? 1.0 : 2.2), a = popIn(t, t0, 0.35);
        b.visible = t > t0; const x = i === 0 ? lerp(0, X[0], E(t, T.capture - 0.45, 0.5)) : X[i]; b.position.set(x, i ? 0.5 : lerp(1.75, 0.5, E(t, T.every + 0.15, 1.1)), 2.55); face(b, t > t0 ? a : 0);
        r.position.set(x, 0.03, 2.2); r.unroll(t > (i ? t0 : T.list - 0.1) ? k : 0);
      });
      link.position.set(0, 0.85, 2.55); link.grow(E(t, T.capture + 0.75, 0.4));
    });
    mark('dropSmall', T.label); mark('whoosh', T.nothing + 0.2); mark('buzz', T.means); mark('pop', T.every); mark('fast', T.list); mark('ratchet', T.list); mark('pop', T.capture - 0.2); mark('pop', T.capture + 0.2); mark('chime', T.capture + 0.8);
    icut(INSIDE[1][0], [-1.2, 2.5, 7.4], [0, 2.0, 0]); ishot(T.label, 3.6, [0.9, 2.3, 7.8], [0, 1.95, 0]);
    ishot(T.every - 0.1, 1.2, [0.5, 2.2, 7.6], [0, 0.95, 1.5]); ishot(T.list + 0.3, 2.0, [0, 5.6, 10.6], [0, 0.3, -0.6]); ishot(T.capture - 0.3, 1.8, [0, 4.6, 11.8], [0, 0.45, 0.2]);
  }

  // ================================================================ one world: a river bank, until a savings bank lands on it
  {
    const X = 90, g = grp(X), up = createMeadow(g, T, { from: MEADOW[0], mark });
    set(g, MEADOW[0], MEADOW[1], up);
    fx.dust.add(T.savings, X, 0, 2.0);
    cut(MEADOW[0], [X - 3.2, 1.9, 10.4], [X, 1.7, -2]); shot(MEADOW[0] + 0.1, 2.9, [X - 0.6, 3.8, 11.8], [X, 2.55, 0]);
    shot(T.savings + 0.05, 1.6, [X + 1.2, 3.6, 11.6], [X, 2.5, 0]);
  }

  // ================================================================ inside 4: tokens look at each other, layer after layer
  {
    const g = grp(IN), WD = ['sat', 'by', 'the', 'river', 'bank'], F = 6, GAP = 1.42, floors = [];
    for (let f = 0; f < F; f++) {
      const q = new THREE.Group(), b = WD.map((s, i) => textBlock(s, { h: 0.5, color: TOK[i], pad: 0.14 })), x = rowX(b, 0.1), arcs = [];
      const sc = 4.2 / (x[4] - x[0] + (b[0].w + b[4].w) / 2);
      const slab = mesh(new RoundedBoxGeometry(5.0, 0.09, 1.7, 2, 0.04), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.2, depthWrite: false }), 0, -0.31, 0); slab.castShadow = false; q.add(slab);
      b.forEach((bb, i) => { bb.position.x = x[i]; q.add(bb); });
      for (let i = 1; i < 5; i++) for (let j = 0; j < i; j++) {
        const w = f === 0 ? (i === 4 ? [0.35, 0.05, 0.05, 1][j] : 0.12 + 0.25 * hash(i * 3 + j)) : hash(f * 13 + i * 5 + j * 3) ** 2;
        const a = arc(x[i], x[j], 0.27, 0.16 + 0.1 * (i - j), 0.014 + 0.05 * w, i === 4 && j === 3 && f === 0 ? 0x38bdf8 : TOK[i], 0.95); q.add(a); arcs.push({ a, i, j, w });
      }
      q.scale.setScalar(sc); g.add(q); floors.push({ q, b, arcs });
    }
    const cb = new THREE.Color(TOK[4]), cr = new THREE.Color(0x38bdf8);
    set(g, INSIDE[3][0], INSIDE[3][1], t => floors.forEach(({ q, b, arcs }, f) => {
      const t0 = f ? T.again + 0.1 + (f - 1) * 0.42 : T.look - 0.3; q.visible = t > t0; if (!q.visible) return;
      const d = f ? easeOut(K(t, t0, 0.45)) : 1; q.position.y = 1.35 + f * GAP + (1 - d) * 3.5;
      b.forEach((bb, i) => { const look = f ? 0 : pulse(t, T.look + 0.5 + i * 0.18, 0.15, 0.3, 0.3); bb.rotation.y = -look * 0.5; });
      if (!f) b[4].box.material.color.copy(cb).lerp(cr, E(t, T.matter + 0.1, 0.6)); else b[4].box.material.color.copy(cr);
      arcs.forEach(({ a, i, j, w }) => {
        a.grow(E(t, f ? t0 + 0.3 + i * 0.05 : T.look + 0.6 + i * 0.22 + j * 0.05, 0.5));
        const sel = f ? 1 : E(t, T.matter - 0.2, 0.5); a.material.opacity = lerp(0.85, 0.12 + 0.88 * w, sel) * (0.8 + 0.2 * Math.sin(t * 5 + i + j));
      });
    }));
    [1, 2, 3, 4].forEach(i => mark('pop', T.look + 0.6 + i * 0.22)); mark('chime', T.matter + 0.2); [1, 2, 3, 4, 5].forEach(f => mark('dropSmall', T.again + 0.4 + (f - 1) * 0.42)); mark('hum', T.layer);
    icut(INSIDE[3][0], [-1.8, 2.6, 9.8], [0, 1.6, 0]); ishot(T.look, 3.2, [0.8, 2.3, 10.4], [0, 1.75, 0]); ishot(T.again, 3.4, [2.6, 7.4, 16.2], [0, 4.1, 0]);
  }

  // ================================================================ inside 5: a chance for every next token
  {
    const g = grp(IN), wall = lampWall(52, 60, 0.15, 0.04); wall.position.set(0, 4.4, -2.4); g.add(wall); g.scale.setScalar(0.92); g.position.y = 0.15;
    const TXT = [...SENT, 'mat', 'and', 'fell', 'asleep', '.'], W = TXT.map((s, i) => textBlock(s, { h: 0.52, color: TOK[i % 7], pad: 0.16 }));
    W.forEach(b => g.add(b)); const r1 = rowX(W.slice(0, 5), 0.08), r2 = rowX(W.slice(5), 0.08), fit = Math.min(1, 4.45 / (r1[4] - r1[0] + (W[0].w + W[4].w) / 2)), px = [...r1, ...r2].map(v => v * fit);
    const STEPS = [[['mat', 62], ['sofa', 14], ['floor', 9], ['moon', 1]], [['and', 41], ['.', 33], ['all', 8], ['with', 6]], [['fell', 37], ['purred', 29], ['then', 11], ['ate', 4]], [['asleep', 71], ['off', 12], ['down', 5], ['for', 2]], [['.', 66], ['again', 12], ['there', 7], ['and', 5]]];
    const ts = [T.pick, T.go - 0.05, T.go + 0.38, T.go + 0.74, T.go + 1.04];    // when each word is picked
    const rows = [0, 1, 2, 3].map(i => { const l = textBlock('mat', { h: 0.48, w: 1.25 }), b = mesh(new RoundedBoxGeometry(1, 0.4, 0.3, 3, 0.08), new THREE.MeshStandardMaterial({ color: COL.amber, emissive: 0x9a5a00, emissiveIntensity: 0.5, roughness: 0.35 }), 0, 0, 0), p = new Label({ w: 0.9, h: 0.42, color: '#ffffff', size: 0.72 }); g.add(l, b, p.mesh); return { l, b, p }; });
    const fly = add(g, textBlock('mat', { h: 0.52, w: 1.25, color: COL.green, ink: '#06230f' }));
    set(g, INSIDE[4][0], INSIDE[4][1], t => {
      wall.tick(t * 1.3); let s = 0; while (s < 4 && t > ts[s] + 0.3) s++;
      const start = s ? ts[s - 1] + 0.3 : T.chance + 0.35;
      W.forEach((b, i) => { const t0 = i < 5 ? T.chance - 0.2 + i * 0.07 : ts[i - 5] + (i === 5 ? 0.55 : 0.28); b.visible = t > t0; b.position.set(px[i], i < 5 ? 5.0 : 4.36, 0.4); face(b, t > t0 ? fit * popIn(t, t0, i < 6 ? 0.3 : 0.18) : 0); });
      rows.forEach(({ l, b, p }, i) => {
        const [w, pct] = STEPS[s][i], k = easeOut(K(t, start + i * 0.05, s ? 0.22 : 0.7)) * (0.97 + 0.03 * Math.sin(t * 7 + i)), y = 3.35 - i * 0.66, L = Math.max(0.05, 0.12 + pct / 100 * 2.6 * k);
        const win = i === 0 && t > ts[s]; l.setText(w); l.position.set(-1.62, y, 0.3); face(l, t > T.chance + 0.2 + i * 0.08 ? popIn(t, T.chance + 0.2 + i * 0.08, 0.3) : 0);
        b.visible = p.mesh.visible = l.visible; b.scale.x = L; b.position.set(-0.9 + L / 2, y, 0.3); b.material.color.set(win ? COL.green : COL.amber); b.material.emissive.set(win ? 0x0b6b2c : 0x9a5a00); l.box.material.color.set(win ? COL.green : 0xffffff);
        p.set(Math.round(pct * k) + '%'); p.mesh.position.set(-0.9 + L + 0.5, y, 0.45);
      });
      const f = easeIO(K(t, T.pick + 0.12, 0.5)); fly.visible = f > 0 && f < 1; fly.position.set(lerp(-1.62, px[5], f), lerp(3.35, 4.36, f), 0.5 + Math.sin(f * Math.PI) * 1.4); fly.rotation.z = Math.sin(f * Math.PI) * 0.25;
    });
    mark('pop', T.chance); mark('ratchet', T.chance + 0.35); mark('click', T.pick); mark('whoosh', T.pick + 0.2); ts.slice(1).forEach(x => mark('click', x)); ts.forEach(x => mark('pop', x + 0.4));
    icut(INSIDE[4][0], [1.2, 3.6, 10.8], [0, 2.95, 0]); ishot(T.chance, 3.0, [-0.5, 3.4, 11.2], [0, 2.9, 0]); ishot(T.pick, 3.2, [0.6, 3.5, 11.0], [0, 2.9, 0]);
  }

  // ================================================================ inside 6: random dials, guess the hidden word, nudge
  {
    const g = grp(IN), dw = dialWall(7, 4); dw.position.set(0, 4.35, 0); g.add(dw);
    const W = sentence([...SENT, 'mat'], { h: 0.56, pad: 0.13 }), row = new THREE.Group(), x = rowX(W, 0.07); g.add(row); W.forEach((b, i) => { b.position.x = x[i]; row.add(b); });
    const total = x[5] - x[0] + (W[0].w + W[5].w) / 2; row.scale.setScalar(4.15 / total); row.position.y = 1.35;
    const cup = new THREE.Group(); cup.add(mesh(new RoundedBoxGeometry(W[5].w + 0.1, 0.72, 0.55, 4, 0.12), M.darkMetal, 0, 0, 0)); const q = new Label({ w: 0.8, h: 0.6, color: '#ffd24a', font: FONT, size: 0.85 }); q.set('?'); q.mesh.position.z = 0.285; cup.add(q.mesh); row.add(cup);
    const guess = add(g, textBlock('banana', { h: 0.6, color: 0xffffff })), xm = add(g, crossMark(0.55)), ring = add(g, ringCallout(0.48));
    const goal = i => (hash(i * 5.3) - 0.5) * 4.2;
    set(g, INSIDE[5][0], INSIDE[5][1], t => {
      const settle = E(t, T.real - 0.5, 0.7), wave = i => K(t, T.nudge + 0.1 + Math.floor(i / 7) * 0.18 + (i % 7) * 0.05, 0.5);
      dw.tick(i => goal(i) + (1 - settle) * ((t - T.random) * (3 + hash(i) * 5) * (hash(i * 3) > 0.5 ? 1 : -1)) * (1 - settle) + easeIO(wave(i)) * (0.35 + 0.35 * hash(i * 9)) * (hash(i * 11) > 0.5 ? 1 : -1), i => Math.sin(Math.PI * wave(i)));
      dw.position.y = 4.35; dw.scale.setScalar(0.96);
      const en = easeOut(K(t, T.real + 0.5, 0.6)); row.visible = t > T.real + 0.5; row.position.x = lerp(6, 0, en);
      const down = K(t, T.hide, 0.25) ** 2, up = easeOut(K(t, T.wrong + 0.1, 0.4)); cup.position.set(x[5], lerp(3, 0, down) + up * 1.0, 0.02); cup.rotation.z = -up * 0.5; cup.visible = t > T.hide && up < 1 || within(t, T.wrong, T.wrong + 0.5); face(cup, t > T.hide ? 1 - K(t, T.wrong + 0.35, 0.25) : 0);
      const gk = t > T.guess + 0.25 ? popIn(t, T.guess + 0.25, 0.35) : 0, bad = t > T.wrong; guess.position.set(0, lerp(3.0, 2.25, easeOut(K(t, T.guess + 0.25, 0.4))) , 0.5); guess.position.x = 0 + (bad ? Math.sin(t * 60) * 0.05 * (1 - K(t, T.wrong, 0.4)) : 0);
      guess.box.material.color.set(bad ? 0xffa8a3 : 0xffffff); face(guess, gk); xm.position.set(1.15, 2.25, 0.75); face(xm, bad ? popIn(t, T.wrong, 0.25) : 0);
      ring.position.set(x[5] * row.scale.x, 1.35, 0.5); face(ring, pulse(t, T.wrong + 0.35, 0.2, 1.0, 0.3)); ring.material.color.set(COL.green);
    });
    mark('fast', T.random); mark('slide', T.real + 0.5); mark('stamp', T.hide + 0.25); mark('pop', T.guess + 0.3); mark('buzz', T.wrong); [0, 1, 2, 3].forEach(i => mark('click', T.nudge + 0.3 + i * 0.18)); mark('ratchet', T.nudge + 0.2);
    icut(INSIDE[5][0], [0.9, 4.6, 6.4], [0, 4.2, 0]); ishot(T.random, 2.0, [-0.5, 4.5, 7.6], [0, 4.2, 0]); ishot(T.real - 0.3, 1.1, [0.5, 3.3, 11.4], [0, 3.05, 0]); ishot(T.wrong, 2.8, [-0.7, 3.5, 11.0], [0, 3.05, 0]);
  }

  // ================================================================ inside 7: nonsense turns into language
  {
    const g = grp(IN), R = [['mat', 'blue', 'of', 'seven', 'the'], ['cat', 'the', 'on', 'sat', 'mat'], ['The', 'cat', 'sat', 'on', 'the', 'mat']].map((w, r) => {
      const b = w.map(s => textBlock(s, { h: 0.6, color: [0xffa8a3, 0xfde08a, 0x86efac][r], pad: 0.15 })), x = rowX(b, 0.08), q = new THREE.Group(), tot = x.at(-1) - x[0] + (b[0].w + b.at(-1).w) / 2; q.scale.setScalar(4.1 / tot); b.forEach((bb, i) => { bb.position.x = x[i]; q.add(bb); }); g.add(q); return { q, b };
    });
    set(g, INSIDE[6][0], INSIDE[6][1], t => R.forEach(({ q, b }, r) => {
      const t0 = T.slow - 0.1 + r * 0.85, mess = [1, 0.35, 0][r]; q.position.y = 4.1 - r * 1.15;
      b.forEach((bb, i) => { const k = t > t0 + i * 0.07 ? popIn(t, t0 + i * 0.07, 0.3) : 0; bb.rotation.z = (hash(r * 9 + i) - 0.5) * 0.7 * mess + Math.sin(t * 3 + i) * 0.03; bb.position.y = (hash(r * 5 + i * 3) - 0.5) * 0.5 * mess; face(bb, k); });
    }));
    mark('buzz', T.slow); mark('pop', T.slow + 0.8); mark('chime', T.slow + 1.7);
    icut(INSIDE[6][0], [-0.8, 4.4, 11.6], [0, 3.0, 0]); ishot(T.slow, 2.8, [0.6, 3.2, 11.2], [0, 2.8, 0]);
  }

  // ================================================================ inside 8: from text predictor to assistant
  {
    const g = grp(IN), U = { color: BLUE, ink: '#ffffff' }, A = { color: COL.teal, ink: '#06231f' }, HH = 0.58;
    const L = (b, side) => { b.sx = side === 'r' ? 2.2 - b.w / 2 : -2.2 + b.w / 2; g.add(b); return b; };
    const Q = L(textBlock('What is the capital of France', { h: HH, w: 4.1 }), 'r'); Q.sx = 0;
    const Qu = L(textBlock('What is the capital of France?', { h: HH, w: 3.7, ...U }), 'r');
    const cont = ['and what is it famous for?', 'What is the capital of Spain?', 'What is the capital of Italy?', 'What is the capital of Peru?'].map(s => L(textBlock(s, { h: HH, w: 4.1, color: 0xffd9a0 }), 'r')); cont.forEach(b => (b.sx = 0));
    const dots = L(textBlock('. . .', { h: HH, w: 1.3, ...A }), 'l'), ans = L(textBlock('Paris.', { h: HH, w: 1.7, ...A }), 'l'), ring = add(g, ringCallout(0.75));
    const tagU = add(g, textBlock('<user>', { h: 0.44, color: 0x1e3a8a, ink: '#dbeafe', d: 0.24 })), tagA = add(g, textBlock('<assistant>', { h: 0.44, color: 0x115e59, ink: '#ccfbf1', d: 0.24 }));
    const chat = [['How many people live there?', 1], ['About 2 million.', 0], ['Is it nice in spring?', 1], ['Yes, very!', 0]].map(([s, u]) => L(textBlock(s, { h: HH, w: Math.min(3.9, 0.75 + s.length * 0.125), ...(u ? U : A) }), u ? 'r' : 'l'));
    const NC = 44, cards = [BLUE, COL.teal].map(c => { const m = new THREE.InstancedMesh(new RoundedBoxGeometry(1.0, 0.24, 0.08, 2, 0.05), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.4 }), NC); m.frustumCulled = false; g.add(m); return m; });
    const scan = add(g, mesh(new RoundedBoxGeometry(4.5, 0.06, 0.12, 2, 0.02), new THREE.MeshBasicMaterial({ color: 0xffe27a, toneMapped: false }), 0, 0, 0.45)); scan.castShadow = false;
    const glow = add(g, new THREE.Mesh(new THREE.PlaneGeometry(4.5, 1), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.08, depthWrite: false }))); glow.position.z = 0.42;
    const Y = i => 4.95 - i * 0.68, t2 = T.every2;
    const CT = [t2 - 0.1, t2 + 1.35, t2 + 1.85, t2 + 3.55];            // new messages arrive
    const SC = [[t2 + 0.45, 0.8, 2], [t2 + 2.25, 1.2, 4]];              // full re-reads: start, duration, last row
    const contT = [T.carry - 0.1, T.more, T.more + 0.5, T.more + 0.95];
    const fallT = T.sp - 0.35;
    set(g, INSIDE[7][0], INSIDE[7][1], t => {
      const conv = E(t, t2 - 0.45, 0.5), toU = E(t, T.sp - 0.1, 0.4);
      face(Q, t > T.ask - 0.1 ? popIn(t, T.ask - 0.1, 0.4) * (toU < 0.5 ? 1 : 0) : 0); Q.position.set(0, 4.6, 0.1);
      face(Qu, toU >= 0.5 ? 1 + 0.12 * pulse(t, T.sp + 0.1, 0.05, 0, 0.25) : 0); Qu.position.set(lerp(0, Qu.sx, toU), lerp(4.15, Y(0), conv), 0.1);
      // no answer: the reply bubble stays empty, then the machine just continues the text
      const wait = within(t, T.notGet - 0.2, T.carry - 0.15); face(dots, wait ? popIn(t, T.notGet - 0.2, 0.3) : within(t, T.sp + 0.2, T.train + 1.6) ? popIn(t, T.sp + 0.2, 0.3) : 0); dots.position.set(dots.sx, t < T.sp ? 3.6 : 2.55, 0.1);
      face(ring, pulse(t, T.notGet + 0.5, 0.2, 1.1, 0.3)); ring.position.set(dots.sx, 3.6, 0.5);
      cont.forEach((b, i) => { const f = K(t, fallT + i * 0.05, 0.6); b.visible = t > contT[i] && f < 1; b.position.set((i % 2 ? 1 : -1) * f * 1.5, 3.92 - i * 0.68 - 7 * f * f, 0.1 + f * 2); b.rotation.z = f * (i % 2 ? -1 : 1); face(b, t > contT[i] && f < 1 ? popIn(t, contT[i], 0.3) : 0); });
      // speaker tags, training conversations, a real answer
      const tk = (t0, b, y, x) => { face(b, t > t0 ? popIn(t, t0, 0.35) * (1 - conv) : 0); b.position.set(x, y, 0.16); };
      tk(T.you - 0.1, tagU, 4.72, 2.2 - tagU.w / 2); tk(T.mach, tagA, 3.12, -2.2 + tagA.w / 2);
      cards.forEach((m, c) => { m.visible = within(t, T.train - 0.4, t2 - 0.1); if (!m.visible) return; for (let i = 0; i < NC; i++) { const k = ((t - T.train) * 0.42 + hash(i)) % 1, fade = Math.min(E(t, T.train - 0.4, 0.4), 1 - E(t, t2 - 0.5, 0.4)); o.position.set((hash(i * 3) - 0.5) * 7 + (c ? -0.18 : 0.18), -0.5 + k * 9 - c * 0.3, -2.2 - hash(i * 5) * 4); o.rotation.set(0, 0, 0); o.scale.setScalar(Math.max(0.001, fade)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; });
      const at0 = T.train + 1.6; face(ans, t > at0 ? popIn(t, at0, 0.35) : 0); ans.position.set(ans.sx, lerp(2.55, Y(1), conv), 0.1);
      // the whole chat is read again for every message
      chat.forEach((b, i) => { face(b, t > CT[i] ? popIn(t, CT[i], 0.3) : 0); b.position.set(b.sx, Y(i + 2), 0.1); });
      const s = SC.find(([a, d]) => within(t, a, a + d + 0.12)); scan.visible = glow.visible = !!s;
      if (s) { const k = easeIO(K(t, s[0], s[1])), top = Y(0) + 0.36, y = lerp(top, Y(s[2]) - 0.36, k); scan.position.y = y; glow.position.y = (top + y) / 2; glow.scale.y = Math.max(0.01, top - y); }
    });
    mark('pop', T.ask); mark('sink', T.notGet + 0.3); contT.forEach(c => mark('pop', c)); mark('buzz', T.more + 0.5); mark('whoosh', fallT); mark('click', T.you); mark('click', T.mach); mark('fast', T.train); mark('chime', T.train + 1.7); CT.forEach(c => mark('pop', c)); SC.forEach(s => mark('whoosh', s[0] + 0.2));
    icut(INSIDE[7][0], [-1.0, 4.6, 9.6], [0, 3.6, 0]); ishot(T.ask, 3.2, [0.6, 3.5, 11.2], [0, 3.1, 0]); ishot(T.sp - 0.2, 3.5, [-0.7, 3.7, 10.6], [0, 3.1, 0]); ishot(T.train, 3.0, [0.7, 3.3, 11.4], [0, 3.0, 0]); ishot(t2 - 0.3, 3.0, [-0.4, 3.4, 11.0], [0, 3.05, 0]);
  }

  // ================================================================ the question, and the end card
  {
    const g = grp(DUO), u2 = faceUnit(), ped = mesh(new THREE.CylinderGeometry(0.78, 0.86, 0.9, 48), M.darkMetal, 1.18, 0.45, 0); u2.position.set(1.18, 0.9, 0); u2.rotation.y = -0.5; u2.scale.setScalar(0.74); g.add(u2, ped);
    const qm = add(g, textBlock('?', { h: 1.1, w: 1.1, color: COL.amber, ink: '#2a1a00' })), yes = add(g, textBlock('Yes', { h: 0.72, color: COL.green, ink: '#06230f' })), no = add(g, textBlock('No', { h: 0.72, color: COL.red, ink: '#ffffff' }));
    const card = new THREE.Group(); card.add(mesh(new RoundedBoxGeometry(3.72, 2.16, 0.14, 3, 0.06), M.darkMetal, 0, 0, 0));
    const th = new THREE.Mesh(new THREE.PlaneGeometry(3.52, 1.98), new THREE.MeshBasicMaterial({ map: ctx.thumb, toneMapped: false })); th.position.z = 0.08; card.add(th);
    for (const s of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 10), M.metal, s * 1.2, -2, -0.08); l.rotation.z = s * 0.1; card.add(l); }
    g.add(card);
    const arrow = add(g, arrow3d(1.1)), full = add(g, textBlock('Full video', { h: 0.52, color: 0xffffff }));
    set(g, T.so - 0.3, 1e9, t => {
      u2.face(t, 'ok', 0, -0.9); u2.position.y = 0.9 + Math.sin(t * 1.8) * 0.02;
      const gone = 1 - E(t, T.want - 0.3, 0.4);
      face(qm, t > T.does ? popIn(t, T.does, 0.45) * gone : 0); qm.position.set(0, 3.95 + Math.sin(t * 2.2) * 0.08, 0.3); qm.rotation.y = Math.sin(t * 1.4) * 0.45;
      [yes, no].forEach((b, i) => { const t0 = T.tell - 0.05 + i * 0.35; face(b, t > t0 ? popIn(t, t0, 0.35) * gone : 0); b.position.set(i ? 1.45 : -1.45, 3.85 + Math.sin(t * 5 + i * Math.PI) * 0.1, 0.5); });
      const c0 = T.want - 0.1, d = dropY(t, c0, 9, 3.05, 0.5); card.visible = t > c0; card.position.set(0, d.y, 3); card.rotation.y = Math.sin(t * 0.8) * 0.04;
// Shorts has no clickable areas in the picture: the link is the "related video" line at the bottom left, so point there.
      const a0 = T.watch, k = t > a0 ? popIn(t, a0, 0.35) : 0, dn = E(t, WORDS.at(-1)[2] + 0.55, 0.6), bob = 0.09 * Math.sin(t * 6);
      face(arrow, k); arrow.rotation.z = Math.PI - 0.22; arrow.position.set(-0.98 - 0.22 * bob, 2.0 - 0.9 * dn - bob, 3.6);
      face(full, k); full.position.set(0.42, 1.36 - 0.5 * dn, 3.6);
    });
    mark('hum', T.so); mark('chime', T.does); mark('pop', T.tell); mark('pop', T.tell + 0.35); mark('drop', T.want + 0.4); mark('click', T.watch + 0.4); fx.dust.add(T.want + 0.4, DUO, 3, 1.2);
    cut(T.so - 0.3, [DUO - 2.4, 3.0, 11.8], [DUO, 1.95, 0]); shot(T.so - 0.2, 3.6, [DUO + 0.6, 2.5, 11.4], [DUO, 2.0, 0]); shot(T.want - 0.2, 1.1, [DUO, 3.1, 12.6], [DUO, 2.45, 3]); shot(T.want + 1.0, 6.5, [DUO + 0.5, 3.0, 12.0], [DUO, 2.45, 3]);
  }
  return t => ups.forEach(u => u(t));
}
