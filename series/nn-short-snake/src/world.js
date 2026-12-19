// The 3D world of the short: a sunny plaza under a cloudy sky, real materials, soft shadows.
// Everything here is deterministic: no Math.random, all motion is a function of film time.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { hash, clamp } from './engine.js';

export { THREE, RoundedBoxGeometry };

// Deep Dive 02 palette, used on the parts so the short ties back to the long video.
export const COL = {
  teal: 0x2dd4bf, tealDeep: 0x0f766e, amber: 0xf5b301, amberDeep: 0xb45309, green: 0x22c55e,
  red: 0xe5322d, metal: 0x9aa1a8, darkMetal: 0x3b4148, ink: 0x10161c, white: 0xf4f6f8,
};

export const M = {
  metal: new THREE.MeshStandardMaterial({ color: COL.metal, metalness: 0.85, roughness: 0.32 }),
  darkMetal: new THREE.MeshStandardMaterial({ color: COL.darkMetal, metalness: 0.7, roughness: 0.42 }),
  black: new THREE.MeshStandardMaterial({ color: 0x15191d, metalness: 0.4, roughness: 0.5 }),
  teal: new THREE.MeshStandardMaterial({ color: COL.teal, metalness: 0.15, roughness: 0.22, emissive: 0x0b5e55, emissiveIntensity: 0.35 }),
  amber: new THREE.MeshStandardMaterial({ color: COL.amber, metalness: 0.35, roughness: 0.3, emissive: 0x6b4200, emissiveIntensity: 0.25 }),
  red: new THREE.MeshStandardMaterial({ color: COL.red, metalness: 0.2, roughness: 0.35, emissive: 0x8a0f0b, emissiveIntensity: 0.6 }),
  green: new THREE.MeshStandardMaterial({ color: COL.green, metalness: 0.2, roughness: 0.3, emissive: 0x0b6b2c, emissiveIntensity: 0.5 }),
  white: new THREE.MeshStandardMaterial({ color: COL.white, metalness: 0.05, roughness: 0.45 }),
  glass: new THREE.MeshStandardMaterial({ color: 0xdfe9ef, metalness: 0.1, roughness: 0.15, transparent: true, opacity: 0.55 }),
};

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const HORIZON = new THREE.Color(0xd9e6ef);
  scene.fog = new THREE.Fog(HORIZON, 26, 95);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 600);

  // ---- sky dome with drifting procedural clouds ----
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      varying vec3 vD; uniform float uT;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.03; a*=0.5; } return v; }
      void main(){
        float y = clamp(vD.y, 0.0, 1.0);
        vec3 zen = vec3(0.16,0.45,0.86), hor = vec3(0.85,0.90,0.94);
        vec3 c = mix(hor, zen, pow(y, 0.55));
        vec2 uv = vD.xz / (vD.y + 0.12) * 1.6 + vec2(uT * 0.012, uT * 0.004);
        float cl = smoothstep(0.52, 0.78, fbm(uv));
        float shade = fbm(uv * 1.7 + 3.0);
        vec3 cloud = mix(vec3(0.80,0.84,0.90), vec3(1.0), shade);
        c = mix(c, cloud, cl * smoothstep(0.02, 0.22, y) * 0.95);
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  sky.renderOrder = -1;
  scene.add(sky);

  // ---- paved plaza floor ----
  const tex = pavingTexture();
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(60, 60);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---- light ----
  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x8d8a80, 0.9));
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.6);
  sun.position.set(7, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -9; sc.near = 1; sc.far = 50;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  return {
    renderer, scene, camera, sky, sun,
    /** keep the shadow frustum around what the camera is looking at */
    focus(x, y, z, size = 9) {
      sun.target.position.set(x, 0, z);
      sun.position.set(x + 7, 14, z + 9);
      sc.left = -size; sc.right = size; sc.top = size; sc.bottom = -size; sc.updateProjectionMatrix();
    },
  };
}

function pavingTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#9c9c98';
  x.fillRect(0, 0, 512, 512);
  const bw = 128, bh = 64;
  let k = 0;
  for (let r = 0; r < 8; r++) {
    for (let col = -1; col < 5; col++) {
      const ox = col * bw + (r % 2 ? bw / 2 : 0), oy = r * bh;
      const v = 168 + Math.floor(hash(k++) * 26);
      x.fillStyle = `rgb(${v},${v},${v - 4})`;
      x.fillRect(ox + 3, oy + 3, bw - 6, bh - 6);
      // speckle for a stone feel
      for (let s = 0; s < 40; s++) {
        const a = hash(k * 13 + s) * (bw - 10), b = hash(k * 29 + s) * (bh - 10), d = hash(k * 7 + s) > 0.5 ? 12 : -12;
        x.fillStyle = `rgba(${v + d},${v + d},${v + d - 4},0.6)`;
        x.fillRect(ox + 5 + a, oy + 5 + b, 3, 3);
      }
    }
  }
  return new THREE.CanvasTexture(c);
}

// ---------------------------------------------------------------- text on canvas textures
export const FONT = "Inter, 'Segoe UI', Roboto, Arial, sans-serif";
export const MONO = "'JetBrains Mono', Menlo, Consolas, monospace";

/** A flat text label in the world. set(text) redraws only when the text changes. */
export class Label {
  constructor({ w = 2, h = 1, px = 256, font = MONO, weight = 800, color = '#10161c', bg = null, size = 0.7, align = 'center', stroke = null } = {}) {
    this.c = document.createElement('canvas');
    this.c.width = Math.round(px * w / h); this.c.height = px;
    this.o = { font, weight, color, bg, size, align, stroke };
    this.tex = new THREE.CanvasTexture(this.c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 8;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, toneMapped: false, depthWrite: false });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.mat);
    this.text = null;
  }
  set(text, color) {
    const key = text + '|' + (color || '');
    if (key === this.text) return this;
    this.text = key;
    const { c } = this, x = c.getContext('2d'), o = this.o;
    x.clearRect(0, 0, c.width, c.height);
    if (o.bg) { x.fillStyle = o.bg; roundRect(x, 4, 4, c.width - 8, c.height - 8, c.height * 0.18); x.fill(); }
    x.font = `${o.weight} ${Math.round(c.height * o.size)}px ${o.font}`;
    x.textAlign = o.align; x.textBaseline = 'middle';
    const tx = o.align === 'center' ? c.width / 2 : o.align === 'left' ? c.height * 0.15 : c.width - c.height * 0.15;
    if (o.stroke) { x.lineWidth = c.height * 0.08; x.strokeStyle = o.stroke; x.lineJoin = 'round'; x.strokeText(text, tx, c.height * 0.54); }
    x.fillStyle = color || o.color;
    x.fillText(text, tx, c.height * 0.54);
    this.tex.needsUpdate = true;
    return this;
  }
}
function roundRect(x, a, b, w, h, r) {
  x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
}

/** A chunky number block: a rounded box with the number on its front face. */
export function numberBlock(text, { w = 0.9, h = 0.6, d = 0.5, color = COL.amber, ink = '#2a1a00' } = {}) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, 0.09),
    new THREE.MeshStandardMaterial({ color, metalness: 0.25, roughness: 0.35 }));
  box.castShadow = true; box.receiveShadow = true;
  const lab = new Label({ w: w * 0.92, h: h * 0.8, color: ink, size: 0.78 });
  lab.mesh.position.z = d / 2 + 0.004;
  g.add(box, lab.mesh);
  g.userData = { box, lab };
  lab.set(text);
  return g;
}

// ---------------------------------------------------------------- callouts and effects
/** Red ring callout (like the reference's red circle). Faces the camera. */
export function ringCallout(r = 0.6, color = COL.red) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.07, 12, 64),
    new THREE.MeshBasicMaterial({ color, toneMapped: false }));
  return m;
}

/** A thick 3D arrow pointing along +y, base at origin. */
export function arrow3d(len = 1.2, color = COL.red) {
  const s = new THREE.Shape();
  const w = 0.16, hw = 0.38, hl = 0.45;
  s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, len - hl); s.lineTo(hw, len - hl); s.lineTo(0, len);
  s.lineTo(-hw, len - hl); s.lineTo(-w, len - hl); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  geo.translate(0, 0, -0.07);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.4 }));
  m.castShadow = true;
  return m;
}

