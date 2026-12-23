// Building blocks of the LLM short: word blocks, the machine's face, the glass head, the tower storeys.
import { THREE, RoundedBoxGeometry, M, COL, Label, FONT } from '../../nn-short-snake/src/world.js';
import { clamp, lerp, hash } from '../../nn-short-snake/src/engine.js';
import { NetSet } from '../../nn-short-snake/src/netset.js';

export const TOK = [0x2dd4bf, 0x38bdf8, 0xa78bfa, 0xfb923c, 0xf472b6, 0xfacc15, 0x6ee7a0];   // token colours
export const BLUE = 0x1d4ed8;
const measure = document.createElement('canvas').getContext('2d');

/** Rounded block with text that always fits. Origin at the block's centre. */
export function textBlock(text, { h = 0.5, w = 0, d = 0.32, color = 0xffffff, ink = '#10161c', pad = 0.22, maxSize = 0.62 } = {}) {
  const width = s => { measure.font = `800 100px ${FONT}`; return measure.measureText(s).width / 100; };
  if (!w) w = width(text) * h * maxSize + pad * 2;
  const g = new THREE.Group();
  const box = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(0.1, h * 0.2)), new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.08 }));
  box.castShadow = box.receiveShadow = true;
  const lab = new Label({ w, h, px: 200, font: FONT, color: ink });
  lab.mesh.position.z = d / 2 + 0.006;
  g.add(box, lab.mesh);
  g.w = w; g.h = h; g.box = box;
  g.setText = (s, c) => { lab.o.size = Math.min(maxSize, (w - pad * 1.2) / h / Math.max(0.1, width(s))); lab.set(s, c); return g; };
  return g.setText(text);
}

/** Lay blocks out in one centred row; returns their x positions. */
export function rowX(blocks, gap = 0.08) {
  const total = blocks.reduce((a, b) => a + b.w, 0) + gap * (blocks.length - 1);
  let x = -total / 2;
  return blocks.map(b => { const c = x + b.w / 2; x += b.w + gap; return c; });
}
export const SENT = ['The', 'cat', 'sat', 'on', 'the'];
export const sentence = (words = SENT, o = {}) => words.map((s, i) => textBlock(s, { color: TOK[i % TOK.length], ...o }));

/** The machine's face: a metal head-unit with a screen. Origin at its base centre. */
export function faceUnit() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.3, 1.4, 5, 0.2), M.metal);
  body.position.y = 0.65;
  const screen = new THREE.Mesh(new RoundedBoxGeometry(1.86, 0.98, 0.1, 4, 0.16), new THREE.MeshBasicMaterial({ color: 0x070d12 }));
  screen.position.set(0, 0.65, 0.69);
  const mat = new THREE.MeshBasicMaterial({ color: COL.teal, toneMapped: false });
  const eyes = [-0.42, 0.42].map(x => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), mat); m.position.set(x, 0.78, 0.74); return m; });
  const mouth = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.12, 0.04, 3, 0.02), mat);
  mouth.position.set(0, 0.4, 0.755);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 10), M.darkMetal);
  rod.position.y = 1.46;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), mat);
  bulb.position.y = 1.66;
  // smile / frown and happy eyes are arcs of light
  const bow = (r, x, y, up) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 10, 28, Math.PI), mat); m.position.set(x, y, 0.755); m.rotation.z = up ? 0 : Math.PI; return m; };
  const smile = bow(0.24, 0, 0.5, false), frown = bow(0.2, 0, 0.3, true), joy = [bow(0.15, -0.42, 0.74, true), bow(0.15, 0.42, 0.74, true)];
  // laughing: an open half-moon mouth, and rosy cheeks
  const grinS = new THREE.Shape(); grinS.absarc(0, 0, 0.29, Math.PI, 0, false); grinS.closePath();
  const grin = new THREE.Mesh(new THREE.ShapeGeometry(grinS, 28), mat); grin.position.set(0, 0.54, 0.757);
  const cheeks = [-0.68, 0.68].map(x => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.085, 20), new THREE.MeshBasicMaterial({ color: 0xff7eb6, toneMapped: false })); m.position.set(x, 0.55, 0.757); return m; });
  g.add(body, screen, ...eyes, mouth, rod, bulb, smile, frown, ...joy, grin, ...cheeks);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const C = { ok: new THREE.Color(0x5eead4), bad: new THREE.Color(0xff5a52), happy: new THREE.Color(0x4ade80), laugh: new THREE.Color(0x4ade80) };
  /** mood: ok | bad | happy; talk 0..1 opens the mouth; look -1..1 moves the eyes */
  g.face = (t, mood = 'ok', talk = 0, look = 0) => {
    mat.color.copy(C[mood]);
    const b = t % 3.1 < 0.12 ? 0.12 : 1;
    eyes.forEach((e, i) => { e.position.x = (i ? 0.42 : -0.42) + look * 0.14; e.scale.set(mood === 'happy' ? 1.25 : 1, (mood === 'happy' ? 0.5 : mood === 'bad' ? 0.62 : 1.15) * b, 0.35); });
    mouth.scale.set(mood === 'bad' ? 0.6 : mood === 'happy' ? 1.3 : 0.9, 1 + talk * (1.2 + 1.1 * Math.sin(t * 24)), 1);
    const laugh = mood === 'laugh', hap = mood === 'happy' || laugh, sad = mood === 'bad' && talk < 0.1;
    smile.visible = mood === 'happy'; joy[0].visible = joy[1].visible = hap; grin.visible = cheeks[0].visible = cheeks[1].visible = laugh; grin.scale.set(1, 0.85 + 0.25 * Math.sin(t * 15), 1); joy.forEach(j => (j.position.y = 0.74 + (laugh ? 0.03 * Math.sin(t * 15) : 0))); frown.visible = sad; mouth.visible = !hap && !sad; eyes.forEach(e => (e.visible = !hap));
    bulb.scale.setScalar(1 + 0.15 * Math.sin(t * 5));
  };
  return g;
}

