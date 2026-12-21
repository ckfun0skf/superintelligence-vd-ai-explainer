// "A river bank is not a savings bank": a green meadow with a winding river, until a savings bank lands on it.
import { THREE, RoundedBoxGeometry, M, COL, Label, dropY } from '../../nn-short-snake/src/world.js';
import { clamp, lerp, easeIO, easeOut, hash } from '../../nn-short-snake/src/engine.js';
import { popIn } from '../../nn-short-snake/src/timeline.js';
import { textBlock, mesh } from './parts.js';

const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const riverX = z => 0.35 + 1.5 * Math.sin(z * 0.3 + 0.4) + 0.5 * Math.sin(z * 0.75);
const ground = (x, z) => {
  const far = Math.hypot(x, z * 0.8), hills = ss(9, 34, far) * ss(1.5, 14, Math.abs(x - riverX(z))) * (2.6 + 1.7 * Math.sin(x * 0.17 + 1) + 1.4 * Math.cos(z * 0.13 + x * 0.08));
  const land = 0.1 * Math.sin(x * 0.9 + z * 0.4) * Math.cos(z * 0.7) * ss(2.5, 5, far) + hills;
  return lerp(-0.7, land, ss(0.75, 1.5, Math.abs(x - riverX(z))));
};

export function createMeadow(g, T, { from, mark, X }) {
  // ---- land, water and plants
  const geo = new THREE.PlaneGeometry(90, 90, 220, 220); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), lush = new THREE.Color(0x4f9a2f), sunny = new THREE.Color(0x8fc24a), mud = new THREE.Color(0xa88a5c);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = ground(x, z); p.setY(i, y);
    c.copy(lush).lerp(sunny, clamp(0.5 + 0.35 * Math.sin(x * 0.7) * Math.cos(z * 0.5) + (hash(i) - 0.5) * 0.5)).lerp(mud, 1 - ss(-0.35, -0.02, y)); c.toArray(col, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); land.receiveShadow = true; g.add(land);
  const uT = { value: 0 }, water = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: 0x2f9fe0, roughness: 0.12, metalness: 0.25 }));
  water.material.onBeforeCompile = s => {
    s.uniforms.uT = uT; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vW;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uT; varying vec3 vW;\nvoid main() {')
      .replace('#include <normal_fragment_maps>', 'float w1 = sin(vW.z*5.0 - uT*4.0 + sin(vW.x*3.0)*1.5), w2 = sin(vW.x*9.0 + vW.z*3.0 - uT*5.0); normal = normalize(normal + vec3(w2*0.10, 0.0, w1*0.12));')
      .replace('#include <color_fragment>', '#include <color_fragment>\n float f = sin(vW.z*2.6 - uT*3.2 + sin(vW.x*4.0 + uT)*0.9) * sin(vW.x*7.0 + vW.z*1.3); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.85,0.96,1.0), smoothstep(0.86, 1.0, f)*0.6);');
  };
  water.rotation.x = -Math.PI / 2; water.position.y = -0.24; g.add(water);

  const o = new THREE.Object3D(), inst = (gm, mat, n, put, shadow = true) => {
    const m = new THREE.InstancedMesh(gm, mat, n); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; let k = 0;
    for (let i = 0; k < n && i < n * 12; i++) { o.rotation.set(0, 0, 0); o.scale.setScalar(1); if (put(i, k) === false) continue; o.updateMatrix(); m.setMatrixAt(k++, o.matrix); }
    m.count = k; g.add(m); return m;
  };
  const dry = (x, z, w = 1.6) => Math.abs(x - riverX(z)) > w;
  const blade = new THREE.ConeGeometry(0.035, 0.3, 4); blade.translate(0, 0.15, 0);
  const grass = inst(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), 6500, i => {
    const x = (hash(i * 1.3) - 0.5) * 16, z = 9.5 - hash(i * 2.7) * 20; if (!dry(x, z, 1.25)) return false;
    o.position.set(x, ground(x, z) - 0.02, z); o.rotation.set((hash(i) - 0.5) * 0.7, hash(i * 5) * 6, (hash(i * 3) - 0.5) * 0.7); o.scale.setScalar(0.6 + hash(i * 7) * 0.9);
  }, false);
  for (let i = 0; i < grass.count; i++) grass.setColorAt(i, c.copy(lush).lerp(sunny, hash(i * 4.1)));
  const spots = []; for (let i = 0; spots.length < 34 && i < 600; i++) { const x = (hash(i * 9.1) - 0.5) * 30, z = 1 - hash(i * 4.7) * 26; if (dry(x, z, 2.4) && Math.hypot(x, z) > 4.6) spots.push([x, z, 0.8 + hash(i) * 0.9]); }
  const trunk = new THREE.CylinderGeometry(0.09, 0.14, 1.1, 8); trunk.translate(0, 0.55, 0);
  inst(trunk, new THREE.MeshStandardMaterial({ color: 0x7a5230, roughness: 0.9 }), spots.length, i => { const q = spots[i]; if (!q) return false; o.position.set(q[0], ground(q[0], q[1]) - 0.05, q[1]); o.scale.setScalar(q[2]); });
  const leaf = inst(new THREE.IcosahedronGeometry(0.62, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), spots.length * 3, i => { const q = spots[Math.floor(i / 3)]; if (!q) return false; const k = i % 3; o.position.set(q[0] + [0, 0.35, -0.32][k] * q[2], ground(q[0], q[1]) + [1.75, 1.35, 1.3][k] * q[2], q[1] + [0, 0.15, 0.1][k]); o.scale.setScalar(q[2] * [1, 0.75, 0.7][k]); });
  for (let i = 0; i < leaf.count; i++) leaf.setColorAt(i, c.set(0x2f8a3a).lerp(sunny, hash(Math.floor(i / 3) * 3.3) * 0.6));
  const fl = inst(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), 130, i => { const x = (hash(i * 6.1) - 0.5) * 11, z = 8 - hash(i * 8.3) * 13; if (!dry(x, z, 1.5)) return false; o.position.set(x, ground(x, z) + 0.26, z); });
  for (let i = 0; i < fl.count; i++) fl.setColorAt(i, c.set([0xffffff, 0xffd93b, 0xff7eb6][i % 3]));
  inst(new THREE.IcosahedronGeometry(0.22, 1), new THREE.MeshStandardMaterial({ color: 0xaab0b3, roughness: 0.9, flatShading: true }), 40, i => { const z = 9 - i * 0.55, s = i % 2 ? 1 : -1, x = riverX(z) + s * (1.12 + hash(i) * 0.2); o.position.set(x, -0.16, z); o.rotation.set(i, i * 2, 0); o.scale.set(1 + hash(i), 0.7, 1); });

  // ---- the savings bank: steps, columns, pediment, a gold coin
  const bank = new THREE.Group(), stone = new THREE.MeshStandardMaterial({ color: 0xf1e8d6, roughness: 0.55 }), shade = new THREE.MeshStandardMaterial({ color: 0xcdbfa6, roughness: 0.6 });
  g.add(bank);
  bank.add(mesh(new RoundedBoxGeometry(4.3, 0.24, 3.3, 2, 0.03), stone, 0, 0.0, 0), mesh(new RoundedBoxGeometry(4.0, 0.2, 3.0, 2, 0.03), stone, 0, 0.2, 0), mesh(new RoundedBoxGeometry(3.7, 0.18, 2.7, 2, 0.03), stone, 0, 0.38, 0),
    mesh(new THREE.BoxGeometry(3.2, 1.7, 2.0), shade, 0, 1.3, -0.25), mesh(new RoundedBoxGeometry(3.7, 0.42, 2.7, 2, 0.03), stone, 0, 2.36, 0), mesh(new RoundedBoxGeometry(0.85, 1.35, 0.1, 2, 0.04), M.black, 0, 1.13, 0.78));
  for (const x of [-1.5, -0.8, 0.8, 1.5]) bank.add(mesh(new THREE.CylinderGeometry(0.15, 0.18, 1.7, 24), stone, x, 1.3, 1.08), mesh(new THREE.BoxGeometry(0.44, 0.1, 0.44), stone, x, 2.11, 1.08), mesh(new THREE.BoxGeometry(0.46, 0.1, 0.46), stone, x, 0.5, 1.08));
  const tri = new THREE.Shape(); tri.moveTo(-1.95, 0); tri.lineTo(1.95, 0); tri.lineTo(0, 0.95); tri.closePath();
  const ped = new THREE.ExtrudeGeometry(tri, { depth: 2.7, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 }); ped.translate(0, 0, -1.35); bank.add(mesh(ped, stone, 0, 2.6, 0));
  const coin = mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.1, 32), M.amber, 0, 2.94, 1.42); coin.rotation.x = Math.PI / 2; bank.add(coin);
  const dl = new Label({ w: 0.4, h: 0.4, color: '#6b4200', size: 0.9 }); dl.set('$'); dl.mesh.position.set(0, 2.93, 1.48); bank.add(dl.mesh);
  const sign = new Label({ w: 3.4, h: 0.36, color: '#5b4a2c', size: 0.72, font: 'Georgia, serif' }); sign.set('SAVINGS BANK'); sign.mesh.position.set(0, 2.36, 1.37); bank.add(sign.mesh);

  // ---- the words above, and the splash
  const wBank = textBlock('bank', { h: 0.72, w: 1.7 }), wRiver = textBlock('river', { h: 0.72, w: 1.85, color: 0x38bdf8 }), wSave = textBlock('savings', { h: 0.72, w: 2.15, color: COL.amber }); g.add(wBank, wRiver, wSave);
  const ND = 130, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({ color: 0x9fdcff, roughness: 0.1, emissive: 0x2a6f9c, emissiveIntensity: 0.35 }), ND); drops.frustumCulled = false; g.add(drops);
  const c0 = new THREE.Color(0xe9eef2), c1 = new THREE.Color(0x38bdf8), c2 = new THREE.Color(COL.amber);
  const hit = T.savings - 0.02, fall = 0.42, Y = 4.75;
  mark('pop', T.around + 0.2); mark('dropSmall', T.river + 0.3); mark('hum', from + 0.2); mark('whoosh', hit - 0.35); mark('drop', hit); mark('stamp', hit); mark('crash', hit); mark('pop', hit + 0.4); mark('chime', hit + 0.55);

  return t => {
    uT.value = t;
    const q = t - hit, d = dropY(t, hit - fall, 15, 0.02, fall);
    bank.visible = t > hit - fall; bank.position.y = d.y; bank.scale.set(1 / Math.sqrt(d.squash), d.squash, 1 / Math.sqrt(d.squash)); bank.rotation.z = q > 0 ? Math.sin(q * 22) * 0.012 * Math.exp(-q * 5) : 0;
    const jolt = q > 0 ? Math.abs(Math.sin(q * 9)) * Math.exp(-q * 6) * 0.35 : 0;
    // "bank" waits alone; "river" joins it; the building knocks "river" away and "savings" takes its place
    const rk = dropY(t, T.river - 0.1, 11, Y, 0.38), sk = dropY(t, hit + 0.02, 12, Y, 0.38), pair = easeIO(clamp((t - T.river + 0.15) / 0.3)), wide = easeOut(clamp(q / 0.3));
    const b0 = popIn(t, T.around + 0.1, 0.4); wBank.visible = t > T.around + 0.1; wBank.scale.setScalar(b0);
    wBank.position.set(lerp(0, lerp(0.98, 1.13, wide), pair), Y + Math.sin(t * 2) * 0.03 + jolt, 1.7); wBank.box.material.color.copy(c0).lerp(c1, easeIO(clamp((t - T.river - 0.3) / 0.3))).lerp(c2, easeIO(clamp((q - 0.35) / 0.3)));
    wRiver.visible = t > T.river - 0.1 && q < 1.0; const a = Math.max(0, q);
    wRiver.position.set(-0.86 - a * 4.5, rk.y + a * 2.2 - a * a * 6 + (a ? 0 : Math.sin(t * 2) * 0.03), 1.7 + a * 1.5); wRiver.rotation.set(a * 3, 0, a * 5); wRiver.scale.set(1, rk.squash, 1);
    wSave.visible = q > 0.02; wSave.position.set(-0.86, sk.y, 1.7); wSave.scale.set(1, sk.squash, 1);
    drops.visible = q > 0 && q < 1.5;
    if (drops.visible) { for (let i = 0; i < ND; i++) { const an = hash(i) * 6.283, v = 1.6 + hash(i * 3) * 3.4, up = 3 + hash(i * 7) * 5.5; o.rotation.set(0, 0, 0); o.position.set(Math.cos(an) * (1.7 + v * q), -0.1 + up * q - 6.5 * q * q, Math.sin(an) * (1.4 + v * q)); o.scale.setScalar(Math.max(0.001, (0.5 + hash(i * 5)) * (1 - q / 1.5))); o.updateMatrix(); drops.setMatrixAt(i, o.matrix); } drops.instanceMatrix.needsUpdate = true; }
  };
}
