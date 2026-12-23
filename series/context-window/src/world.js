// The one room this film happens in: a desk (the context window), a lamp, a faceless figure of light
// (the model), the helper's hands (the app) and the bookshelves (what was learned in training).
// Everything is a pure function of the values passed in each frame, so seeking and export are exact.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { hash, clamp, lerp, easeIO, SANS, MONO } from './engine.js';

export { THREE, RoundedBoxGeometry };
export const COL = {
  bg: 0x04070d, amber: 0xffb020, teal: 0x5eead4, cyan: 0x7dd3fc, violet: 0xb79bff, rose: 0xfb7185, green: 0x4ade80,
  red: 0xff5a5a, blue: 0x60a5fa, white: 0xf4f7fb, paper: 0xf1ede4, fig: 0xbcd4ff, hand: 0x8fd8ff, wood: 0x5a4334,
};
const SHEETS = [], TILES = []; // everything whose fade must not leak from one frame into another
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpP = v3(), tmpS = v3(), tmpC = new THREE.Color();

// ---------------------------------------------------------------- canvas textures
export function canvasTex(w, h, drawFn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
let glowT;
export const glowTex = () => glowT || (glowT = canvasTex(128, 128, (x, w) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.55)'); g.addColorStop(0.45, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, w);
}));

