// Instanced 3D neural networks: glossy teal spheres joined by tubes. One NetSet draws `count` copies
// of the same layout; each copy has its own position, scale, per-edge thickness and per-edge tint.
import { THREE, COL } from './world.js';
import { clamp, hash } from './engine.js';

const UP = new THREE.Vector3(0, 1, 0);
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpD = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
const o = new THREE.Object3D();
const cTeal = new THREE.Color(COL.teal), cRed = new THREE.Color(COL.red), cAmber = new THREE.Color(COL.amber), cGreen = new THREE.Color(COL.green), cTmp = new THREE.Color();

export class NetSet {
  constructor(scene, layers, { dx = 0.7, dy = 1.25, r = 0.2, edgeR = 0.045, count = 1 } = {}) {
    this.layers = layers; this.count = count; this.r = r; this.edgeR = edgeR;
    this.nodes = [];
    layers.forEach((n, l) => { for (let i = 0; i < n; i++) this.nodes.push({ l, x: (i - (n - 1) / 2) * dx, y: l * dy }); });
    this.edges = [];
    let base = 0;
    for (let l = 0; l < layers.length - 1; l++) {
      const next = base + layers[l];
      for (let i = 0; i < layers[l]; i++) for (let j = 0; j < layers[l + 1]; j++) this.edges.push({ a: base + i, b: next + j, l });
      base = next;
    }
    this.height = (layers.length - 1) * dy;
    const nodeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.15, roughness: 0.22, emissive: 0x0b5e55, emissiveIntensity: 0.3 });
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.35, emissive: 0x0a3a35, emissiveIntensity: 0.25 });
    this.nodeMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 24, 16), nodeMat, this.nodes.length * count);
    this.edgeMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 10, 1), edgeMat, this.edges.length * count);
    this.pulseMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(r * 0.42, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff1b8, toneMapped: false }), this.edges.length * count);
    for (const m of [this.nodeMesh, this.edgeMesh]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
    this.pulseMesh.frustumCulled = false;
    scene.add(this.pulseMesh);
    for (let i = 0; i < this.nodeMesh.count; i++) this.nodeMesh.setColorAt(i, cTeal);
    for (let i = 0; i < this.edgeMesh.count; i++) this.edgeMesh.setColorAt(i, cTeal);
    this.nodeMat = nodeMat;
  }

  /** world position of node k of copy with transform st */
  nodePos(st, k, out = new THREE.Vector3()) {
    const n = this.nodes[k];
    const appear = st.nodeK ? st.nodeK(n.l, k) : 1;
    const drop = (1 - appear) * 6;
    return out.set(st.x + n.x * st.s, st.y + (n.y + drop) * st.s, st.z);
  }

  /**
   * states: array (length count) of {x,y,z,s, visible, nodeK(l,k)→0..1, edgeK(e)→0..1, w(e)→thickness×,
   *          tint(e)→[color, k], glow, pulse(e)→0..1 or -1 (hidden)}
   */
  update(states) {
    const N = this.nodes.length, E = this.edges.length;
    let pc = 0;
    for (let c = 0; c < this.count; c++) {
      const st = states[c];
      for (let k = 0; k < N; k++) {
        const i = c * N + k;
        const ap = st.visible ? (st.nodeK ? st.nodeK(this.nodes[k].l, k) : 1) : 0;
        if (ap <= 0.001) { o.scale.setScalar(0); o.position.set(0, -50, 0); }
        else {
          this.nodePos(st, k, o.position);
          const pop = ap < 1 ? Math.min(1, ap * 1.6) : 1;
          o.scale.setScalar(st.s * pop * (st.nodeScale ? st.nodeScale(k) : 1));
        }
        o.quaternion.identity(); o.updateMatrix();
        this.nodeMesh.setMatrixAt(i, o.matrix);
        if (st.nodeTint) { const [col, kk] = st.nodeTint(k); cTmp.copy(cTeal).lerp(col, kk); this.nodeMesh.setColorAt(i, cTmp); }
      }
      for (let e = 0; e < E; e++) {
        const i = c * E + e, ed = this.edges[e];
        const g = st.visible ? (st.edgeK ? st.edgeK(ed.l, e) : 1) : 0;
        if (g <= 0.001) { o.scale.setScalar(0); o.position.set(0, -50, 0); o.quaternion.identity(); }
        else {
          this.nodePos(st, ed.a, tmpA); this.nodePos(st, ed.b, tmpB);
          tmpB.lerpVectors(tmpA, tmpB, g);
          tmpD.subVectors(tmpB, tmpA);
          const len = tmpD.length();
          o.position.addVectors(tmpA, tmpB).multiplyScalar(0.5);
          o.quaternion.setFromUnitVectors(UP, tmpD.normalize());
          const th = this.edgeR * st.s * (st.w ? st.w(e) : 1);
          o.scale.set(th, Math.max(0.0001, len), th);
        }
        o.updateMatrix();
        this.edgeMesh.setMatrixAt(i, o.matrix);
        if (st.tint) { const [col, kk] = st.tint(e); cTmp.copy(cTeal).lerp(col, clamp(kk)); this.edgeMesh.setColorAt(i, cTmp); }
        else this.edgeMesh.setColorAt(i, cTeal);
        const pf = st.pulse ? st.pulse(e) : -1;
        if (pf >= 0 && g >= 1) {
          this.nodePos(st, ed.a, tmpA); this.nodePos(st, ed.b, tmpB);
          o.position.lerpVectors(tmpA, tmpB, pf);
          o.quaternion.identity(); o.scale.setScalar(st.s);
          o.updateMatrix();
          this.pulseMesh.setMatrixAt(pc++, o.matrix);
        }
      }
    }
    this.pulseMesh.count = pc;
    this.nodeMesh.instanceMatrix.needsUpdate = true;
    this.edgeMesh.instanceMatrix.needsUpdate = true;
    if (this.nodeMesh.instanceColor) this.nodeMesh.instanceColor.needsUpdate = true;
    if (this.edgeMesh.instanceColor) this.edgeMesh.instanceColor.needsUpdate = true;
    this.pulseMesh.instanceMatrix.needsUpdate = true;
  }

  setVisible(v) { this.nodeMesh.visible = this.edgeMesh.visible = this.pulseMesh.visible = v; }
}

export const TINT = { red: cRed, amber: cAmber, green: cGreen, teal: cTeal };
/** deterministic "random weight" thickness multiplier for edge e of network seed s */
export const weightW = (s, e) => 0.45 + 1.4 * hash(s * 31.7 + e * 3.13) ** 1.5;
