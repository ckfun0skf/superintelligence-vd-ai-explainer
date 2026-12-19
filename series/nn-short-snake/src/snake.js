// Beats 11–14 (1:41–end): the task is Snake. Generation 1 crashes, generation 10 circles,
// generation 30 hunts; what goes in and out of the network; the perfect game; the end card.
import { THREE, RoundedBoxGeometry, M, COL, Label, arrow3d } from './world.js';
import { clamp, lerp, easeIO, easeOut, hash } from './engine.js';
import { pulse, popIn } from './timeline.js';
import { simulate, circleStates, hamiltonCycle } from './snakesim.js';
import { NetSet, TINT } from './netset.js';

const tileMatA = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0.05 });
const segMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.15, emissive: 0x0b5e55, emissiveIntensity: 0.25 });
const cTileA = new THREE.Color(0xeef4f8), cTileB = new THREE.Color(0xd8e5ee), cSeg = new THREE.Color(COL.teal), cSegDark = new THREE.Color(0x0f9f8f), cRed = new THREE.Color(COL.red), cGold = new THREE.Color(0xffc629);
const o = new THREE.Object3D();

class Board {
  constructor(scene, N, cell) {
    this.N = N; this.cell = cell;
    const S = N * cell;
    this.g = new THREE.Group();
    scene.add(this.g);
    const slab = new THREE.Mesh(new RoundedBoxGeometry(S + 0.34 * cell / 0.42, 0.3 * cell / 0.42, S + 0.34 * cell / 0.42, 3, 0.06 * cell / 0.42), M.white);
    slab.position.y = 0.15 * cell / 0.42; slab.castShadow = true; slab.receiveShadow = true;
    this.g.add(slab);
    const rimH = 0.2 * cell / 0.42, rimW = 0.1 * cell / 0.42, top = 0.3 * cell / 0.42;
    this.top = top;
    for (const [x, z, w, d] of [[0, -S / 2 - rimW / 2, S + 2 * rimW, rimW], [0, S / 2 + rimW / 2, S + 2 * rimW, rimW], [-S / 2 - rimW / 2, 0, rimW, S], [S / 2 + rimW / 2, 0, rimW, S]]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(w, rimH, d), M.metal);
      r.position.set(x, top + rimH / 2, z); r.castShadow = true;
      this.g.add(r);
    }
    this.tiles = new THREE.InstancedMesh(new RoundedBoxGeometry(cell * 0.94, cell * 0.12, cell * 0.94, 2, cell * 0.04), tileMatA, N * N);
    this.tiles.receiveShadow = true;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      o.position.set(this.cx(i), top + cell * 0.06, this.cz(j)); o.scale.setScalar(1); o.updateMatrix();
      this.tiles.setMatrixAt(i * N + j, o.matrix);
      this.tiles.setColorAt(i * N + j, (i + j) % 2 ? cTileB : cTileA);
    }
    this.g.add(this.tiles);
    this.segs = new THREE.InstancedMesh(new RoundedBoxGeometry(cell * 0.84, cell * 0.62, cell * 0.84, 3, cell * 0.24), segMat, N * N);
    this.segs.castShadow = true;
    this.segs.frustumCulled = false;
    for (let i = 0; i < N * N; i++) this.segs.setColorAt(i, cSeg);
    this.g.add(this.segs);
    this.head = new THREE.Group();
    const hm = new THREE.Mesh(new RoundedBoxGeometry(cell * 0.96, cell * 0.72, cell * 0.96, 3, cell * 0.3), new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.2, metalness: 0.15 }));
    hm.castShadow = true;
    this.headMat = hm.material;
    this.head.add(hm);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(cell * 0.16, 14, 10), M.white);
      eye.position.set(cell * 0.3, cell * 0.28, s * cell * 0.22);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(cell * 0.085, 10, 8), M.black);
      pupil.position.set(cell * 0.43, cell * 0.3, s * cell * 0.22);
      this.head.add(eye, pupil);
    }
    this.g.add(this.head);
    this.food = new THREE.Mesh(new THREE.OctahedronGeometry(cell * 0.36, 0), new THREE.MeshStandardMaterial({ color: COL.amber, emissive: 0xb45309, emissiveIntensity: 0.6, roughness: 0.15, metalness: 0.3 }));
    this.food.castShadow = true;
    this.g.add(this.food);
  }
  cx(i) { return (i - (this.N - 1) / 2) * this.cell; }
  cz(j) { return (j - (this.N - 1) / 2) * this.cell; }
  /** draw snake state A→B at fraction f */
  render(A, B, f, t, { crashed = false, gold = 0, tint = 0 } = {}) {
    const { cell, top } = this;
    const y = top + cell * 0.12 + cell * 0.31;
    const n = B.body.length;
    for (let i = 0; i < this.N * this.N; i++) {
      if (i < n) {
        const b = B.body[i], a = A.body[i] || B.body[i];
        const x = lerp(this.cx(a[0]), this.cx(b[0]), i === 0 || A.body[i] ? f : 1), z = lerp(this.cz(a[1]), this.cz(b[1]), i === 0 || A.body[i] ? f : 1);
        o.position.set(x, y + Math.sin(t * 6 - i * 0.6) * cell * 0.03, z);
        o.scale.setScalar(i === 0 ? 0.001 : 1 - Math.min(0.3, i * 0.004));
        o.rotation.set(0, 0, 0);
      } else { o.position.set(0, -10, 0); o.scale.setScalar(0.001); }
      o.updateMatrix();
      this.segs.setMatrixAt(i, o.matrix);
      if (i < n) this.segs.setColorAt(i, crashed ? cRed : gold > 0 ? cTmp.copy(i % 2 ? cSeg : cSegDark).lerp(cGold, gold) : (i % 2 ? cSeg : cSegDark));
    }
    this.segs.instanceMatrix.needsUpdate = true;
    this.segs.instanceColor.needsUpdate = true;
    // head
    const h1 = B.body[0], h0 = A.body[0];
    const hx = lerp(this.cx(h0[0]), this.cx(h1[0]), f), hz = lerp(this.cz(h0[1]), this.cz(h1[1]), f);
    const nk = B.body[1] || A.body[0];
    let ang = Math.atan2(-(h1[1] - nk[1]), h1[0] - nk[0]);
    if (B.crashed) ang = this.lastAng ?? ang;
    this.lastAng = ang;
    this.head.position.set(hx + (crashed ? Math.sin(t * 60) * cell * 0.05 : 0), y + cell * 0.04, hz);
    this.head.rotation.y = ang;
    this.headMat.color.set(crashed ? COL.red : 0x14b8a6);
    // food
    const fd = B.food;
    this.food.position.set(this.cx(fd[0]), y + cell * 0.15 + Math.sin(t * 3) * cell * 0.08, this.cz(fd[1]));
    this.food.rotation.set(0.3, t * 2.2, 0);
    this.food.visible = !gold;
  }
}
const cTmp = new THREE.Color();