const wrap = (x, s, maxW) => {
  const out = []; let cur = '';
  for (const w of s.split(' ')) { const n = cur ? cur + ' ' + w : w; if (x.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; }
  if (cur) out.push(cur); return out;
};
/** Printed pages. kind decides the layout; o.text / o.title are real words where they matter. */
export function paperTex(kind, o = {}) {
  const w = o.w || 512, h = o.h || 700, seed = o.seed || 1;
  return canvasTex(w, h, x => {
    const base = o.bg || '#d9d4c7';
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(90,80,60,.12)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const m = w * 0.1; let y = m;
    const ink = o.ink || '#2c3442';
    const font = (s, wt = 600, mono) => { x.font = `${wt} ${s}px ${mono ? MONO : SANS}`; };
    const bars = (n, y0, lh, col = '#9aa3ad', x0 = m, ww = w - 2 * m) => {
      x.fillStyle = col;
      for (let i = 0; i < n; i++) { let px = x0; const end = x0 + ww * (i === n - 1 ? 0.55 : 0.88 + 0.12 * hash(seed + i)); let k = 0; while (px < end - 8) { const bw = Math.min(end - px, (18 + 60 * hash(seed * 7 + i * 13 + k++)) * w / 512); x.beginPath(); x.roundRect(px, y0 + i * lh, bw, lh * 0.36, 3); x.fill(); px += bw + 9 * w / 512; } }
    };
    x.textBaseline = 'top';
    if (kind === 'lines') {
      bars(o.n || 14, m * 1.1, (h - 2 * m) / (o.n || 14));
    } else if (kind === 'text' || kind === 'note') {
      const s = o.size || 44; font(s, o.weight || 700); x.fillStyle = ink; x.textAlign = o.align || 'left';
      if (o.title) { font(s * 0.62, 800); x.fillStyle = o.titleInk || '#6b7785'; x.fillText(o.title, o.align === 'center' ? w / 2 : m, y); y += s * 1.25; font(s, o.weight || 700); x.fillStyle = ink; }
      const lines = o.text.split('\n').flatMap(l => wrap(x, l, w - 2 * m));
      if (o.center) y = (h - lines.length * s * 1.25) / 2;
      for (const l of lines) { x.fillText(l, o.align === 'center' ? w / 2 : m, y); y += s * 1.25; }
      if (o.more) bars(o.more, y + s * 0.4, s * 0.9);
    } else if (kind === 'chat') {
      const rows = o.rows || 6, rh = (h - m) / rows;
      for (let i = 0; i < rows; i++) {
        const me = i % 2 === 0, bw = w * (0.5 + 0.22 * hash(seed + i * 3)), bh = rh * 0.7, bx = me ? w - m * 0.7 - bw : m * 0.7, by = m * 0.5 + i * rh;
        x.fillStyle = me ? '#cfe0f5' : '#dfe7e2'; x.beginPath(); x.roundRect(bx, by, bw, bh, bh * 0.28); x.fill();
        if (o.words && o.words[i]) { font(Math.min(bh * 0.3, w * 0.062), 700); x.fillStyle = '#26303d'; wrap(x, o.words[i], bw - 26).slice(0, 2).forEach((l, k) => x.fillText(l, bx + 13, by + bh * 0.16 + k * bh * 0.36)); }
        else bars(2, by + bh * 0.24, bh * 0.32, me ? '#8aa3c0' : '#95a79d', bx + 16, bw - 32);
      }
    } else if (kind === 'doc') {
      x.fillStyle = '#34507a'; x.fillRect(m, m, w - 2 * m, h * 0.05); bars(4, m + h * 0.09, h * 0.04);
      x.fillStyle = '#c9d4e2'; x.fillRect(m, m + h * 0.28, w - 2 * m, h * 0.2);
      x.fillStyle = '#5d86bb'; for (let i = 0; i < 6; i++) { const bh = h * 0.16 * (0.3 + 0.7 * hash(seed + i * 5)); x.fillRect(m + 16 + i * (w - 2 * m - 20) / 6, m + h * 0.47 - bh, (w - 2 * m) / 9, bh); }
      bars(7, m + h * 0.52, h * 0.046);
    } else if (kind === 'web') {
      x.fillStyle = '#dfe5ec'; x.fillRect(0, 0, w, h * 0.09);
      ['#e07a7a', '#d9b45f', '#7fbf8d'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(26 + i * 26, h * 0.045, 8, 0, 7); x.fill(); });
      x.fillStyle = '#fff'; x.beginPath(); x.roundRect(110, h * 0.02, w - 140, h * 0.05, 12); x.fill();
      x.fillStyle = '#a9c7b6'; x.fillRect(m * 0.6, h * 0.12, w - m * 1.2, h * 0.22); bars(9, h * 0.38, h * 0.058);
    } else if (kind === 'calendar') {
      x.fillStyle = '#d65b5b'; x.fillRect(0, 0, w, h * 0.24); x.fillStyle = '#fff'; font(h * 0.13, 800); x.textAlign = 'center'; x.fillText(o.month || 'TODAY', w / 2, h * 0.06);
      x.fillStyle = ink; font(h * 0.5, 800); x.fillText(o.day || '14', w / 2, h * 0.34);
    } else if (kind === 'scratch') {
      x.strokeStyle = '#55637a'; x.lineWidth = 5 * w / 512; x.lineCap = 'round';
      for (let i = 0; i < (o.n || 9); i++) {
        const yy = m + i * (h - 2 * m) / (o.n || 9), len = (w - 2 * m) * (0.4 + 0.55 * hash(seed + i)); x.beginPath();
        for (let k = 0; k <= 40; k++) { const px = m + (len * k) / 40, py = yy + Math.sin(k * 1.9 + i * seed) * 7 + (hash(i * 41 + k + seed) - 0.5) * 9; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
        if (hash(seed * 3 + i) > 0.72) { x.strokeStyle = '#c0565b'; x.beginPath(); x.moveTo(m, yy + 8); x.lineTo(m + len, yy - 6); x.stroke(); x.strokeStyle = '#55637a'; }
      }
    } else if (kind === 'wood') {
      x.fillStyle = '#54402f'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const yy = hash(i) * h, a = 0.05 + 0.1 * hash(i + 300); x.strokeStyle = hash(i + 700) > 0.5 ? `rgba(20,12,8,${a})` : `rgba(190,150,115,${a * 0.6})`; x.lineWidth = 1 + 3 * hash(i + 900); x.beginPath(); for (let k = 0; k <= 16; k++) { const px = (k / 16) * w, py = yy + Math.sin(k * 0.6 + i) * 5 + Math.sin(k * 0.23 + i * 3) * 9; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
      for (let i = 1; i < 5; i++) { x.fillStyle = 'rgba(8,5,4,.55)'; x.fillRect(0, (i * h) / 5, w, 2.5); }
    }
    if (o.after) o.after(x, w, h, { font, bars, m });
  });
}

/** Free-standing text on a transparent plane. */
export function labelTex(text, o = {}) {
  const s = o.px || 96, pad = s * 0.35;
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const f = `${o.weight || 800} ${s}px ${o.mono ? MONO : SANS}`; x.font = f; if (o.ls) x.letterSpacing = `${o.ls * s}px`;
  c.width = Math.ceil(x.measureText(text).width + pad * 2); c.height = Math.ceil(s * 1.35);
  x.font = f; if (o.ls) x.letterSpacing = `${o.ls * s}px`; x.fillStyle = o.color || '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center';
  x.fillText(text, c.width / 2 + (o.ls ? o.ls * s * 0.5 : 0), c.height * 0.53);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { t, ar: c.width / c.height };
}

// ---------------------------------------------------------------- small helpers on objects
export const put = (o, x, y, z, s = 1, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); if (typeof s === 'number') o.scale.setScalar(Math.max(s, 1e-4)); else o.scale.set(...s); o.rotation.set(rx, ry, rz); return o; };
export const vis3 = (o, k) => { o.visible = k > 0.004; if (o.material && !Array.isArray(o.material)) o.material.opacity = k * (o.userData.op ?? 1); return o; };

export function box(parent, w, h, d, color, o = {}) {
  const geo = o.r ? new RoundedBoxGeometry(w, h, d, 3, o.r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.6, metalness: o.metal ?? 0, emissive: o.emissive ?? 0, emissiveIntensity: o.ei ?? 1, transparent: !!o.transparent, map: o.map || null }));
  m.castShadow = o.cast ?? true; m.receiveShadow = o.receive ?? true; parent.add(m); return m;
}
export function glow(parent, color, s = 1, op = 1) {
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  m.scale.setScalar(s); m.userData.op = op; m.material.opacity = op; parent.add(m); return m;
}
export const setGlow = (gl, x, y, z, s, k) => { gl.position.set(x, y, z); gl.scale.setScalar(Math.max(s, 1e-3)); gl.material.opacity = k; gl.visible = k > 0.004; };
/** A flat text label in the world. h = letter-box height in world units. */
export function label3(parent, text, h = 0.4, o = {}) {
  const { t, ar } = labelTex(text, o);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(h * ar, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...(o.add ? { blending: THREE.AdditiveBlending } : {}) }));
  m.userData.w = h * ar; if (o.flat) m.rotation.x = -Math.PI / 2; parent.add(m); return m;
}
/** A sheet of paper lying flat (its top edge points away from the viewer, −z). bend curls it a little. */
export function sheet(parent, tex, w = 1, h = 1.37, o = {}) {
  const geo = new THREE.PlaneGeometry(w, h, 8, 8);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, b = o.bend ?? 0.012;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w, z = p.getZ(i) / h; p.setY(i, b * (x * x * 2.2 + z * z * 1.4) * w); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide, transparent: true, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: o.ei ?? 0.16 }));
  m.castShadow = true; m.receiveShadow = true; m.userData.w = w; m.userData.h = h; SHEETS.push(m); parent.add(m); return m;
}
/** A token tile: rounded slab with its word on the top face. */
const tileCache = new Map();
export function tile3(parent, text, color, o = {}) {
  const h = o.h || 0.34, px = 64;
  const c0 = document.createElement('canvas').getContext('2d'); c0.font = `700 ${px}px ${o.mono ? MONO : SANS}`;
  const w = o.w || Math.max(h * 1.1, (c0.measureText(text).width / px) * h * 0.56 + h * 0.62);
  const hex = '#' + new THREE.Color(color).getHexString();
  const key = [text, hex, w, h, o.mono, o.digits].join('|');
  let t = tileCache.get(key);
  if (!t) {
    t = canvasTex(Math.round((w / h) * 128), 128, (x, W2, H2) => {
      x.fillStyle = '#0b1826'; x.fillRect(0, 0, W2, H2); x.fillStyle = hex; x.globalAlpha = 0.34; x.fillRect(0, 0, W2, H2); x.globalAlpha = 1;
      x.strokeStyle = hex; x.lineWidth = 9; x.beginPath(); x.roundRect(6, 6, W2 - 12, H2 - 12, 26); x.stroke();
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      if (o.digits) { x.font = `700 26px ${MONO}`; x.fillStyle = hex; for (let r = 0; r < 4; r++) { let s = ''; for (let i = 0; i < W2 / 16; i++) s += Math.floor(hash(i * 3 + r * 17 + text.length * 7 + text.charCodeAt(0)) * 10) + (i % 3 === 2 ? ' ' : ''); x.fillText(s, W2 / 2, 22 + r * 28); } }
      else { x.font = `700 72px ${o.mono ? MONO : SANS}`; x.fillText(text, W2 / 2, H2 / 2 + 5); }
    });
    tileCache.set(key, t);
  }
  const th = o.t || h * 0.24;
  const side = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.42), roughness: 0.5, transparent: true, emissive: color, emissiveIntensity: 0.12 });
  const top = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, transparent: true, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: o.ei ?? 0.5 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, th, h), [side, side, top, side, side, side]);
  m.castShadow = true; m.userData.w = w; m.userData.h = h; m.userData.th = th; parent.add(m);
  m.userData.light = k => { top.emissiveIntensity = (o.ei ?? 0.5) + k * 1.3; side.emissiveIntensity = 0.12 + k; };
  TILES.push(m);
  m.userData.fade = k => { m.visible = k > 0.004; side.opacity = top.opacity = k; };
  return m;
}
/** Many copies of one shape. set(i, x,y,z, s|[sx,sy,sz], rx,ry,rz, color) then flush(). */
export function swarm(parent, geo, mat, n, o = {}) {
  const m = new THREE.InstancedMesh(geo, mat, n);
  m.frustumCulled = false; m.castShadow = o.cast ?? false; m.receiveShadow = o.receive ?? false; parent.add(m);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < n; i++) m.setColorAt(i, tmpC.set(o.color ?? 0xffffff));
  return {
    m, n,
    set(i, x, y, z, s = 1, rx = 0, ry = 0, rz = 0, color) {
      tmpP.set(x, y, z); if (typeof s === 'number') tmpS.setScalar(Math.max(s, 1e-5)); else tmpS.set(Math.max(s[0], 1e-5), Math.max(s[1], 1e-5), Math.max(s[2], 1e-5));
      tmpM.compose(tmpP, tmpQ.setFromEuler(tmpE.set(rx, ry, rz)), tmpS); m.setMatrixAt(i, tmpM);
      if (color !== undefined) m.setColorAt(i, color.isColor ? color : tmpC.set(color));
    },
    flush(count) { if (count !== undefined) m.count = count; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; },
  };
}
/** A glowing thread between two points with an arch; k0..k1 is the drawn part (0..1). */
const RAD = 6, SEG = 40;
export function cable(parent, color, o = {}) {
  const mk = (blend, op) => {
    const geo = new THREE.BufferGeometry(); const idx = [];
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * RAD * 3), 3));
    for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * RAD + j, b = i * RAD + (j + 1) % RAD; idx.push(a, b, a + RAD, b, b + RAD, a + RAD); }
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: blend, depthWrite: false, toneMapped: false })); m.frustumCulled = false; m.userData.op = op; parent.add(m); return m;
  };
  const core = mk(THREE.NormalBlending, 1), halo = mk(THREE.AdditiveBlending, o.halo ?? 0.22);
  const P = v3(), T = v3(), N1 = v3(), B = v3(), UP = v3(0.13, 1, 0.21).normalize(), a = v3(), b = v3(), c = v3();
  return {
    core, halo,
    set(A, D, arch = 1, k0 = 0, k1 = 1, r = 0.02, op = 1, wob = 0) {
      const on = op > 0.004 && k1 - k0 > 0.002; core.visible = halo.visible = on; if (!on) return; const hr = r > 0.03 ? 1.9 : 3.4;
      a.copy(A); b.copy(D); c.addVectors(a, b).multiplyScalar(0.5); if (arch.isVector3) c.add(arch); else c.y += arch * 2;
      for (const [m, rr] of [[core, r], [halo, r * hr]]) {
        const pos = m.geometry.attributes.position;
        for (let i = 0; i <= SEG; i++) {
          const u = lerp(k0, k1, i / SEG), q = 1 - u;
          P.set(0, 0, 0).addScaledVector(a, q * q).addScaledVector(c, 2 * q * u).addScaledVector(b, u * u);
          if (wob) P.y += Math.sin(u * 40 + wob * 9) * 0.02;
          T.set(0, 0, 0).addScaledVector(a, -2 * q).addScaledVector(c, 2 * q - 2 * u).addScaledVector(b, 2 * u).normalize();
          N1.crossVectors(T, UP).normalize(); B.crossVectors(T, N1);
          const taper = rr * Math.min(1, (i + 0.5) * 0.4, (SEG - i + 0.5) * 0.4);
          for (let j = 0; j < RAD; j++) { const an = (j / RAD) * Math.PI * 2, ca = Math.cos(an) * taper, sa = Math.sin(an) * taper; pos.setXYZ(i * RAD + j, P.x + N1.x * ca + B.x * sa, P.y + N1.y * ca + B.y * sa, P.z + N1.z * ca + B.z * sa); }
        }
        pos.needsUpdate = true; m.material.opacity = m.userData.op * op;
      }
    },
    color(hex) { core.material.color.set(hex); halo.material.color.set(hex); },
    point(A, D, arch, u, out = v3()) { const cc = v3().addVectors(A, D).multiplyScalar(0.5); if (arch.isVector3) cc.add(arch); else cc.y += arch * 2; const q = 1 - u; return out.set(0, 0, 0).addScaledVector(A, q * q).addScaledVector(cc, 2 * q * u).addScaledVector(D, u * u); },
  };
}