/** A glass human head in profile (facing +x) with a small glowing network as its brain. */
export function glassHead(scene) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0); s.bezierCurveTo(-0.42, 0.4, -0.5, 0.62, -0.78, 0.95); s.bezierCurveTo(-1.3, 1.75, -0.8, 2.75, 0.08, 2.72);
  s.bezierCurveTo(0.72, 2.7, 0.94, 2.25, 0.84, 1.78); s.lineTo(0.84, 1.66); s.bezierCurveTo(0.92, 1.5, 1.04, 1.36, 1.1, 1.24);
  s.bezierCurveTo(1.1, 1.14, 0.98, 1.14, 0.9, 1.12); s.bezierCurveTo(0.98, 1.0, 0.98, 0.94, 0.88, 0.9); s.bezierCurveTo(0.98, 0.84, 0.94, 0.76, 0.86, 0.72);
  s.bezierCurveTo(0.94, 0.46, 0.78, 0.36, 0.56, 0.38); s.bezierCurveTo(0.34, 0.42, 0.24, 0.36, 0.26, 0); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.2, bevelSegments: 6, curveSegments: 24 });
  geo.translate(0, 0, -0.35);
  const gl = new THREE.MeshPhysicalMaterial({ color: 0x4aa3e8, transparent: true, opacity: 0.3, roughness: 0.08, metalness: 0.05, clearcoat: 1, depthWrite: false });
  // glass reads by its edges: more opaque and brighter where the surface turns away from the camera
  gl.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 1.6);\n diffuseColor.a = mix(0.24, 0.95, fr); outgoingLight = mix(outgoingLight, vec3(0.55, 0.85, 1.0), fr * 0.45);\n#include <opaque_fragment>'); };
  const m = new THREE.Mesh(geo, gl);
  m.castShadow = true;
  g.add(m);
  scene.add(g);
  const net = new NetSet(scene, [3, 4, 4, 3], { dx: 0.34, dy: 0.32, r: 0.085, edgeR: 0.018 });
  g.update = (t, on, k = 1) => {
    g.visible = on; net.setVisible(on);
    if (!on) return;
    g.scale.setScalar(Math.max(0.001, k));
    net.update([{ visible: true, x: g.position.x - 0.02 * k, y: g.position.y + 1.42 * k, z: g.position.z, s: k, pulse: e => (hash(e * 3.7) < 0.55 ? (t * 1.3 + hash(e)) % 1 : -1) }]);
  };
  return g;
}

/** An arc of light between two points in the xy plane. grow(k) draws it from a to b. */
export function arc(x0, x1, y, h, r, color, opacity = 0.9) {
  const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0, y, 0), new THREE.Vector3((x0 + x1) / 2, y + h * 2, 0), new THREE.Vector3(x1, y, 0));
  const m = new THREE.Mesh(new THREE.TubeGeometry(c, 28, r, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, toneMapped: false }));
  m.grow = k => { m.visible = k > 0.01; m.geometry.setDrawRange(0, Math.floor(28 * clamp(k)) * 8 * 6); };
  return m;
}