/** pick seeds whose first-generation snake crashes within a few steps */
function quickCrashSeeds(count, N) {
  const out = [];
  for (let s = 1; out.length < count && s < 2000; s++) {
    const st = simulate(N, s, 'random', 40);
    if (st.length - 1 <= 9 && st.length - 1 >= 3) out.push(st);
  }
  return out;
}

export function createSnake(ctx) {
  const { scene, cue, fx, mark } = ctx;
  const a = (s, after) => cue.at(s, after);
  const T2 = ctx.T2;
  const T = {
    flash: T2.flash, gen1: a('In the first generation'), crash: a('crash almost'), gen10: a('By generation ten'), circles: a('around in circles'),
    gen30: a('By generation thirty'), chase: a('chase the food'),
    inQ: a('The numbers going in'), food: a('Where the food is'), walls: a('where the walls are'),
    outQ: a('The numbers coming out'), left: a('Turn left'), straight: a('go straight'), right: a('or turn right'),
    better: a('Now your network plays'), perfectly: a('when it finally'), ai: a('congratulations. You\'ve just built an AI'),
    full: a('Want the full story'), watch: a('Watch the complete'),
  };
  const root = new THREE.Group();
  scene.add(root);

  // ---------------- boards ----------------
  const big = new Board(root, 10, 0.42);
  const smallPos = [];
  for (const z of [-1.6, 0, 1.6]) for (const x of [-1.6, 0, 1.6]) smallPos.push([x, z]);
  const small = smallPos.map(() => new Board(root, 8, 0.165));
  const gen1 = quickCrashSeeds(27, 8);
  const gen10 = smallPos.map((_, i) => circleStates(8, 40 + i * 7, 60, 4 + (i % 3)));
  const chase = simulate(10, 21, 'chase', 160);
  const cycle = hamiltonCycle(10);

  const genLabel = new Label({ w: 1.8, h: 0.5, color: '#10161c', bg: '#ffffffee', size: 0.62 });
  root.add(genLabel.mesh);
  const scoreLabel = new Label({ w: 1.9, h: 0.5, color: '#10161c', bg: '#ffffffee', size: 0.6 });
  root.add(scoreLabel.mesh);

  // ---------------- the network above the board ----------------
  const net = new NetSet(scene, [6, 5, 3], { dx: 0.62, dy: 1.0, r: 0.17, edgeR: 0.035, count: 1 });
  const NET = { x: 0, y: 2.25, z: -2.7, s: 1, visible: false };
  const lineMat = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 0.9 });
  const inLines = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), lineMat(i < 3 ? COL.amber : COL.red)); root.add(m); return m; });
  const outLabels = ['←', '↑', '→'].map(s => { const l = new Label({ w: 0.6, h: 0.6, color: '#10161c', bg: '#ffffffee', size: 0.75, font: "Inter, Arial, sans-serif", weight: 900 }); l.set(s); root.add(l.mesh); return l; });
  const UP = new THREE.Vector3(0, 1, 0), va = new THREE.Vector3(), vb = new THREE.Vector3(), vd = new THREE.Vector3();
  function lineBetween(m, A, B, k) {
    vb.lerpVectors(A, B, k);
    vd.subVectors(vb, A);
    const len = vd.length();
    m.position.addVectors(A, vb).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(UP, vd.normalize());
    m.scale.set(1, Math.max(0.001, len), 1);
  }

  // ---------------- end card ----------------
  const card = new THREE.Group();
  const frame = new THREE.Mesh(new RoundedBoxGeometry(3.3, 2.05, 0.14, 3, 0.06), M.darkMetal);
  frame.castShadow = true;
  const thumb = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.755), new THREE.MeshBasicMaterial({ map: thumbnailTexture(), toneMapped: false }));
  thumb.position.z = 0.075;
  const easel = [[-1.1, -0.2], [1.1, -0.2]].map(([x, r]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 10), M.metal); l.position.set(x, -1.9, -0.05); l.rotation.z = x > 0 ? 0.12 : -0.12; l.castShadow = true; return l; });
  card.add(frame, thumb, ...easel);
  root.add(card);
  const arrow = arrow3d(1.1); root.add(arrow);

  // ---------------- sounds, confetti, camera ----------------
  mark('flash', T.flash);
  mark('crash', T.crash + 0.2);
  mark('pop', T.gen10);
  mark('pop', T.gen30);
  mark('click', T.food); mark('click', T.walls);
  mark('click', T.left); mark('click', T.straight); mark('click', T.right);
  mark('fast', T.better);
  mark('win', T.perfectly + 1.6);
  mark('win', T.ai);
  mark('drop', T.full + 0.2);
  mark('click', T.watch + 0.6);
  fx.confetti.add(T.ai, 0, 1.4, 0, 2.0);

  ctx.shot(T.flash - 0.01, 0.01, [0, 4.4, 5.6], [0, 0.2, 0.3]);
  ctx.shot(T.flash + 0.05, 1.2, [0.6, 3.6, 4.4], [0, 0.2, 0.2]);
  ctx.shot(T.gen1 - 0.3, 0.9, [0, 7.6, 5.8], [0, 0, 0.2]);
  ctx.shot(T.gen30 - 0.2, 1.0, [0.2, 7.4, 7.0], [0, 0.2, -0.3]);
  ctx.shot(T.inQ - 0.2, 1.4, [0, 5.0, 10.4], [0, 2.15, -1.2]);
  ctx.shot(T.outQ, 1.0, [0.5, 5.2, 10.0], [0, 2.3, -1.3]);
  ctx.shot(T.better, 2.0, [-0.7, 6.0, 9.8], [0, 1.9, -1.1]);
  ctx.shot(T.ai, 3.5, [3.0, 6.8, 11.2], [0, 1.8, -1.0]);
  ctx.shot(T.full - 0.2, 1.4, [0, 2.9, 10.4], [0, 2.3, 3.4]);

  const GEN_STEP = 6.5;
  const tmpN = new THREE.Vector3();
  return t => {
    const on = t >= T.flash;
    root.visible = on;
    net.setVisible(on && t >= T.inQ - 0.2 && t < T.full + 0.5);
    if (!on) return;

    // ---- which boards are on screen
    const smallOn = t >= T.gen1 - 0.3 && t < T.gen30 - 0.2;
    big.g.visible = !smallOn;
    small.forEach(b => (b.g.visible = smallOn));
    const swap = popIn(t, T.gen1 - 0.3, 0.45);
    big.g.scale.setScalar(t < T.gen1 ? 1 : popIn(t, T.gen30 - 0.2, 0.45));

    // ---- reveal: a lone young snake wanders the big board
    if (t < T.gen1 - 0.3) {
      const k = (t - T.flash) * 4;
      const i = Math.min(chase.length - 2, Math.floor(k));
      big.render(chase[i], chase[i + 1], k - Math.floor(k), t);
    }

    // ---- generation 1 and 10 on nine small boards
    if (smallOn) {
      small.forEach((b, bi) => {
        b.g.position.set(smallPos[bi][0], 0, smallPos[bi][1]);
        b.g.scale.setScalar(swap * (t > T.gen10 - 0.15 && t < T.gen10 + 0.25 ? 1 + 0.06 * Math.sin((t - T.gen10) * 25) : 1));
        if (t < T.gen10) {
          // episodes: run until the crash, flash red for a moment, then a new random snake
          let tt = t - T.gen1 + 0.3 + bi * 0.17, ep = 0;
          while (ep < 2) {
            const dur = (gen1[bi * 3 + ep].length - 1) / GEN_STEP + 0.75;
            if (tt < dur) break;
            tt -= dur; ep++;
          }
          const st = gen1[bi * 3 + Math.min(ep, 2)];
          const k = Math.min(st.length - 1, tt * GEN_STEP);
          const i = Math.min(st.length - 2, Math.floor(k));
          const done = k >= st.length - 1;
          b.render(st[i], st[i + 1], done ? 1 : k - i, t, { crashed: done });
        } else {
          const st = gen10[bi];
          const k = (t - T.gen10) * GEN_STEP + bi * 0.3;
          const i = Math.min(st.length - 2, Math.floor(k));
          b.render(st[i], st[i + 1], k - Math.floor(k), t);
        }
      });
      genLabel.mesh.visible = true;
      genLabel.set(t < T.gen10 ? 'GEN 1' : 'GEN 10');
      genLabel.mesh.position.set(0, 1.1, -2.6);
      genLabel.mesh.lookAt(ctx.camera.position);
    } else genLabel.mesh.visible = false;

    // ---- generation 30 hunting, then the better-every-generation montage and the perfect game
    let action = 0;
    if (t >= T.gen30 - 0.2) {
      big.g.position.set(0, 0, 0);
      if (t < T.better) {
        const k = (t - T.gen30 + 0.2) * GEN_STEP;
        const i = Math.min(chase.length - 2, Math.floor(k));
        big.render(chase[i], chase[i + 1], k - i, t);
        action = chase[i + 1].turn;
        scoreLabel.set('SCORE ' + chase[i + 1].apples);
      } else {
        // montage: length grows every generation until the snake fills the board
        const fillEnd = T.perfectly + 1.6;
        const L = Math.round(lerp(8, 100, easeIO(clamp((t - T.better) / (fillEnd - T.better)))));
        const k = (t - T.better) * 11;
        const h = Math.floor(k);
        const mk = hh => ({ body: Array.from({ length: L }, (_, q) => cycle[((hh - q) % 100 + 100) % 100]), food: cycle[(hh + 3) % 100], crashed: false });
        const gold = clamp((t - fillEnd) / 0.5);
        big.render(mk(h), mk(h + 1), L >= 100 ? 0 : k - h, t, { gold });
        if (L >= 100) big.food.visible = false;
        scoreLabel.set('SCORE ' + (L >= 100 ? 100 : L - 3), L >= 100 ? '#b7791f' : null);
        action = Math.sin(t * 3) > 0.3 ? 1 : Math.sin(t * 3) < -0.3 ? -1 : 0;
      }
      scoreLabel.mesh.visible = t < T.full;
      scoreLabel.mesh.position.set(1.2, 1.0, -2.55);
      scoreLabel.mesh.scale.setScalar(t > T.perfectly + 1.6 ? 1 + 0.08 * pulse(t, T.perfectly + 1.6, 0.15, 0.3, 0.4) : 1);
      scoreLabel.mesh.lookAt(ctx.camera.position);
      genLabel.mesh.visible = t < T.full;
      const g = t < T.better ? 30 : Math.round(lerp(30, 120, easeIO(clamp((t - T.better) / (T.perfectly + 1.6 - T.better)))));
      genLabel.set('GEN ' + g);
      genLabel.mesh.position.set(-1.25, 1.0, -2.55);
      genLabel.mesh.lookAt(ctx.camera.position);
    } else scoreLabel.mesh.visible = false;

    // ---- the network floats in behind the board
    if (t >= T.inQ - 0.2) {
      const ap = l => clamp((t - (T.inQ + 0.2 * l)) / 0.45);
      Object.assign(NET, {
        visible: true, nodeK: ap, edgeK: l => clamp((t - (T.inQ + 0.5 + 0.25 * l)) / 0.4),
        w: ee => 0.5 + 1.3 * hash(ee * 2.9 + 7) ** 1.5,
        pulse: ee => (hash(ee * 5.1) < 0.4 ? ((t * 1.1 + hash(ee * 1.3)) % 1) : -1),
        nodeScale: k => (k >= 11 ? 1 + 0.35 * (k - 12 === action ? 1 : 0) : 1),
        nodeTint: k => (k >= 11 && k - 12 === action && t > T.outQ ? [TINT.amber, 1] : k < 3 && t > T.food ? [TINT.amber, 0.7] : k >= 3 && k < 6 && t > T.walls ? [TINT.red, 0.6] : [TINT.teal, 0]),
      });
      net.update([NET]);
      // input lines: from the food crystal to inputs 0–2, from the walls to inputs 3–5
      big.food.getWorldPosition(va);
      inLines.forEach((m, i) => {
        const t0 = i < 3 ? T.food : T.walls;
        const k = easeOut(clamp((t - t0 - i % 3 * 0.12) / 0.5));
        m.visible = k > 0 && t < T.better + 1;
        if (!m.visible) return;
        net.nodePos(NET, i, tmpN);
        const from = i < 3 ? va.clone() : new THREE.Vector3([-2.2, 0, 2.2][i - 3], 0.42, [0, -2.2, 0][i - 3]);
        lineBetween(m, from, tmpN, k);
        m.material.opacity = 0.55 + 0.35 * Math.sin(t * 8 + i);
      });
      outLabels.forEach((l, i) => {
        const k = popIn(t, T.outQ + 0.3 + i * 0.12, 0.3);
        l.mesh.visible = t > T.outQ + 0.3 && t < T.full;
        net.nodePos(NET, 11 + i, tmpN);
        l.mesh.position.set(tmpN.x, tmpN.y + 0.55, tmpN.z);
        l.mesh.scale.setScalar(k * (i - 1 === action ? 1.2 : 1));
        l.set(['←', '↑', '→'][i], i - 1 === action ? '#b45309' : null);
        l.mesh.lookAt(ctx.camera.position);
      });
    } else { inLines.forEach(m => (m.visible = false)); outLabels.forEach(l => (l.mesh.visible = false)); }

    // ---- end card
    const ck = popIn(t, T.full + 0.1, 0.5);
    card.visible = t > T.full;
    card.position.set(0, 2.55 + (1 - Math.min(1, ck)) * 3, 3.4);
    card.scale.setScalar(Math.max(0.001, ck));
    card.rotation.y = Math.sin(t * 0.7) * 0.05;
    const ak = popIn(t, T.watch + 0.3, 0.35);
    arrow.visible = t > T.watch + 0.3;
    arrow.position.set(1.45 + 0.1 * Math.sin(t * 6), 0.55 + 0.1 * Math.sin(t * 6), 4.0);
    arrow.rotation.set(0, 0, Math.PI * 0.22);
    arrow.scale.setScalar(ak);
  };
}