/** Light body: bright at the edges, see-through in the middle. */
export function lightMat(color, o = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: o.depthWrite ?? true, side: o.side ?? THREE.FrontSide, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uC: { value: new THREE.Color(color) }, uT: { value: new THREE.Color(color) }, uTint: { value: 0 }, uO: { value: 1 }, uBase: { value: o.base ?? 0.32 }, uRim: { value: o.rim ?? 1 }, uP: { value: o.p ?? 2.2 }, uTime: { value: 0 }, uCut: { value: 0 } },
    vertexShader: 'varying vec3 vN,vV,vP; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
    fragmentShader: `varying vec3 vN,vV,vP; uniform vec3 uC,uT; uniform float uTint,uO,uBase,uRim,uP,uTime,uCut;
      void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),uP); vec3 body=mix(uC*.3,uC*1.05,f)*(.82+.18*smoothstep(-1.6,1.6,vP.y)); float core=smoothstep(.95,.0,length(vP.xy*vec2(1.1,.8)-vec2(0.,.1)));
      body=mix(body,uT*(.45+f*.9+core*.5),uTint); float a=(uBase+uTint*.3+f*uRim)*uO; a*=1.-smoothstep(0.,1.,uCut*1.6-.3+.25*sin(vP.y*60.+uTime*4.)); 
      gl_FragColor=vec4(body,clamp(a,0.,1.)); #include <colorspace_fragment>
      }`.replace('; #include', ';\n#include'),
  });
}