// ---------------------------------------------------------------- tower storeys (origin at base centre)
export const H = [1.3, 1.6, 3.0, 1.6];
const NAMES = ['TOKENIZER', 'EMBEDDING TABLE', 'TRANSFORMER', 'NEXT TOKEN'];
function plate(g, i) {
  const l = new Label({ w: 2.1, h: 0.32, font: FONT, color: '#ffd24a', bg: '#10161c', size: 0.6 });
  l.set(NAMES[i]); l.mesh.position.set(0, 0.24, 0.83); g.add(l.mesh);
}
const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };

export function storeys() {
  const out = H.map(() => new THREE.Group());
  // 1 slicer: a slot with chopping blades
  {
    const g = out[0];
    g.add(mesh(new RoundedBoxGeometry(2.6, 1.28, 1.6, 4, 0.1), M.darkMetal, 0, 0.64, 0), mesh(new THREE.BoxGeometry(2.2, 0.56, 0.1), M.black, 0, 0.82, 0.78));
    const blades = [-0.8, -0.4, 0, 0.4, 0.8].map(x => { const b = mesh(new THREE.BoxGeometry(0.06, 0.4, 0.12), M.metal, x, 0.9, 0.84); g.add(b); return b; });
    g.tick = t => blades.forEach((b, i) => { b.position.y = 0.94 - 0.16 * Math.abs(Math.sin(t * 5 + i * 0.5)); });
  }
  // 2 cabinet: one drawer per token
  {
    const g = out[1];
    g.add(mesh(new RoundedBoxGeometry(2.6, 1.58, 1.6, 4, 0.08), M.darkMetal, 0, 0.79, 0));
    const dr = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const m = mesh(new RoundedBoxGeometry(0.36, 0.23, 0.14, 2, 0.03), new THREE.MeshStandardMaterial({ color: TOK[(r * 5 + c * 3) % TOK.length], roughness: 0.4 }), (c - 2.5) * 0.41, 0.6 + r * 0.265, 0.78);
      g.add(m); dr.push(m);
    }
    g.tick = t => dr.forEach((m, i) => { m.position.z = 0.78 + 0.16 * Math.max(0, Math.sin(t * 1.7 + hash(i) * 6.3) - 0.6) * 2; });
  }
  // 3 transformer: glass floors of tokens joined by arcs
  {
    const g = out[2];
    const lines = [];
    for (const x of [-1.22, 1.22]) for (const z of [-0.7, 0.7]) g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 10), M.metal, x, 1.5, z));
    g.add(mesh(new RoundedBoxGeometry(2.6, 0.46, 1.6, 3, 0.06), M.darkMetal, 0, 0.23, 0));
    for (let f = 0; f < 4; f++) {
      const y = 0.52 + f * 0.62;
      const slab = mesh(new THREE.BoxGeometry(2.5, 0.05, 1.5), M.glass, 0, y, 0); slab.castShadow = false; g.add(slab);
      for (let i = 0; i < 5; i++) g.add(mesh(new RoundedBoxGeometry(0.28, 0.18, 0.24, 2, 0.05), new THREE.MeshStandardMaterial({ color: TOK[i], roughness: 0.3 }), (i - 2) * 0.46, y + 0.12, 0.42));
      for (let i = 1; i < 5; i++) for (let j = 0; j < i; j++) if (hash(f * 17 + i * 5 + j) > 0.35) {
        const a = arc((i - 2) * 0.46, (j - 2) * 0.46, y + 0.2, 0.1 + 0.035 * (i - j), 0.012 + 0.022 * hash(f + i * 3 + j * 7), 0x0f9f8f); a.position.z = 0.42; g.add(a); lines.push(a);
      }
    }
    g.add(mesh(new THREE.BoxGeometry(2.6, 0.06, 1.6), M.metal, 0, 2.97, 0));
    g.tick = t => lines.forEach((a, i) => { a.material.opacity = 0.35 + 0.6 * Math.max(0, Math.sin(t * 2.4 + i * 0.7)); });
  }
  // 4 a wall of lamps, one per possible next token
  {
    const g = out[3];
    g.add(mesh(new RoundedBoxGeometry(2.6, 1.58, 1.6, 4, 0.08), M.darkMetal, 0, 0.79, 0));
    const wall = lampWall(22, 10, 0.108, 0.034); wall.position.set(0, 1.0, 0.82); g.add(wall);
    g.tick = t => wall.tick(t);
  }
  out.forEach((g, i) => plate(g, i));
  return out;
}

