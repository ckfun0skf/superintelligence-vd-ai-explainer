// Beats 1–6 (0:00–0:54): one machine, one random number, nudging toward the right answer,
// more inputs, and the switch at the end.
import { THREE, RoundedBoxGeometry, M, COL, Label, numberBlock, ringCallout, arrow3d, dropY } from './world.js';
import { clamp, lerp, easeIO, easeOut, hash, p } from './engine.js';
import { track, pulse, popIn } from './timeline.js';

const UNIT = 0.45;          // height of one unit on the measuring pole
const POLE_X = 1.35, MARK_X = 0.72, BASE_Y = 0.3;
const vy = v => BASE_Y + v * UNIT;

function makeDial(r = 0.42) {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 48), new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.5, metalness: 0.3 }));
  face.rotation.x = Math.PI / 2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.1, 12, 48), M.amber);
  ring.position.z = 0.03;
  g.add(face, ring);
  for (let i = 0; i <= 12; i++) {
    const a = THREE.MathUtils.degToRad(-135 + i * 22.5);
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.025, i % 3 ? 0.06 : 0.11, 0.02), M.white);
    tick.position.set(Math.sin(a) * r * 0.78, Math.cos(a) * r * 0.78, 0.04);
    tick.rotation.z = -a;
    g.add(tick);
  }
  // red arc: how far the next nudge will turn the dial
  const arcMat = new THREE.MeshBasicMaterial({ color: COL.red, toneMapped: false, transparent: true, opacity: 0.85 });
  const arc = new THREE.Mesh(new THREE.RingGeometry(r * 0.52, r * 0.66, 48, 1, 0, 0.01), arcMat);
  arc.position.z = 0.045;
  g.add(arc);
  const needle = new THREE.Group();
  const nb = new THREE.Mesh(new THREE.BoxGeometry(0.05, r * 0.82, 0.03), M.amber);
  nb.position.y = r * 0.36;
  needle.add(nb);
  needle.position.z = 0.06;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16), M.amber);
  hub.rotation.x = Math.PI / 2; hub.position.z = 0.07;
  g.add(needle, hub);
  const glow = new THREE.Mesh(new THREE.TorusGeometry(r * 1.18, r * 0.07, 10, 48), new THREE.MeshBasicMaterial({ color: COL.green, toneMapped: false }));
  glow.visible = false;
  g.add(glow);
  const ang = v => THREE.MathUtils.degToRad(-135 + clamp(v / 4.5) * 270);
  return {
    g, needle, glow,
    set(v, extraTurns = 0) { needle.rotation.z = -ang(v) - extraTurns * Math.PI * 2; },
    arc(from, to, o) {
      arc.visible = o > 0.01 && Math.abs(to - from) > 0.01;
      if (!arc.visible) return;
      const a0 = ang(Math.min(from, to)), a1 = ang(Math.max(from, to));
      arc.geometry.dispose();
      arc.geometry = new THREE.RingGeometry(r * 0.52, r * 0.66, 48, 1, Math.PI / 2 - a1, a1 - a0);
      arcMat.opacity = 0.85 * o;
    },
  };
}

function makeFunnel() {
  const pts = [[0.12, 0], [0.12, 0.18], [0.16, 0.24], [0.46, 0.62], [0.5, 0.66], [0.47, 0.7], [0.43, 0.66], [0.1, 0.26], [0.08, 0]];
  const geo = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40);
  const m = new THREE.Mesh(geo, M.metal);
  m.castShadow = true;
  return m;
}