/** Confetti bursts. update(t) shows the most recent burst (deterministic ballistic flight). */
export function confetti(scene, count = 260) {
  const geo = new THREE.PlaneGeometry(0.09, 0.05);
  const mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, metalness: 0.1 });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const cols = [COL.teal, COL.amber, COL.red, COL.green, 0xffffff, 0x60a5fa];
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) mesh.setColorAt(i, c.set(cols[i % cols.length]));
  mesh.frustumCulled = false;
  scene.add(mesh);
  const bursts = [];
  const o = new THREE.Object3D();
  return {
    add(t0, x, y, z, spread = 1) { bursts.push({ t0, x, y, z, spread }); bursts.sort((a, b) => a.t0 - b.t0); },
    update(t) {
      let b = null;
      for (const q of bursts) if (t >= q.t0) b = q;
      const dt = b ? t - b.t0 : 99;
      if (!b || dt > 3.2) { mesh.visible = false; return; }
      mesh.visible = true;
      for (let i = 0; i < count; i++) {
        const a = hash(i * 3.1 + b.t0) * Math.PI * 2, up = 4.5 + hash(i * 7.7) * 4, out = (1.2 + hash(i * 5.3) * 2.6) * b.spread;
        const drag = 1 - Math.exp(-dt * 1.6);
        const x = b.x + Math.cos(a) * out * drag / 1.6 + Math.sin(dt * 3 + i) * 0.15 * dt;
        const z = b.z + Math.sin(a) * out * drag / 1.6;
        const y = Math.max(0.03, b.y + up * drag / 1.6 - 1.1 * dt * dt * 0.9 + Math.sin(dt * 5 + i) * 0.05);
        o.position.set(x, y, z);
        o.rotation.set(dt * (3 + hash(i) * 6), dt * (2 + hash(i + 9) * 5), hash(i + 4) * 6);
        const s = clamp(dt * 8) * (1 - clamp((dt - 2.6) / 0.6));
        o.scale.setScalar(Math.max(0.001, s));
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Dust puff on landings: a ring of soft grey blobs that expand and sink. */
export function dust(scene, count = 18) {
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.12, 1),
    new THREE.MeshStandardMaterial({ color: 0xc9c5bc, roughness: 1 }), count * 6);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const puffs = [];
  const o = new THREE.Object3D();
  return {
    add(t0, x, z, r = 0.6) { puffs.push({ t0, x, z, r }); },
    update(t) {
      let n = 0;
      for (const p of puffs) {
        const dt = t - p.t0;
        if (dt < 0 || dt > 0.9 || n >= 6) continue;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + hash(i + p.t0) * 0.3, rr = p.r + (1 - Math.exp(-dt * 5)) * (0.5 + hash(i * 3) * 0.4);
          o.position.set(p.x + Math.cos(a) * rr, 0.08 + dt * 0.25, p.z + Math.sin(a) * rr);
          o.scale.setScalar(Math.max(0.001, (0.7 + hash(i * 5) * 0.8) * (1 - dt / 0.9)));
          o.updateMatrix();
          mesh.setMatrixAt(n * count + i, o.matrix);
        }
        n++;
      }
      mesh.count = n * count;
      mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Drop from the sky with a landing bounce. Returns {y, landed, squash}. */
export function dropY(t, t0, y0, y1, dur = 0.55) {
  if (t < t0) return { y: y0, k: 0, squash: 1 };
  const k = (t - t0) / dur;
  if (k < 1) return { y: y1 + (y0 - y1) * (1 - k * k), k, squash: 1 };
  const b = t - t0 - dur;
  const bounce = Math.abs(Math.sin(b * 11)) * Math.exp(-b * 7) * 0.25 * (y0 - y1 > 0 ? 1 : 0);
  const squash = 1 - Math.sin(Math.min(1, b / 0.18) * Math.PI) * 0.12;
  return { y: y1 + bounce, k: 1, squash };
}