/** Grid of small lamps; a few glow at any time. */
export function lampWall(nx, ny, step, r) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), nx * ny);
  const o = new THREE.Object3D(), c = new THREE.Color(), off = new THREE.Color(0x3a4a57), on = new THREE.Color(0xffd24a);
  for (let i = 0; i < nx * ny; i++) { o.position.set(((i % nx) - (nx - 1) / 2) * step, (Math.floor(i / nx) - (ny - 1) / 2) * step, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, off); }
  m.tick = t => { for (let i = 0; i < nx * ny; i++) m.setColorAt(i, c.copy(off).lerp(on, clamp(Math.sin(t * (1 + hash(i) * 2) + hash(i * 3) * 6.3) * 3 - 2.1))); m.instanceColor.needsUpdate = true; };
  return m;
}

/** A long strip of coloured number cells: a token's embedding, running off into the distance. */
export function ribbon(seed, base = seed, len = 46) {
  const c = document.createElement('canvas'); c.width = 384; c.height = 2048;
  const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = "800 46px 'JetBrains Mono', monospace";
  const lo = new THREE.Color(0x0f9f8f), mid = new THREE.Color(0xf4f6f8), hi = new THREE.Color(0xf59e0b), q = new THREE.Color();
  for (let r = 0; r < 16; r++) for (let k = 0; k < 3; k++) {
    const i = r * 3 + k, v = clamp(hash(base * 31.3 + i * 5.7) * 2 - 1 + (seed === base ? 0 : (hash(seed * 11 + i * 3.1) - 0.5) * 0.22), -1, 1);
    q.copy(mid).lerp(v < 0 ? lo : hi, Math.abs(v));
    x.fillStyle = '#10161c'; x.fillRect(k * 128, r * 128, 128, 128);
    x.fillStyle = `#${q.getHexString()}`; x.fillRect(k * 128 + 4, r * 128 + 4, 120, 120);
    x.fillStyle = '#10161c'; x.fillText((v < 0 ? '−' : '') + Math.abs(v).toFixed(1), k * 128 + 64, r * 128 + 68);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(1.2, 1); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -0.5);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  // unroll from the front edge: the texture stays anchored while the strip grows away from the camera
  m.unroll = k => { const L = len * k; m.visible = L > 0.05; m.scale.z = Math.max(0.05, L); tex.repeat.y = L / 6.4; tex.offset.y = -tex.repeat.y * 0; };
  return m;
}

/** A wall of dials (the machine's inner numbers). angle(i) in radians, hot(i) 0..1 tints it red. */
export function dialWall(nx, ny, step = 0.62) {
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(nx * step + 0.3, ny * step + 0.3, 0.2, 3, 0.1), M.darkMetal, 0, 0, -0.16));
  const n = nx * ny, r = step * 0.4;
  const discGeo = new THREE.CylinderGeometry(r, r, 0.08, 28); discGeo.rotateX(Math.PI / 2);
  const needleGeo = new THREE.BoxGeometry(0.05, r * 0.95, 0.05); needleGeo.translate(0, r * 0.4, 0.07);
  const disc = new THREE.InstancedMesh(discGeo, new THREE.MeshStandardMaterial({ roughness: 0.4 }), n);
  const nd = new THREE.InstancedMesh(needleGeo, new THREE.MeshStandardMaterial({ color: 0x10161c }), n);
  g.add(disc, nd);
  const o = new THREE.Object3D(), c = new THREE.Color(), am = new THREE.Color(COL.amber), rd = new THREE.Color(COL.red);
  g.tick = (angle, hot) => {
    for (let i = 0; i < n; i++) {
      o.position.set(((i % nx) - (nx - 1) / 2) * step, ((ny - 1) / 2 - Math.floor(i / nx)) * step, 0);
      o.rotation.set(0, 0, 0); o.updateMatrix(); disc.setMatrixAt(i, o.matrix); disc.setColorAt(i, c.copy(am).lerp(rd, hot(i)));
      o.rotation.z = angle(i); o.updateMatrix(); nd.setMatrixAt(i, o.matrix);
    }
    disc.instanceMatrix.needsUpdate = nd.instanceMatrix.needsUpdate = disc.instanceColor.needsUpdate = true;
  };
  return g;
}

/** Cross mark. */
export function crossMark(s = 0.7) {
  const g = new THREE.Group();
  for (const k of [1, -1]) { const b = new THREE.Mesh(new RoundedBoxGeometry(s, s * 0.2, 0.1, 2, 0.03), M.red); b.rotation.z = k * Math.PI / 4; g.add(b); }
  return g;
}
export { mesh, lerp };