// ---------------------------------------------------------------- the room
export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setClearColor(COL.bg, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(COL.bg, 16, 60);
  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 1200);
  const W = { THREE, renderer, scene, camera };

  // lights
  const hemi = new THREE.HemisphereLight(0x6f8fc0, 0x0a0c14, 0.55); scene.add(hemi);
  const key = new THREE.SpotLight(0xfff1e0, 220, 60, 0.75, 0.85, 1.7);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.012; key.shadow.camera.near = 1; key.shadow.camera.far = 30; key.shadow.radius = 4;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x7f9fe0, 0.4); rim.position.set(-6, 5, -9); scene.add(rim);

  const sun = new THREE.DirectionalLight(0xfff0dc, 0); sun.position.set(-20, 40, 30); scene.add(sun, sun.target);
  W.sun = (k, x = -20, y = 40, z = 30) => { sun.intensity = k; sun.position.set(x, y, z); };

  // floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x0b111b, roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.6; floor.receiveShadow = true; scene.add(floor);

  // desk = context window
  const desk = new THREE.Group(); scene.add(desk);
  const wood = paperTex('wood', { w: 1024, h: 512 }); wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
  const topMat = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.82, color: 0xffffff });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x2e221b, roughness: 0.7 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1, 0.22, 1), [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]); top.position.y = -0.11; top.receiveShadow = true; top.castShadow = true; desk.add(top);
  const legs = [0, 1, 2, 3].map(() => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.5, 0.24), sideMat); desk.add(l); return l; });
  const edgeMat = new THREE.MeshBasicMaterial({ color: COL.teal, transparent: true, toneMapped: false });
  const edgeHalo = new THREE.MeshBasicMaterial({ color: COL.teal, map: canvasTex(8, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#000'); g.addColorStop(0.4, '#333'); g.addColorStop(0.5, '#fff'); g.addColorStop(0.6, '#333'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const edges = [0, 1, 2, 3].map(() => { const e = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), edgeMat), h = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), edgeHalo); desk.add(e, h); return [e, h]; });
  const cw = label3(desk, 'CONTEXT WINDOW', 0.5, { px: 110, ls: 0.22, color: '#8ff5e4' }); cw.material.clippingPlanes = null;
  const cwW = cw.userData.w; const cwGeoU = cw.geometry.attributes.uv, cwGeoP = cw.geometry.attributes.position;

  // lamp
  const lamp = new THREE.Group(); scene.add(lamp);
  const shade = new THREE.Mesh(new THREE.LatheGeometry([[0.16, 0.62], [0.24, 0.6], [0.42, 0.3], [0.86, 0], [0.82, 0], [0.38, 0.28], [0.2, 0.5]].map(p => new THREE.Vector2(...p)), 40), new THREE.MeshStandardMaterial({ color: 0x24414b, roughness: 0.35, metalness: 0.5, side: THREE.DoubleSide })); lamp.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff6e8, toneMapped: false })); bulb.position.y = 0.12; lamp.add(bulb);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 12), new THREE.MeshStandardMaterial({ color: 0x1b2530 })); cord.position.y = 6.6; lamp.add(cord);
  const bulbGlow = glow(lamp, 0xfff0dc, 3.2, 0.7);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 4.6, 5.4, 48, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uO: { value: 1 } },
    vertexShader: 'varying vec2 vU; varying vec3 vN,vV; void main(){ vU=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'varying vec2 vU; varying vec3 vN,vV; uniform float uO; void main(){ float e=pow(abs(dot(normalize(vN),normalize(vV))),1.6); gl_FragColor=vec4(vec3(1.,.93,.82),pow(vU.y,1.7)*e*.16*uO); }' }));
  cone.position.y = -2.7; lamp.add(cone);

  // figure = model
  const fig = new THREE.Group(); scene.add(fig);
  const figMat = lightMat(COL.fig, { base: 0.72, rim: 0.6, p: 1.35 });
  const bust = new THREE.LatheGeometry(new THREE.SplineCurve([[0.02, 1.04], [0.22, 1.02], [0.25, 0.86], [0.26, 0.72], [0.42, 0.58], [0.82, 0.42], [1.06, 0.18], [1.12, -0.15], [1.06, -0.7], [0.98, -1.3], [0.94, -2.0]].map(p => new THREE.Vector2(...p))).getPoints(40).reverse(), 48); bust.scale(1, 1, 0.55);
  const bustM = new THREE.Mesh(bust, figMat); fig.add(bustM);
  const headG = new THREE.SphereGeometry(0.52, 40, 30); headG.scale(0.86, 1.12, 0.92);
  const head = new THREE.Mesh(headG, figMat); head.position.y = 1.5; fig.add(head);
  const figGlow = glow(fig, COL.fig, 6.5, 0.16);
  // the machine inside: points on the same shape, joined by short links
  const mp = [], sampler = (geo, dy, n, s0) => { const p = geo.attributes.position; for (let i = 0; i < n; i++) { const k = Math.floor(hash(i * 1.7 + s0) * p.count), k2 = Math.min(p.count - 1, k + 1), u = hash(i + s0 * 3), sh = 0.25 + 0.72 * Math.sqrt(hash(i * 5.1 + s0)); mp.push(v3(lerp(p.getX(k), p.getX(k2), u) * sh, lerp(p.getY(k), p.getY(k2), u) + dy, lerp(p.getZ(k), p.getZ(k2), u) * sh)); } };
  sampler(bust, 0, 640, 1); const nBust = mp.length; sampler(headG, 1.5, 260, 9);
  const mGeo = new THREE.BufferGeometry().setFromPoints(mp);
  const mPts = new THREE.Points(mGeo, new THREE.PointsMaterial({ color: 0x9fe8ff, size: 0.17, map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); fig.add(mPts);
  const lk = []; for (let i = 0; i < mp.length; i++) { const near = []; for (let j = i + 1; j < (i < nBust ? nBust : mp.length); j++) { const d = mp[i].distanceTo(mp[j]); if (d < 0.3 && d > 0.07) near.push([d, j]); } near.sort((a, b) => a[0] - b[0]); near.slice(0, 3).forEach(([, j]) => lk.push(mp[i], mp[j])); }
  const mLn = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lk), new THREE.LineBasicMaterial({ color: 0x4fb8d8, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); fig.add(mLn);

  // bookshelves = training
  const shelves = new THREE.Group(); scene.add(shelves);
  const bw = 5, rows = 16, per = 20, NB = bw * rows * per, bookC = [0x53617c, 0x47696b, 0x665c80, 0x7d5560, 0x5b7060, 0x7b7568, 0x46566f, 0x80705c, 0x8a5a4a];
  const books = swarm(shelves, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.75, emissive: 0x141c2c, emissiveIntensity: 0.5 }), NB);
  const planks = swarm(shelves, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x1b222e, roughness: 0.8 }), bw * (rows + 1) + bw + 1, { color: 0x2a3444 });
  let bi = 0, pi2 = 0; const CW = 4.2, RH = 1.25;
  for (let c = 0; c < bw; c++) for (let r = 0; r < rows; r++) { let x = (c - bw / 2) * CW + 0.16; for (let i = 0; i < per; i++) { const w = 0.12 + 0.12 * hash(bi + 0.5), h = 0.72 + 0.34 * hash(bi * 2.3); const tilt = hash(bi * 9.1) > 0.94 ? 0.12 : 0; books.set(bi, x + w / 2, r * RH + h / 2 + 0.03, 0, [w * 0.94, h, 0.62], 0, 0, tilt, bookC[Math.floor(hash(bi * 7.7) * bookC.length)]); x += w + 0.012; bi++; } }
  for (let c = 0; c < bw; c++) for (let r = 0; r <= rows; r++) planks.set(pi2++, (c - bw / 2 + 0.5) * CW, r * RH - 0.02, 0, [CW, 0.07, 0.85]);
  for (let c = 0; c <= bw; c++) planks.set(pi2++, (c - bw / 2) * CW, rows * RH / 2, 0, [0.09, rows * RH, 0.85]);
  books.flush(); planks.flush();
  const shelfLight = new THREE.PointLight(0xb9ccff, 0, 40, 1.4); scene.add(shelfLight);

  // hands = helper
  const mkHand = side => {
    const gg = new THREE.Group(), mat = lightMat(COL.hand, { base: 0.4, rim: 1, p: 1.5 });
    const add = (geo, x, y, z, rx = 0, ry = 0, rz = 0, par = gg) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); par.add(m); return m; };
    const palm = new THREE.SphereGeometry(0.42, 24, 18); palm.scale(1, 0.42, 1.12); add(palm, 0, 0, 0);
    const fingers = [-0.27, -0.09, 0.09, 0.27].map((x, i) => { const f = new THREE.Group(); f.position.set(x, 0.02, -0.4); gg.add(f); const L = [0.34, 0.42, 0.4, 0.3][i]; add(new THREE.CapsuleGeometry(0.085, L, 6, 12), 0, 0, -L / 2, Math.PI / 2, 0, 0, f); const f2 = new THREE.Group(); f2.position.z = -L - 0.02; f.add(f2); add(new THREE.CapsuleGeometry(0.076, L * 0.8, 6, 12), 0, 0, -L * 0.42, Math.PI / 2, 0, 0, f2); return [f, f2, x]; });
    const th = new THREE.Group(); th.position.set(-0.36 * side, 0, 0.02); gg.add(th); add(new THREE.CapsuleGeometry(0.095, 0.42, 6, 12), 0, 0, -0.24, Math.PI / 2, 0, 0, th);
    const arm = new THREE.CylinderGeometry(0.24, 0.34, 2.6, 24, 1, true); add(arm, 0, 0.0, 1.6, Math.PI / 2, 0, 0);
    const gl = glow(gg, COL.hand, 2.6, 0.2); scene.add(gg);
    return { g: gg, mat, set(x, y, z, o = {}) { const k = o.k ?? 1; gg.visible = k > 0.004; put(gg, x, y, z, o.s ?? 1, o.rx || 0, o.ry || 0, o.rz || 0); mat.uniforms.uO.value = k; gl.material.opacity = 0.2 * k; const c = o.curl ?? 0.25; fingers.forEach(([f, f2, fx]) => { f.rotation.set(-c, -fx * 0.5 * (1 - c), 0); f2.rotation.x = -c * 1.3; }); th.rotation.set(-c * 0.6, 0.75 * side * (1 - c * 0.5), 0); } };
  };
  W.hands = [mkHand(-1), mkHand(1)];

  // the amber note, the film's one thread
  const noteTex = canvasTex(512, 300, (x, w, h) => { x.fillStyle = '#ffa812'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(160,80,0,.2)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#3a2200'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 104px ${SANS}`; x.fillText('Mia', w / 2, h * 0.33); x.font = `700 60px ${SANS}`; x.fillText('no peanuts', w / 2, h * 0.7); });
  W.noteTex = noteTex;
  W.mkNote = (parent, w = 1.05) => {
    const gg = new THREE.Group(); parent.add(gg);
    const m = sheet(gg, noteTex, w, w * 0.586, { bend: 0.05, ei: 0.75 }); const gl = glow(gg, COL.amber, w * 2.6, 0.5); gl.position.y = 0.05;
    const L = new THREE.PointLight(COL.amber, 0, 5, 1.8); L.position.y = 0.6; gg.add(L);
    return { g: gg, m, gl, set(x, y, z, o = {}) { const k = o.k ?? 1; gg.visible = k > 0.004; put(gg, x, y, z, o.s ?? 1, o.rx || 0, o.ry || 0, o.rz || 0); m.material.opacity = k; const lit = o.lit ?? 0.5; m.material.emissiveIntensity = 0.1 + lit * 0.45; gl.material.opacity = k * lit * 0.8; gl.scale.setScalar(w * (2 + lit * 1.6)); L.intensity = k * lit * 1.4; } };
  };

  // ---------------------------------------------------------------- per-frame setters
  W.shot = (p, t, fov = 38, roll = 0, T = 0) => {
    const d = Math.hypot(p[0] - t[0], p[1] - t[1], p[2] - t[2]) * 0.0035;
    camera.position.set(p[0] + Math.sin(T * 0.37) * d, p[1] + Math.sin(T * 0.29 + 1) * d, p[2] + Math.cos(T * 0.33) * d);
    camera.up.set(0, 1, 0); const vert = Math.abs(p[0] - t[0]) < 0.02 && Math.abs(p[2] - t[2]) < 0.02; if (vert) camera.up.set(0, 0, -1);
    camera.lookAt(t[0], t[1], t[2]); if (roll) camera.rotateZ(roll);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
  };
  /** Keyframed camera: [[time, [px,py,pz], [tx,ty,tz], fov?], …], eased between keys. */
  W.camera = camera;
  W.path = (t, keys, T = t) => {
    let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], k = a === b ? 0 : easeIO(clamp((t - a[0]) / (b[0] - a[0])));
    W.shot(a[1].map((v, j) => lerp(v, b[1][j], k)), a[2].map((v, j) => lerp(v, b[2][j], k)), lerp(a[3] ?? 38, b[3] ?? 38, k), 0, T);
  };
  const st = {};
  W.desk = (o = {}) => {
    const w = o.w ?? 9, d = o.d ?? 5.4, k = o.k ?? 1; desk.visible = k > 0.004; if (!desk.visible) return;
    desk.position.set(o.x || 0, o.y || 0, o.z || 0); top.scale.set(w, 1, d);
    wood.repeat.set(w / 9, d / 5.4);
    legs.forEach((l, i) => l.position.set((i % 2 ? 1 : -1) * (w / 2 - 0.3), -1.45, (i < 2 ? 1 : -1) * (d / 2 - 0.3)));
    const f = o.frame ?? 0, th = o.th ?? 0.035; edgeMat.opacity = clamp(f); edgeHalo.opacity = clamp(f) * 0.6;
    const E = [[0, d / 2, w, th], [0, -d / 2, w, th], [w / 2, 0, th, d], [-w / 2, 0, th, d]];
    edges.forEach(([e, h], i) => { const [x, z, sx, sz] = E[i]; e.visible = h.visible = f > 0.004; e.position.set(x, 0.01, z); e.scale.set(sx + (i < 2 ? th : 0), 0.05, sz); h.position.set(x, 0.045, z); const len = i < 2 ? sx : sz; h.scale.set(len, 1, th * 22); h.rotation.y = i < 2 ? 0 : Math.PI / 2; });
    const L = clamp(o.label ?? 0); cw.visible = L > 0.004; if (cw.visible) { const hw = cwW / 2; for (const i of [1, 3]) { cwGeoU.setX(i, L); cwGeoP.setX(i, -hw + cwW * L); } cwGeoU.needsUpdate = cwGeoP.needsUpdate = true; const s = (o.labelS ?? 1); cw.scale.setScalar(s); cw.rotation.set(-Math.PI / 2, 0, 0); cw.position.set(0, 0.03, d / 2 - 0.42 * s); }
    topMat.color.setScalar(o.bright ?? 1);
  };
  let lampTop = -99; // the lamp hides when this frame's camera is above it (decided in finish)
  W.lamp = (o = {}) => {
    const k = o.k ?? 1; const sw = o.swing || 0; lampTop = (o.body ?? 1) > 0.004 ? (o.y ?? 5) - 0.4 : -99;
    lamp.position.set((o.x || 0) + sw, o.y ?? 5, o.z ?? -0.2); lamp.rotation.z = sw * 0.12;
    key.position.set((o.x || 0) + sw, (o.y ?? 5) + (o.lift ?? 1.4), o.z ?? 0.1); key.target.position.set((o.tx ?? o.x ?? 0), 0, o.tz ?? 0); key.target.updateMatrixWorld();
    key.intensity = 150 * k * (o.power ?? 1); key.angle = o.angle ?? 0.82; key.color.set(o.color ?? 0xfff1e0);
    bulb.material.color.setScalar(0.1 + 0.9 * clamp(k)); bulbGlow.material.opacity = 0.65 * clamp(k); cone.material.uniforms.uO.value = clamp(k) * (o.cone ?? 1);
  };
  W.figure = (o = {}) => {
    const k = o.k ?? 1; fig.visible = k > 0.004; if (!fig.visible) return;
    put(fig, o.x || 0, o.y ?? 0.75, o.z ?? -3.7, o.s ?? 1.15, o.lean || 0, o.ry || 0, 0);
    const m = clamp(o.machine || 0), u = figMat.uniforms; u.uO.value = k * (1 - 0.86 * m); figMat.depthWrite = m < 0.02; u.uTint.value = clamp(o.tint || 0); u.uT.value.set(o.color ?? COL.fig); u.uTime.value = o.t || 0;
    head.rotation.x = o.nod || 0; head.position.z = (o.nod || 0) * 0.35; head.rotation.y = o.turn || 0; head.position.y = 1.5 - Math.abs(o.nod || 0) * 0.12 + Math.sin((o.t || 0) * 1.1) * 0.012;
    figGlow.material.opacity = k * (0.12 + 0.22 * clamp(o.tint || 0)); figGlow.material.color.set(o.tint > 0.3 ? (o.color ?? COL.fig) : COL.fig);
    mPts.visible = mLn.visible = m > 0.01; mPts.material.opacity = m * k * (0.75 + 0.2 * Math.sin((o.t || 0) * 3)); mLn.material.opacity = m * k * 0.5;
  };
  W.shelves = (o = {}) => { const k = o.k ?? 1; shelves.visible = k > 0.004; shelves.position.set(o.x || 0, -2.6 - (1 - k) * 22, o.z ?? -9.5); shelfLight.position.set(o.x || 0, 5, (o.z ?? -9.5) + 5); shelfLight.intensity = 26 * k * (o.light ?? 1); shelves.scale.setScalar(o.s ?? 1); };
  /** Start of every frame: everything shared is switched off until a section asks for it. */
  W.finish = () => { lamp.visible = camera.position.y < lampTop; for (const m of SHEETS) { const o = m.material.opacity; if (o < 0.02 && m.visible) { m.visible = false; m.userData.hid = true; } m.castShadow = o > 0.55; } for (const m of TILES) m.castShadow = m.material[2].opacity > 0.55; };
  W.begin = () => { for (const m of SHEETS) { m.material.opacity = 1; if (m.userData.hid) { m.visible = true; m.userData.hid = false; } } desk.visible = fig.visible = shelves.visible = false; lampTop = -99; key.intensity = 0; sun.intensity = 0; shelfLight.intensity = 0; W.hands.forEach(h => { h.g.visible = false; }); floor.visible = true; hemi.intensity = 0.45; rim.intensity = 0.4; scene.fog.near = 16; scene.fog.far = 60; floor.position.y = -2.6; renderer.toneMappingExposure = 1.12; };
  W.ambient = (h, r = 0.4, near = 16, far = 60) => { hemi.intensity = h; rim.intensity = r; scene.fog.near = near; scene.fog.far = far; };
  W.floor = on => { floor.visible = on; };
  /** World point → film pixels (1920×1080), for text pinned to something in the room. */
  W.px = p => { W.pinned = true; const q = tmpP.copy(p).project(camera); return { x: (q.x * 0.5 + 0.5) * 1920, y: (-q.y * 0.5 + 0.5) * 1080, on: q.z < 1 }; };
  W.group = () => { const gg = new THREE.Group(); gg.visible = false; scene.add(gg); return gg; };
  return W;
}