function thumbnailTexture() {
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(640, 330, 40, 640, 360, 760);
  gr.addColorStop(0, '#13283a'); gr.addColorStop(1, '#050a11');
  x.fillStyle = gr; x.fillRect(0, 0, 1280, 720);
  // a network drawing in Deep Dive 02 style
  const L = [[3, 180], [5, 330], [5, 480], [2, 630]];
  const P = L.map(([n, xx]) => Array.from({ length: n }, (_, i) => [xx + 380, 150 + (i - (n - 1) / 2) * 92 + 140]));
  x.lineWidth = 3;
  for (let l = 0; l < P.length - 1; l++) for (const p1 of P[l]) for (const p2 of P[l + 1]) { x.strokeStyle = 'rgba(94,234,212,0.35)'; x.beginPath(); x.moveTo(...p1); x.lineTo(...p2); x.stroke(); }
  for (const layer of P) for (const [px, py] of layer) { x.fillStyle = '#0c1f2a'; x.strokeStyle = '#5eead4'; x.lineWidth = 6; x.beginPath(); x.arc(px, py, 22, 0, Math.PI * 2); x.fill(); x.stroke(); }
  x.font = "700 30px 'JetBrains Mono', monospace"; x.fillStyle = '#5eead4'; x.fillText('DEEP DIVE · PART 02', 70, 90);
  x.font = '800 76px Inter, Arial, sans-serif'; x.fillStyle = '#eef5f8';
  x.fillText('How Neural', 70, 560); x.fillText('Networks Work', 70, 650);
  x.font = '600 30px Inter, Arial, sans-serif'; x.fillStyle = '#8fa6b4'; x.fillText('FULL VIDEO', 1060, 90);
  // play button
  x.fillStyle = 'rgba(229,50,45,0.95)'; x.beginPath(); x.roundRect(1010, 470, 200, 140, 36); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(1085, 505); x.lineTo(1145, 540); x.lineTo(1085, 575); x.closePath(); x.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}