export function createMachine(ctx) {
  const { scene, cue, fx, mark } = ctx;
  const a = (s, after) => cue.at(s, after);
  const e = (s, after) => cue.end(s, after);
  const root = new THREE.Group();
  scene.add(root);

  // ---------------- times ----------------
  const T = {
    put: a('Put a number'), number: a('number into'), machine: a('a machine'),
    multiplies: a('multiplies it'), random: a('random number, and'), out: a('out comes'), answer: a('an answer'),
    but: a('But the answer'), wrong: a('wrong'), six: a('six'),
    nudge: a('So you nudge'), little: a('a little'),
    tryA: a('Try again'), closer: a('closer'),
    howBig: a('But how big'), hard: a('too hard'), fly: a('fly right past'), pastEnd: e('past the answer'),
    prop: a('in proportion'), bigMiss: a('a big miss'), bigNudge: a('big nudge'), near: a('A near miss'), tiny: a('tiny one'),
    thousand: a('Now do that'), congr: a('and congratulations'), single: e('single question'),
    real: a('But real questions'), clue: a('one clue'),
    more: a('more inputs'), own: a('its own random number, and'), addUp: a('add up the results'),
    simple: a('But a machine that only'), straight: a('draw straight lines'),
    sw: a('So you add a switch'), fires: a('It only fires'), bigEnough: a('big enough'),
    copy: a('Now copy that machine'),
  };
  ctx.T1 = T;

  // ---------------- the machine ----------------
  const mach = new THREE.Group();
  root.add(mach);
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.45, 1.3, 5, 0.16), M.darkMetal);
  body.position.y = 1.12; body.castShadow = true; body.receiveShadow = true;
  mach.add(body);
  const trim = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.12, 1.38, 3, 0.05), M.metal);
  trim.position.y = 1.86; trim.castShadow = true;
  mach.add(trim);
  const legs = [];
  for (const [x, z] of [[-0.62, -0.45], [0.62, -0.45], [-0.62, 0.45], [0.62, 0.45]]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.42, 12), M.metal);
    l.position.set(x, 0.21, z); l.castShadow = true; mach.add(l); legs.push(l);
  }
  const funnel = makeFunnel();
  funnel.position.y = 1.9;
  mach.add(funnel);
  const chute = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.3, 0.6, 3, 0.06), M.metal);
  chute.position.set(0.98, 0.62, 0); chute.castShadow = true;
  mach.add(chute);
  const dial = makeDial(0.42);
  dial.g.position.set(0, 1.22, 0.66);
  mach.add(dial.g);
  const readout = new Label({ w: 0.9, h: 0.32, color: '#ffd24a', bg: '#0e1318', size: 0.72 });
  readout.mesh.position.set(0, 0.62, 0.656);
  mach.add(readout.mesh);
  // "+" plate that lights up when the inputs are added together
  const plus = new Label({ w: 0.42, h: 0.42, color: '#ffd24a', size: 0.9, font: "Inter, Arial, sans-serif", weight: 900 });
  plus.set('+');
  plus.mesh.position.set(0, 1.62, 0.66);
  mach.add(plus.mesh);

  // four small dials + funnels for the "more inputs" machine
  const extra = [];
  const EX = [-1.2, -0.4, 0.4, 1.2];
  const W0 = [0.4, 1.3, 0.6, 2.2];  // random numbers each input lands on
  for (let i = 0; i < 4; i++) {
    const f = makeFunnel(); f.scale.setScalar(0.6);
    const d = makeDial(0.27);
    const r = new Label({ w: 0.66, h: 0.24, color: '#ffd24a', bg: '#0e1318', size: 0.72 });
    root.add(f, d.g, r.mesh);
    extra.push({ f, d, r });
  }

  // ---------------- measuring pole ----------------
  const pole = new THREE.Group();
  root.add(pole);
  const shaft = new THREE.Mesh(new RoundedBoxGeometry(0.2, 4.45, 0.2, 2, 0.04), M.white);
  shaft.position.set(POLE_X, 2.28, 0); shaft.castShadow = true;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.12, 32), M.metal);
  base.position.set(POLE_X, 0.06, 0); base.castShadow = true;
  pole.add(shaft, base);
  for (let v = 0; v <= 9; v++) {
    const tk = new THREE.Mesh(new THREE.BoxGeometry(v % 2 ? 0.1 : 0.18, 0.025, 0.05), M.black);
    tk.position.set(POLE_X + 0.12, vy(v), 0.06);
    pole.add(tk);
    if (v % 2 === 0 && v !== 6) {
      const lb = new Label({ w: 0.5, h: 0.34, color: '#10161c', size: 0.78 });
      lb.set(String(v));
      lb.mesh.position.set(POLE_X + 0.5, vy(v), 0.05);
      pole.add(lb.mesh);
    }
  }
  // target flag at 6
  const flag = new THREE.Group();
  const fpole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), M.metal);
  fpole.position.set(0, 0, 0);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42, 8, 4), new THREE.MeshStandardMaterial({ color: COL.green, side: THREE.DoubleSide, roughness: 0.6, emissive: 0x0b6b2c, emissiveIntensity: 0.3 }));
  cloth.position.set(0.33, 0.12, 0);
  const flagNum = new Label({ w: 0.5, h: 0.38, color: '#ffffff', size: 0.85 });
  flagNum.set('6');
  flagNum.mesh.position.set(0.33, 0.12, 0.01);
  flag.add(fpole, cloth, flagNum.mesh);
  root.add(flag);
  const clothBase = cloth.geometry.attributes.position.array.slice();

  // the answer marker (amber block that rides the pole) and the red gap bar
  const marker = numberBlock('0.8', { w: 0.95, h: 0.46, d: 0.42 });
  root.add(marker);
  const gap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1, 0.12), new THREE.MeshStandardMaterial({ color: COL.red, emissive: COL.red, emissiveIntensity: 0.5, transparent: true, opacity: 0.85 }));
  root.add(gap);

  // input blocks ("2") and clue blocks
  const inBlocks = Array.from({ length: 6 }, () => { const b = numberBlock('2', { w: 0.62, h: 0.5, d: 0.5, color: COL.white, ink: '#10161c' }); root.add(b); return b; });
  const clues = ['3', '1', '5'].map(s => { const b = numberBlock(s, { w: 0.62, h: 0.5, d: 0.5, color: COL.white, ink: '#10161c' }); root.add(b); return b; });
  const sumBlock = numberBlock('7.3', { w: 0.95, h: 0.5, d: 0.45 });
  root.add(sumBlock);

  // callouts
  const ring1 = ringCallout(0.62); root.add(ring1);
  const ring2 = ringCallout(0.62); root.add(ring2);
  const upArrow = arrow3d(0.9); root.add(upArrow);
  const counter = new Label({ w: 2.4, h: 0.6, color: '#10161c', bg: '#ffffffee', size: 0.6 });
  root.add(counter.mesh);

  // ---------------- straight-line panel and the switch ----------------
  const panel = new THREE.Group();
  root.add(panel);
  const board = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.08, 2.6, 2, 0.03), M.white);
  board.receiveShadow = true;
  panel.add(board);
  const dotGeo = new THREE.SphereGeometry(0.075, 16, 10);
  for (let i = 0; i < 46; i++) {
    const ang = hash(i * 3.3) * Math.PI * 2;
    const inner = i < 16;
    const rr = inner ? 0.15 + hash(i * 5.1) * 0.42 : 0.82 + hash(i * 7.9) * 0.35;
    const d = new THREE.Mesh(dotGeo, inner ? M.teal : M.amber);
    d.position.set(Math.cos(ang) * rr * 1.25, 0.1, Math.sin(ang) * rr * 0.95);
    d.castShadow = true;
    panel.add(d);
  }
  const laser = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: COL.red, toneMapped: false }));
  laser.position.y = 0.12;
  panel.add(laser);
  const xMark = new THREE.Group();
  for (const s of [1, -1]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 0.06), M.red);
    bar.rotation.z = s * Math.PI / 4; xMark.add(bar);
  }
  root.add(xMark);

  const sw = new THREE.Group();
  root.add(sw);
  const swBase = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.22, 0.5, 2, 0.05), M.metal);
  swBase.castShadow = true;
  const lever = new THREE.Group();
  const lv = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 10), M.metal);
  lv.position.y = 0.27;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), M.red);
  knob.position.y = 0.55;
  lever.add(lv, knob);
  lever.position.y = 0.1;
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), M.metal);
  stalk.position.set(0.22, 0.45, -0.1);
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffc21a, emissiveIntensity: 0, roughness: 0.2, transparent: true, opacity: 0.9 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), bulbMat);
  bulb.position.set(0.22, 0.9, -0.1);
  const bulbLight = new THREE.PointLight(0xffc21a, 0, 3);
  bulbLight.position.copy(bulb.position);
  sw.add(swBase, lever, stalk, bulb, bulbLight);
  const swBlock = numberBlock('1.2', { w: 0.8, h: 0.42, d: 0.4 });
  root.add(swBlock);

  // ---------------- values over time ----------------
  const weight = track([
    [0, 0.4], [T.tryA - 1.4, 0.7, 0.8],
    [T.hard, 4.2, 0.35], [T.pastEnd + 0.35, 0.7, 0.6],
    [T.bigNudge, 2.2, 0.7], [T.tiny, 2.8, 0.5],
    [T.thousand + 0.1, 3.4, 0.5], [T.thousand + 0.6, 2.85, 0.45], [T.thousand + 1.05, 3.08, 0.4], [T.thousand + 1.45, 2.97, 0.35], [T.congr - 0.05, 3.0, 0.25],
  ]);
  const output = track([
    [0, 0.8], [T.closer - 0.2, 1.4, 0.6],
    [T.fly, 8.4, 0.45], [T.pastEnd + 0.35, 1.4, 0.6],
    [T.bigNudge + 0.45, 4.4, 0.7], [T.tiny + 0.4, 5.6, 0.5],
    [T.thousand + 0.3, 6.8, 0.5], [T.thousand + 0.8, 5.7, 0.45], [T.thousand + 1.25, 6.15, 0.4], [T.thousand + 1.65, 5.94, 0.35], [T.congr, 6.0, 0.25],
  ]);
  const spinUntil = T.out - 0.15;
  mark('drop', T.put - 0.05 + 0.5);
  mark('dropSmall', T.number + 0.55);
  mark('ratchet', T.random - 0.3);
  mark('slide', T.out);
  mark('drop', T.but + 0.5);
  mark('chime', T.six);
  mark('click', T.little);
  mark('dropSmall', T.tryA + 0.45);
  mark('whoosh', T.closer - 0.2);
  mark('whoosh', T.fly);
  mark('buzz', T.fly + 0.45);
  mark('click', T.bigNudge);
  mark('click', T.tiny);
  mark('fast', T.thousand);
  mark('win', T.congr);
  mark('drop', T.clue + 0.1);
  mark('pop', T.more + 0.3);
  mark('ratchet', T.own);
  mark('slide', T.addUp + 0.4);
  mark('buzz', T.straight + 0.9);
  mark('drop', T.sw + 0.5);
  mark('click', T.bigEnough + 0.35);
  fx.dust.add(T.put + 0.5, -1.15, 0, 1.0);
  fx.dust.add(T.but + 0.5, POLE_X, 0, 0.5);
  fx.confetti.add(T.congr, -0.2, 2.2, 0.5, 1.1);

  // ---------------- camera ----------------
  ctx.shot(0, 0, [-0.3, 2.8, 10.8], [-0.4, 1.2, 0]);
  ctx.shot(T.put - 0.3, 3.0, [0.1, 3.1, 9.9], [0.1, 1.5, 0]);
  ctx.shot(T.nudge, 0.8, [-0.6, 1.9, 5.0], [-0.8, 0.85, 0]);
  ctx.shot(T.tryA - 0.2, 0.8, [0.3, 3.5, 11.6], [0.0, 1.6, 0]);
  ctx.shot(T.howBig, 1.0, [0.9, 3.6, 11.8], [0.0, 1.7, 0]);
  ctx.shot(T.prop, 1.2, [0.2, 3.4, 11.4], [0.0, 1.6, 0]);
  ctx.shot(T.thousand, 2.0, [2.8, 3.7, 11.2], [0.0, 1.6, 0]);
  ctx.shot(T.congr, 1.0, [-0.4, 3.2, 11.2], [0.0, 1.8, 0]);
  ctx.shot(T.real - 0.1, 1.0, [0, 3.4, 10.0], [0, 0.9, 0.6]);
  ctx.shot(T.more, 1.0, [0, 3.2, 10.2], [0, 1.0, 0]);
  ctx.shot(T.simple, 1.2, [0, 6.4, 8.8], [0, 0.3, 1.7]);
  ctx.shot(T.sw - 0.2, 1.0, [0.7, 3.2, 10.8], [0.7, 0.9, 0]);

  return t => {
    root.visible = t < T.copy + 1.2;
    if (!root.visible) return;
    const W = weight(t), O = output(t);

    // ---- machine: drops in, later widens for more inputs, then shrinks into a neuron
    const md = dropY(t, T.put - 0.05, 9, 0, 0.55);
    const widen = easeIO(clamp((t - T.more) / 0.6));
    const shrink = 1 - easeIO(clamp((t - T.copy) / 0.8));
    const mx = lerp(-1.15, 0, easeIO(clamp((t - T.real) / 0.8)));
    let shake = 0;
    for (const tk of [T.random - 0.2, T.tryA + 0.5, T.thousand + 0.2, T.thousand + 0.9, T.addUp + 0.2]) shake += pulse(t, tk, 0.05, 0.25, 0.1) * Math.sin(t * 70) * 0.02;
    mach.position.set(mx + shake, md.y, 0);
    mach.scale.set((1 + widen * 0.75) * shrink, md.squash * shrink, shrink);
    mach.visible = t >= T.put - 0.05 && shrink > 0.01;
    funnel.visible = dial.g.visible = readout.mesh.visible = widen < 0.02;
    plus.mesh.visible = widen > 0.5;
    plus.mesh.scale.set(1 / (1 + widen * 0.75), 1, 1);
    plus.mat.color.setScalar(1 + 1.5 * pulse(t, T.addUp, 0.15, 0.8, 0.5));

    // dial: spin on "random", then follow the weight track
    const spinK = clamp((t - T.random + 0.3) / (spinUntil - T.random + 0.3));
    const spinning = t > T.random - 0.3 && t < spinUntil;
    dial.set(W, spinning ? (1 - easeOut(spinK)) * 3 : 0);
    readout.set(spinning || t < T.random - 0.3 ? '×?' : '×' + W.toFixed(1), t >= T.congr ? '#4ade80' : null);
    dial.glow.visible = t >= T.congr && t < T.real;
    dial.glow.scale.setScalar(1 + 0.08 * Math.sin(t * 6));
    // red arc = size of the nudge (proportional to the miss)
    let arcO = 0, af = 0.7, at = 0.7;
    if (t >= T.prop && t < T.thousand) {
      arcO = 1;
      if (t < T.near) { af = 0.7; at = lerp(0.7, 2.2, clamp((t - T.prop) / 0.8)); } else { af = 2.2; at = 2.8; }
      if (t > T.bigNudge && t < T.near) af = W;
      if (t > T.tiny) af = W;
    }
    dial.arc(af, at, arcO);

    // ---- input blocks falling into the funnel
    const drops = [T.number - 0.15, T.tryA - 0.1, T.thousand + 0.05, T.thousand + 0.45, T.thousand + 0.85, T.thousand + 1.25];
    inBlocks.forEach((b, i) => {
      const t0 = drops[i], k = clamp((t - t0) / 0.7);
      b.visible = t >= t0 && k < 1 && widen < 0.02;
      if (!b.visible) return;
      const fy = mach.position.y + 2.45;
      b.position.set(mach.position.x, k < 0.75 ? lerp(8, fy, (k / 0.75) ** 2) : fy - (k - 0.75) * 2.4, 0);
      const s = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25 * 0.7;
      b.scale.setScalar(s);
      b.rotation.set(0, 0, (1 - k) * 0.6 * (i % 2 ? 1 : -1));
    });

    // ---- the pole (drops in on "But the answer is wrong"; sinks on "real questions")
    const pd = dropY(t, T.but, 9, 0, 0.5);
    const sink = easeIO(clamp((t - T.real) / 0.7));
    pole.position.y = pd.y - sink * 5;
    pole.visible = t >= T.but && sink < 1;
    // flag rises at "six"
    const fk = popIn(t, T.six - 0.1, 0.45);
    flag.visible = pole.visible && t >= T.six - 0.1;
    flag.position.set(POLE_X + 0.1, vy(6) + pole.position.y, 0.06);
    flag.scale.setScalar(fk);
    const cp = cloth.geometry.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const x0 = clothBase[i * 3];
      cp.array[i * 3 + 2] = Math.sin(x0 * 6 + t * 5) * 0.04 * (x0 + 0.31);
    }
    cp.needsUpdate = true;

    // ---- answer marker: rolls out of the chute, rides the pole
    const outK = clamp((t - T.out) / 0.8);
    marker.visible = t >= T.out && sink < 1;
    if (marker.visible) {
      const onPole = clamp((t - T.wrong + 0.35) / 0.4);
      const startX = mach.position.x + 1.05;
      const x = lerp(startX, MARK_X, easeOut(outK));
      const yFloor = 0.25 + (1 - easeOut(outK)) * 0.4;
      const y = lerp(yFloor, vy(O), easeIO(onPole)) + pole.position.y * (t > T.real ? 1 : 0);
      marker.position.set(x, y, 0.1);
      marker.rotation.z = (1 - easeOut(outK)) * -1.2;
      const green = t >= T.congr;
      const over = O > 6.05 ? 1 : 0;
      marker.userData.box.material.color.set(green ? COL.green : over ? COL.red : COL.amber);
      marker.userData.lab.set(O.toFixed(1));
    }
    // gap bar between the answer and the target
    const gapOn = t >= T.six + 0.3 && t < T.congr && marker.visible;
    gap.visible = gapOn && Math.abs(6 - O) > 0.12;
    if (gap.visible) {
      const y0 = vy(Math.min(O, 6)), y1 = vy(Math.max(O, 6));
      const glowK = 0.5 + 0.5 * Math.sin(t * 9) * (t > T.howBig && t < T.hard ? 1 : 0.3);
      gap.position.set(POLE_X - 0.2, (y0 + y1) / 2 + pole.position.y, 0.08);
      gap.scale.set(1 + glowK * 0.5, Math.max(0.01, y1 - y0 - 0.25), 1 + glowK * 0.5);
    }

    // ---- red ring callouts
    const r1 = t >= T.wrong - 0.1 && t < T.six ? pulse(t, T.wrong - 0.1, 0.2, 1.5, 0.3)
      : t >= T.howBig && t < T.hard ? pulse(t, T.howBig + 0.4, 0.2, 1.4, 0.3)
        : 0;
    ring1.visible = r1 > 0.01;
    if (ring1.visible) {
      if (t < T.six) ring1.position.set(MARK_X, vy(0.8), 0.45);
      else if (t < T.hard) ring1.position.set(mach.position.x, 1.22, 0.85);
      else ring1.position.set(0, 0.8, 1.9);
      ring1.scale.setScalar((t > T.clue - 0.2 ? 2.3 : 1) * (0.8 + 0.2 * r1) * (1 + 0.04 * Math.sin(t * 8)));
      ring1.lookAt(ctx.camera.position);
    }
    // ring on the overshoot
    const r2 = pulse(t, T.fly + 0.35, 0.15, 0.9, 0.3);
    ring2.visible = r2 > 0.01;
    if (ring2.visible) { ring2.position.set(MARK_X, vy(8.4), 0.45); ring2.scale.setScalar(0.85 + 0.15 * r2); ring2.lookAt(ctx.camera.position); }

    // ---- up arrow beside the dial while nudging
    const ua = Math.max(pulse(t, T.nudge + 0.2, 0.25, 2.0, 0.3), pulse(t, T.hard - 0.15, 0.15, 1.0, 0.3));
    upArrow.visible = ua > 0.01;
    if (upArrow.visible) {
      const big = t > T.hard - 0.3 ? 1.8 : 1;
      upArrow.position.set(mach.position.x + 0.75, 0.75 + Math.sin(t * 7) * 0.05, 0.9);
      upArrow.scale.set(ua, ua * big * 0.75, ua);
    }

    // ---- try counter during the time-lapse
    const ck = clamp((t - T.thousand - 0.1) / 1.9);
    counter.mesh.visible = t > T.thousand && t < T.congr + 0.25;
    if (counter.mesh.visible) {
      counter.set('TRY ' + Math.max(1, Math.round(easeIO(ck) ** 1.6 * 1000)).toLocaleString('en-US'));
      counter.mesh.position.set(-1.15, 3.55, 0.2);
      counter.mesh.scale.setScalar(popIn(t, T.thousand, 0.3));
    }

    // ---- clue blocks: drop in front, then jump into the new funnels
    clues.forEach((b, i) => {
      const t0 = T.clue - 0.35 + i * 0.12;
      const d = dropY(t, t0, 8, 0.25, 0.5);
      const hop = clamp((t - T.addUp + 0.5 - i * 0.08) / 0.6);
      b.visible = t >= t0 && hop < 1 && t < T.simple;
      if (!b.visible) return;
      const fx0 = [-1.3, 0, 1.3][i], fz0 = 1.9;
      const tx = EX[i + 1] * (1), ty = 3.0;
      b.position.set(lerp(fx0, tx, hop), lerp(d.y, ty, hop) + Math.sin(hop * Math.PI) * 1.2, lerp(fz0, 0, hop));
      b.scale.setScalar(hop > 0.8 ? 1 - (hop - 0.8) * 4 : 1);
    });
    // the extra funnels + dials (shown on the wide machine)
    extra.forEach((x, i) => {
      const t0 = T.more + 0.15 + i * 0.1;
      const s = popIn(t, t0, 0.35) * shrink;
      const on = t >= t0 && widen > 0.02 && shrink > 0.01;
      x.f.visible = x.d.g.visible = x.r.mesh.visible = on;
      if (!on) return;
      x.f.position.set(EX[i], mach.position.y + 1.9, 0); x.f.scale.setScalar(0.6 * s);
      x.d.g.position.set(EX[i], mach.position.y + 1.3, 0.66); x.d.g.scale.setScalar(s);
      x.r.mesh.position.set(EX[i], mach.position.y + 0.85, 0.66); x.r.mesh.scale.setScalar(s);
      const sp = t > T.own - 0.2 + i * 0.12 && t < T.own + 1.1 + i * 0.12;
      const k = clamp((t - (T.own - 0.2 + i * 0.12)) / 1.3);
      x.d.set(W0[i], sp ? (1 - easeOut(k)) * 2 : 0);
      x.r.set(t < T.own - 0.2 || sp ? '×?' : '×' + W0[i].toFixed(1));
    });
    // the sum comes out
    const sk = clamp((t - T.addUp - 0.35) / 0.7);
    sumBlock.visible = t > T.addUp + 0.35 && t < T.simple + 0.2;
    if (sumBlock.visible) {
      sumBlock.position.set(lerp(1.95, 2.6, easeOut(sk)), lerp(0.62, 0.26, easeOut(sk)), 0.6);
      sumBlock.rotation.z = (1 - easeOut(sk)) * -0.8;
    }

    // ---- straight lines can't separate the dots
    const pk = easeIO(clamp((t - T.simple + 0.2) / 0.7)) * (1 - easeIO(clamp((t - T.sw) / 0.6)));
    panel.visible = pk > 0.01;
    if (panel.visible) {
      panel.position.set(0, 0.04, 2.7);
      panel.scale.setScalar(pk);
      const lk = t - T.straight + 0.2;
      laser.visible = lk > 0;
      laser.rotation.y = 0.9 * Math.sin(lk * 1.6) + 0.2;
      laser.position.z = 0.55 * Math.sin(lk * 1.1 + 1);
    }
    const xm = pulse(t, T.straight + 0.9, 0.15, 0.9, 0.3);
    xMark.visible = xm > 0.01;
    if (xMark.visible) { xMark.position.set(0, 1.0, 2.7); xMark.scale.setScalar(xm); xMark.lookAt(ctx.camera.position); }

    // ---- the switch: drops onto the chute; small total stays off, big total flips it
    const sd = dropY(t, T.sw, 8, 0, 0.5);
    sw.visible = t >= T.sw && shrink > 0.01;
    sw.position.set(2.6, sd.y + 0.11, 0.55);
    sw.scale.setScalar(shrink);
    const flip = easeOut(clamp((t - T.bigEnough - 0.35) / 0.25));
    lever.rotation.z = lerp(0.7, -0.7, flip);
    const lit = flip * (1 + 0.15 * Math.sin(t * 10));
    bulbMat.emissiveIntensity = 2.2 * lit;
    bulbLight.intensity = 3 * lit;
    // the small total then the big total roll into the switch
    const b1 = clamp((t - T.fires) / 0.7), b2 = clamp((t - T.bigEnough) / 0.5);
    swBlock.visible = t > T.fires && t < T.copy && shrink > 0.01;
    if (swBlock.visible) {
      const big = t > T.bigEnough;
      swBlock.userData.lab.set(big ? '7.3' : '1.2');
      const k = big ? b2 : b1;
      swBlock.position.set(lerp(1.85, 2.2, easeOut(k)), 0.26, 0.55); swBlock.scale.setScalar(big && b2 > 0.7 ? 1 - (b2 - 0.7) * 3 : 1);
      swBlock.userData.box.material.color.set(big ? COL.amber : 0xd6d3c4);
    }
    sumBlock.visible = sumBlock.visible && t < T.fires;
  };
}
