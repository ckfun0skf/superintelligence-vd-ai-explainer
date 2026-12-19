// Beats 7–10 (0:54–1:41): copies stacked into layers → a neural network; only a score → many networks;
// keep the best, copy and mutate; lucky winners → average over rounds; generations; neuroevolution.
import { THREE, RoundedBoxGeometry, M, COL, Label, ringCallout, dropY } from './world.js';
import { clamp, lerp, easeIO, easeOut, hash } from './engine.js';
import { pulse, popIn } from './timeline.js';
import { NetSet, TINT, weightW } from './netset.js';

const COLS = [-1.95, -0.65, 0.65, 1.95], ROWS = [-2.6, -0.9, 0.8, 2.5];
const GRID = [];
for (const z of ROWS) for (const x of COLS) GRID.push([x, z]);
const W0 = 5;          // the first generation's best network
const LUCKY = 9;       // the lucky one in the second run
const W1 = 13;         // best average over rounds (front row: the camera dives into its screen)

export function createNetwork(ctx) {
  const { scene, cue, fx, mark } = ctx;
  const a = (s, after) => cue.at(s, after);
  const e = (s, after) => cue.end(s, after);
  const T = {
    copy: a('Now copy that machine'), stack: a('Stack the copies'), wire: a('wire every layer'),
    hundreds: a('Hundreds of random'), nn: a('Congratulations. You\'ve just built a neural'),
    problem: a("But there's another"), rightAns: a('the right answer.', 60), score: a('What if all'), scoreW: a('a score?'),
    lots: a('So you build lots'), task: a('try the same task'),
    terrible: a('Most of them'), best: a('Keep the best'), copyIt: a('Copy it'), change: a('change a few'), runAgain: a('run them all again'),
    lucky: a('But maybe the best'), rounds: a('plays a few rounds'), avg: a('best average'),
    gens: a('Generation after generation'), climbs: a('score climbs'), evo: a('Congratulations. You\'ve just built a network'), neuro: a('This is called'),
    taskQ: a('So what was the task'), snake: a('Snake.', 100),
  };
  T.flash = T.snake + 0.05;
  ctx.T2 = T;
  const root = new THREE.Group();
  scene.add(root);

  // ---------------- one big network ----------------
  const big = new NetSet(scene, [4, 6, 6, 3], { dx: 0.7, dy: 1.2, r: 0.2, edgeR: 0.045, count: 1 });
  const seed = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), M.teal);
  seed.castShadow = true;
  root.add(seed);

  // flag (the right answer) and the score counter
  const flag = new THREE.Group();
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 10), M.metal);
  fp.position.y = 1.3;
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6, 8, 4), new THREE.MeshStandardMaterial({ color: COL.green, side: THREE.DoubleSide, emissive: 0x0b6b2c, emissiveIntensity: 0.3 }));
  cloth.position.set(0.47, 2.25, 0);
  const fl = new Label({ w: 0.7, h: 0.5, color: '#fff', size: 0.85 }); fl.set('6'); fl.mesh.position.set(0.47, 2.25, 0.01);
  flag.add(fp, cloth, fl.mesh);
  root.add(flag);
  const fring = ringCallout(0.75); root.add(fring);
  const scoreBox = new THREE.Group();
  const sb = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.05, 0.5, 4, 0.1), M.darkMetal);
  sb.castShadow = true;
  const sbLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 10), M.metal);
  sbLeg.position.y = -1.3;
  const sbTitle = new Label({ w: 1.4, h: 0.28, color: '#8fa6b4', size: 0.7, font: "Inter, Arial, sans-serif" }); sbTitle.set('SCORE');
  sbTitle.mesh.position.set(0, 0.3, 0.26);
  const sbNum = new Label({ w: 1.5, h: 0.55, color: '#ffd24a', size: 0.85 });
  sbNum.mesh.position.set(0, -0.12, 0.26);
  scoreBox.add(sb, sbLeg, sbTitle.mesh, sbNum.mesh);
  root.add(scoreBox);

  // ---------------- the population ----------------
  const pop = new NetSet(scene, [3, 4, 3], { dx: 0.3, dy: 0.42, r: 0.075, edgeR: 0.02, count: 16 });
  const parts = GRID.map(([x, z], i) => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.08, 28), M.metal);
    base.position.y = 0.04; base.receiveShadow = true; base.castShadow = true;
    const screen = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.5, 0.08, 2, 0.03), M.black);
    screen.position.set(0, 0.3, 0.62); screen.rotation.x = -0.5; screen.castShadow = true;
    const coverMat = new THREE.MeshStandardMaterial({ color: i % 2 ? 0xe9e4d8 : 0xdcd5c6, roughness: 0.9, side: THREE.DoubleSide });
    const cover = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.64, 6, 4), coverMat);
    cover.position.set(0, 0.32, 0.675); cover.rotation.x = -0.5;
    const cvBase = cover.geometry.attributes.position.array.slice();
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1, 0.14), new THREE.MeshStandardMaterial({ color: COL.amber, emissive: 0x6b4200, emissiveIntensity: 0.3, roughness: 0.4 }));
    bar.castShadow = true;
    const rounds = [0, 1, 2].map(() => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1, 0.07), bar.material.clone()); b.castShadow = true; g.add(b); return b; });
    g.add(base, screen, cover, bar);
    root.add(g);
    return { g, cover, cvBase, bar, rounds, x, z };
  });
  // the winner's screen shows a tiny Snake game (seen only at the reveal)
  const scrTex = snakeScreenTexture();
  const scrFace = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.42), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }));
  scrFace.position.set(0, 0.305, 0.665); scrFace.rotation.x = -0.5;
  parts[W1].g.add(scrFace);
  const ring = ringCallout(0.75); root.add(ring);

  // a die for "just lucky"
  const die = new THREE.Group();
  const dieBox = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.42, 0.42, 3, 0.07), M.red);
  dieBox.castShadow = true;
  die.add(dieBox);
  const pip = new THREE.SphereGeometry(0.035, 10, 8);
  const PIPS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]]];
  const FACES = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
  FACES.forEach((n, fi) => PIPS[fi].forEach(([u, v]) => {
    const m = new THREE.Mesh(pip, M.white);
    const nn = new THREE.Vector3(...n), uu = Math.abs(n[1]) ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), vv = new THREE.Vector3().crossVectors(nn, uu);
    m.position.copy(nn.multiplyScalar(0.212)).addScaledVector(uu, u * 0.11).addScaledVector(vv, v * 0.11);
    die.add(m);
  }));
  root.add(die);

  // chart of the best score per generation
  const chart = new THREE.Group();
  const panel = new THREE.Mesh(new RoundedBoxGeometry(5.4, 3.0, 0.12, 3, 0.06), M.white);
  panel.castShadow = true; panel.receiveShadow = true;
  const cCan = document.createElement('canvas'); cCan.width = 1080; cCan.height = 600;
  const cTex = new THREE.CanvasTexture(cCan); cTex.colorSpace = THREE.SRGBColorSpace; cTex.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.8), new THREE.MeshBasicMaterial({ map: cTex, toneMapped: false }));
  face.position.z = 0.065;
  const legs = [-2.2, 2.2].map(x => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 10), M.metal); l.position.set(x, -2.1, 0); return l; });
  chart.add(panel, face, ...legs);
  root.add(chart);
  let chartKey = '';
  const CURVE = g => 0.12 + 0.82 * (1 - Math.exp(-g / 9)) + 0.03 * Math.sin(g * 1.7) * (1 - g / 30);
  function drawChart(prog, gen) {
    const key = prog.toFixed(3) + '|' + gen;
    if (key === chartKey) return;
    chartKey = key;
    const x = cCan.getContext('2d');
    x.fillStyle = '#f7f8fa'; x.fillRect(0, 0, 1080, 600);
    const L = 120, R = 1040, Tp = 110, B = 530;
    x.strokeStyle = '#c9d1d8'; x.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { const y = B - (B - Tp) * i / 4; x.beginPath(); x.moveTo(L, y); x.lineTo(R, y); x.stroke(); }
    x.strokeStyle = '#10161c'; x.lineWidth = 6; x.beginPath(); x.moveTo(L, Tp - 10); x.lineTo(L, B); x.lineTo(R + 10, B); x.stroke();
    x.font = "800 52px 'JetBrains Mono', monospace"; x.fillStyle = '#10161c'; x.textBaseline = 'middle';
    x.fillText('GEN ' + gen, L, 60);
    x.font = "700 34px Inter, Arial, sans-serif"; x.fillStyle = '#5b6b78'; x.textAlign = 'right';
    x.fillText('BEST SCORE', R, 60); x.textAlign = 'left';
    const n = Math.max(1, Math.round(prog * 29));
    x.strokeStyle = '#0f9f8f'; x.lineWidth = 12; x.lineJoin = 'round'; x.lineCap = 'round';
    x.beginPath();
    for (let g = 0; g <= n; g++) { const px = L + (R - L) * g / 29, py = B - (B - Tp) * CURVE(g); g ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
    const px = L + (R - L) * n / 29, py = B - (B - Tp) * CURVE(n);
    x.fillStyle = '#f5b301'; x.beginPath(); x.arc(px, py, 18, 0, Math.PI * 2); x.fill();
    cTex.needsUpdate = true;
  }

  // ---------------- scores ----------------
  const s0 = c => (c === W0 ? 0.72 : 0.05 + 0.2 * hash(c * 7.1));
  const s1 = c => (c === LUCKY ? 0.95 : c === W1 ? 0.8 : 0.36 + 0.36 * hash(c * 3.3 + 1));
  const rnd = (c, k) => (c === LUCKY ? [0.95, 0.3, 0.36][k] : c === W1 ? [0.8, 0.76, 0.82][k] : clamp(s1(c) + (hash(c * 9 + k * 5) - 0.5) * 0.4, 0.08, 0.86));
  const avg = c => (rnd(c, 0) + rnd(c, 1) + rnd(c, 2)) / 3;
  const sG = (c, g) => clamp(CURVE(g) * (0.75 + 0.25 * hash(c * 5.7 + g)), 0.05, 1);

  // ---------------- sounds, confetti, camera ----------------
  mark('pop', T.copy + 0.6);
  [0, 1, 2, 3].forEach(l => mark('dropSmall', T.stack + 0.3 * l + 0.5));
  [0, 1, 2].forEach(l => mark('click', T.wire + 0.35 * l + 0.4));
  mark('hum', T.hundreds);
  mark('win', T.nn);
  mark('sink', T.rightAns + 0.4);
  mark('drop', T.score + 0.5);
  mark('stamp', T.lots + 0.3);
  mark('buzz', T.terrible + 0.3);
  mark('sink', T.best + 0.1);
  mark('stamp', T.copyIt + 0.1);
  mark('zap', T.change + 0.2);
  mark('dice', T.lucky + 0.4);
  mark('whoosh', T.avg);
  mark('fast', T.gens);
  mark('win', T.evo);
  mark('whoosh', T.taskQ + 0.5);
  fx.confetti.add(T.nn, 0, 2.6, 0.6, 1.2);
  fx.confetti.add(T.evo, 0, 2.0, 0, 1.8);
  fx.dust.add(T.score + 0.5, 2.6, 0, 0.5);

  ctx.shot(T.copy, 0.9, [0, 2.9, 9.4], [0, 1.2, 0]);
  ctx.shot(T.stack + 0.2, 1.4, [0, 3.6, 11.0], [0, 2.5, 0]);
  ctx.shot(T.hundreds, 3.0, [3.2, 3.9, 10.0], [0, 2.5, 0]);
  ctx.shot(T.nn, 2.6, [-2.8, 3.3, 9.6], [0, 2.4, 0]);
  ctx.shot(T.problem, 1.2, [0.1, 3.6, 12.6], [0.1, 2.2, 0]);
  ctx.shot(T.lots + 0.2, 1.6, [0, 12.4, 7.4], [0, 0, -0.3]);
  ctx.shot(T.best, 1.0, [0, 5.0, 6.6], [0, 1.0, 0]);
  ctx.shot(T.copyIt + 0.2, 1.0, [0, 12.4, 7.4], [0, 0, -0.3]);
  const L = GRID[LUCKY];
  ctx.shot(T.lucky, 0.9, [L[0] + 0.4, 3.6, L[1] + 5.4], [L[0] + 0.5, 0.7, L[1]]);
  ctx.shot(T.rounds, 1.0, [0, 12.4, 7.4], [0, 0, -0.3]);
  ctx.shot(T.gens, 1.2, [0, 8.4, 10.6], [0, 0.9, -1.6]);
  ctx.shot(T.evo, 4.5, [3.4, 7.2, 9.6], [0, 0.8, -1.4]);
  const S = GRID[W1];
  ctx.shot(T.taskQ, 1.4, [S[0], 1.9, S[1] + 2.6], [S[0], 0.3, S[1] + 0.6]);
  ctx.shot(T.snake - 0.5, 0.6, [S[0], 0.62, S[1] + 1.25], [S[0], 0.28, S[1] + 0.66]);

  const bigState = { x: 0, y: 0.9, z: 0, s: 1, visible: true };
  const popStates = GRID.map(() => ({ x: 0, y: 0, z: 0, s: 1, visible: false }));
  const edgesN = pop.edges.length;
  const mutated = (c, e) => hash(c * 13.1 + e * 7.7) < 3 / edgesN;

  return t => {
    const on = t >= T.copy && t < T.flash;
    root.visible = on;
    big.setVisible(on && t < T.lots + 1.2);
    pop.setVisible(on && t >= T.lots - 0.2);
    if (!on) return;

    // ---- seed sphere (the shrunken machine), then the rows drop in, then wires grow
    const sp = popIn(t, T.copy + 0.5, 0.35);
    seed.visible = t > T.copy + 0.5 && t < T.stack + 0.55;
    seed.position.set(0, lerp(1.1, 0.9, clamp((t - T.stack) / 0.5)), 0);
    seed.scale.setScalar(sp);
    const toPop = easeIO(clamp((t - T.lots - 0.2) / 0.9));
    Object.assign(bigState, {
      visible: true, x: lerp(0, -0.75, easeIO(clamp((t - T.problem) / 0.8))) * (1 - toPop), y: 0.9 * (1 - toPop), z: 0, s: (1 - 0.15 * easeIO(clamp((t - T.problem) / 0.8))) * (1 - 0.75 * toPop),
      nodeK: l => clamp((t - (T.stack + 0.3 * l)) / 0.5),
      edgeK: l => clamp((t - (T.wire + 0.35 * l)) / 0.45),
      w: ee => lerp(1, weightW(1, ee), clamp((t - T.hundreds) / 0.8)),
      pulse: ee => (t > T.hundreds && t < T.lots && hash(ee * 3.9) < 0.4 ? ((t * 0.9 + hash(ee * 1.7)) % 1) : -1),
    });
    big.nodeMat.emissiveIntensity = 0.3 + 0.9 * pulse(t, T.nn, 0.3, 1.6, 0.8);
    big.update([bigState]);

    // ---- flag → sinks; score counter drops in
    const fpop = popIn(t, T.problem + 0.4, 0.4);
    const fsink = easeIO(clamp((t - T.rightAns - 0.4) / 0.8));
    flag.visible = t > T.problem + 0.4 && fsink < 1;
    flag.position.set(1.55, -fsink * 3, 0);
    flag.scale.setScalar(fpop);
    const fr = pulse(t, T.rightAns - 0.2, 0.2, 1.2, 0.3);
    fring.visible = fr > 0.01;
    if (fring.visible) { fring.position.set(2.0, 2.25, 0.2); fring.scale.setScalar(0.85 + 0.15 * fr); fring.lookAt(ctx.camera.position); }
    const sd = dropY(t, T.score, 9, 2.2, 0.5);
    scoreBox.visible = t > T.score && t < T.lots + 0.8;
    scoreBox.position.set(1.85, sd.y, 0);
    scoreBox.scale.setScalar(1 - easeIO(clamp((t - T.lots) / 0.6)));
    sbNum.set(String(Math.round(137 * easeOut(clamp((t - T.scoreW) / 1.0)))).padStart(3, '0'));

    // ---- the population
    const gen = t < T.copyIt ? 0 : t < T.gens ? 1 : 1 + Math.round(29 * easeIO(clamp((t - T.gens) / 3.2)));
    parts.forEach((P, c) => {
      const [gx, gz] = GRID[c];
      const appear = popIn(t, T.lots + 0.35 + c * 0.04, 0.4);
      const isW0 = c === W0;
      // keep the best: the others sink, the winner moves to the centre; then copies fly back out
      const sinkK = isW0 ? 0 : easeIO(clamp((t - T.best - 0.1) / 0.6));
      const back = easeIO(clamp((t - T.copyIt - 0.1 - c * 0.03) / 0.6));
      const toC = isW0 ? easeIO(clamp((t - T.best - 0.2) / 0.7)) : 0;
      let x = gx, z = gz, y = 0, s = 1;
      if (t >= T.best && t < T.copyIt + 0.1) { x = lerp(gx, 0, toC); z = lerp(gz, 0.4, toC); y = -sinkK * 1.6 + toC * 0.6; s = 1 + toC * 0.35; }
      else if (t >= T.copyIt + 0.1) { x = lerp(0, gx, back); z = lerp(0.4, gz, back); y = 0; s = lerp(0.5, 1, back); }
      const visible = t > T.lots + 0.35 + c * 0.04 && (t < T.best || isW0 || t > T.copyIt + 0.1) && (t > T.copyIt + 0.1 || sinkK < 1);
      P.g.visible = visible;
      P.g.position.set(x, y, z);
      P.g.scale.setScalar(appear * s);
      const st = popStates[c];
      const genSeed = t < T.copyIt ? c + 1 : t < T.gens ? 100 + W0 : 200 + gen * 17 + c;
      const mut = t > T.change ? clamp((t - T.change - c * 0.04) / 0.3) : 0;
      Object.assign(st, {
        visible, x, y: y + 0.22 * appear * s, z: z - 0.1, s: appear * s,
        w: ee => (t < T.copyIt ? weightW(c + 1, ee) : t < T.gens ? weightW(1 + W0, ee) * (mutated(c, ee) ? lerp(1, 0.3 + 2 * hash(c + ee), mut) : 1) : weightW(genSeed, ee)),
        tint: ee => [TINT.red, t > T.change && t < T.runAgain + 0.8 && mutated(c, ee) ? mut * (0.6 + 0.4 * Math.sin(t * 14)) : 0],
        pulse: ee => (t > T.evo && t < T.taskQ && hash(ee * 2.3 + c) < 0.35 ? ((t * 1.2 + hash(ee + c * 3)) % 1) : -1),
      });
      // cloth flutter (and the winner's cloth flies off at the reveal)
      const cp = P.cover.geometry.attributes.position;
      for (let i = 0; i < cp.count; i++) cp.array[i * 3 + 2] = P.cvBase[i * 3 + 2] + Math.sin(P.cvBase[i * 3] * 9 + t * 4 + c) * 0.012;
      cp.needsUpdate = true;
      const off = c === W1 ? easeIO(clamp((t - T.taskQ - 0.2) / 0.7)) : 0;
      P.cover.position.set(off * 0.4, 0.32 + off * 1.6, 0.675 + off * 0.6);
      P.cover.rotation.set(-0.5 - off * 2.2, off * 1.4, off * 0.8);
      P.cover.visible = off < 0.98;

      // score bar
      let target = 0, t0 = T.task, gr = 1.4 + hash(c * 2.2) * 1.4;
      if (t < T.copyIt) target = s0(c);
      else if (t < T.gens) { target = s1(c); t0 = T.runAgain; }
      else { target = sG(c, gen); t0 = T.gens; gr = 0.3; }
      if (t >= T.avg && t < T.gens) target = avg(c);
      const h = 1.5 * target * easeOut(clamp((t - t0) / gr)) + 0.02;
      const bad = t > T.terrible && t < T.best && c !== W0 ? clamp((t - T.terrible) / 0.4) : 0;
      P.bar.material.color.set(bad ? COL.red : COL.amber).lerp(new THREE.Color(COL.amber), 1 - bad);
      const roundsOn = t > T.rounds && t < T.avg + 0.6;
      const merge = easeIO(clamp((t - T.avg) / 0.6));
      P.bar.visible = !roundsOn || merge >= 1;
      P.bar.scale.set(1, h, 1);
      P.bar.position.set(0.62, h / 2 + 0.08, 0);
      P.rounds.forEach((rb, k) => {
        rb.visible = roundsOn && merge < 1;
        const hr = 1.5 * lerp(rnd(c, k), avg(c), merge) * easeOut(clamp((t - T.rounds - k * 0.25) / 0.6)) + 0.02;
        rb.scale.set(1, hr, 1);
        rb.position.set(0.62 + lerp((k - 1) * 0.1, 0, merge), hr / 2 + 0.08, 0);
      });
    });
    pop.update(popStates);

    // ---- red ring: the winner (gen 0), the lucky spike, then the best average
    let rk = 0, rp = null, rs = 1;
    if (t > T.best && t < T.copyIt + 0.1) { rk = pulse(t, T.best + 0.3, 0.2, 2.2, 0.3); rp = [0, 1.0, 0.6]; rs = 1.25; }
    else if (t > T.lucky && t < T.rounds) { rk = pulse(t, T.lucky + 0.2, 0.2, 1.6, 0.3); const [x, z] = GRID[LUCKY]; rp = [x + 0.62, 1.5, z + 0.15]; rs = 0.55; }
    else if (t > T.avg && t < T.gens) { rk = pulse(t, T.avg + 0.4, 0.2, 1.2, 0.3); const [x, z] = GRID[W1]; rp = [x + 0.3, 0.6, z + 0.1]; rs = 1.2; }
    ring.visible = rk > 0.01;
    if (ring.visible) { ring.position.set(...rp); ring.scale.setScalar(rs * (0.85 + 0.15 * rk)); ring.lookAt(ctx.camera.position); }

    // ---- die tumbles past the lucky bar
    const dk = clamp((t - T.lucky - 0.3) / 1.4);
    die.visible = dk > 0 && dk < 1;
    if (die.visible) {
      const [x, z] = GRID[LUCKY];
      die.position.set(x - 1.4 + dk * 3.2, 0.21 + Math.abs(Math.sin(dk * Math.PI * 3)) * 0.5 * (1 - dk), z + 0.9);
      die.rotation.set(dk * 9, dk * 4, dk * 7);
    }

    // ---- chart rises out of the floor behind the grid
    const ck = easeOut(clamp((t - T.gens + 0.3) / 0.7));
    chart.visible = t > T.gens - 0.3;
    chart.position.set(0, -1.6 + ck * 3.6, -4.3);
    drawChart(clamp((t - T.gens) / 3.2), gen < 1 ? 1 : gen);
  };
}

function snakeScreenTexture() {
  const c = document.createElement('canvas'); c.width = 420; c.height = 252;
  const x = c.getContext('2d');
  x.fillStyle = '#dfeaf0'; x.fillRect(0, 0, 420, 252);
  const n = 14, cs = 18, ox = (420 - n * cs) / 2, oy = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#cfdde6' : '#e8f0f4'; x.fillRect(ox + i * cs, oy + j * cs, cs, cs); }
  const body = [[3, 9], [4, 9], [5, 9], [6, 9], [6, 8], [6, 7], [7, 7], [8, 7]];
  x.fillStyle = '#14b8a6';
  body.forEach(([i, j]) => { x.beginPath(); x.roundRect(ox + i * cs + 1, oy + j * cs + 1, cs - 2, cs - 2, 5); x.fill(); });
  x.fillStyle = '#f5b301'; x.beginPath(); x.moveTo(ox + 11.5 * cs, oy + 3.1 * cs); x.lineTo(ox + 12.2 * cs, oy + 3.5 * cs); x.lineTo(ox + 11.5 * cs, oy + 3.9 * cs); x.lineTo(ox + 10.8 * cs, oy + 3.5 * cs); x.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
