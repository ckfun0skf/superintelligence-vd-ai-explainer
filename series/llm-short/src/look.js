// Look development on top of the shared plaza world: time of day, the dark "inside the machine" set, and a bloom pass.
import { THREE } from '../../nn-short-snake/src/world.js';
import { lerp, hash } from '../../nn-short-snake/src/engine.js';

export function createLook(world) {
  const { scene, renderer, sun, sky } = world;
  let hemi, plaza;
  scene.traverse(o => { if (o.isHemisphereLight) hemi = o; if (o.isMesh && o.geometry.type === 'PlaneGeometry') plaza = o; });

  sky.material.uniforms = { uT: { value: 0 }, uDay: { value: 1 }, uSet: { value: 0 }, uIn: { value: 0 } };
  sky.material.fragmentShader = `
    varying vec3 vD; uniform float uT, uDay, uSet, uIn;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*n(p); p=mat2(0.8,0.6,-0.6,0.8)*p*2.03; a*=0.5; } return v; }
    void main(){
      float y = clamp(vD.y, 0.0, 1.0);
      vec3 zen = mix(vec3(0.02,0.04,0.13), vec3(0.13,0.42,0.86), uDay), hor = mix(vec3(0.09,0.14,0.30), vec3(0.84,0.91,0.96), uDay);
      zen = mix(zen, vec3(0.24,0.25,0.52), uSet); hor = mix(hor, vec3(1.0,0.62,0.38), uSet);
      vec3 c = mix(hor, zen, pow(y, 0.55));
      float g = max(0.0, dot(normalize(vD), normalize(vec3(-0.22,0.10,-1.0))));
      c += uSet * (vec3(1.0,0.55,0.2) * pow(g, 24.0) * 0.16 + vec3(1.0,0.85,0.55) * smoothstep(0.9984, 0.9990, g));
      vec2 uv = vD.xz / (vD.y + 0.12) * 1.6 + vec2(uT * 0.02, uT * 0.006);
      float d = fbm(uv), lit = fbm(uv + vec2(0.18, -0.1));
      float cl = smoothstep(0.48, 0.74, d);
      vec3 cloud = mix(vec3(0.72,0.79,0.89), vec3(1.0), clamp(0.6 + (d - lit) * 3.0, 0.0, 1.0));
      cloud = mix(cloud * mix(0.16, 1.0, uDay), mix(vec3(0.62,0.38,0.5), vec3(1.0,0.72,0.5), clamp(0.5+(d-lit)*4.0,0.0,1.0)), uSet);
      c = mix(c, cloud, cl * smoothstep(0.02, 0.22, y) * mix(0.55, 0.95, uDay));
      vec2 sp = floor(vD.xy * 190.0); float s = step(0.9965, h(sp)) * (0.5 + 0.5 * sin(uT * 2.0 + h(sp + 3.0) * 40.0));
      c += s * (1.0 - uDay) * (1.0 - uSet) * smoothstep(0.08, 0.3, y) * (1.0 - cl);
      vec3 ins = mix(vec3(0.045,0.10,0.15), vec3(0.012,0.022,0.04), smoothstep(0.0, 0.5, y));
      gl_FragColor = vec4(mix(c, ins, uIn), 1.0);
    }`;
  sky.material.needsUpdate = true;

  // the inside set: a dark, slightly reflective floor with a fine glowing grid
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const x = cv.getContext('2d'); x.fillStyle = '#07111a'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = '#1a5560'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256);
  const gt = new THREE.CanvasTexture(cv); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(200, 200); gt.anisotropy = 8; gt.colorSpace = THREE.SRGBColorSpace;
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.6, metalness: 0.1, envMapIntensity: 0.3 }));
  dark.rotation.x = -Math.PI / 2; dark.position.x = 40; dark.receiveShadow = true; scene.add(dark);
  const rim = new THREE.DirectionalLight(0x5eead4, 0); rim.position.set(30, 6, -9); rim.target.position.set(40, 2, 0); scene.add(rim, rim.target);

  // faint numbers drifting in the dark, for depth
  const specks = ['0', '1', '3', '7', '9'].map((ch, k) => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d');
    q.font = "800 46px 'JetBrains Mono', monospace"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff'; q.fillText(ch, 32, 34);
    const n = 60, p = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: k % 2 ? 0x2b8f94 : 0x8a6a1c, size: 0.7, transparent: true, opacity: 0.9, depthWrite: false }));
    m.frustumCulled = false; scene.add(m);
    return t => { m.visible = t >= 0; for (let i = 0; i < n; i++) { const s = i * 5 + k; p[i * 3] = 40 + (hash(s * 1.7) - 0.5) * 22; p[i * 3 + 1] = (hash(s * 2.9) * 16 + t * (0.15 + hash(s) * 0.25)) % 16; p[i * 3 + 2] = -3.5 - hash(s * 4.3) * 16; } geo.attributes.position.needsUpdate = true; };
  });

  // ---- bloom: threshold + blur at quarter size, added back on top of the finished frame
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadScene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quadScene.add(quad);
  const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const pass = (fs, u, extra = {}) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
  const mk = () => new THREE.WebGLRenderTarget(270, 480, { depthBuffer: false });
  const A = mk(), B = mk();
  let grab = null; const size = new THREE.Vector2(), zero = new THREE.Vector2();
  const bright = pass(`varying vec2 v; uniform sampler2D t; uniform float th;
    void main(){ vec3 s = vec3(0.0); for(int i=0;i<4;i++){ vec2 o = vec2(float(i%2)-0.5, float(i/2)-0.5)/vec2(270.0,480.0)*0.9; s += texture2D(t, v+o).rgb; } s *= 0.25;
      float m = max(s.r,max(s.g,s.b)), n = min(s.r,min(s.g,s.b)); gl_FragColor = vec4(s * smoothstep(th, 1.0, m) * (0.25 + 0.75*(m-n)), 1.0); }`, { t: { value: null }, th: { value: 0.6 } });
  const blur = pass(`varying vec2 v; uniform sampler2D t; uniform vec2 d;
    void main(){ vec3 s = texture2D(t,v).rgb*0.16; for(int i=1;i<=7;i++){ float w = 0.135*exp(-float(i*i)/18.0); s += (texture2D(t,v+d*float(i)).rgb + texture2D(t,v-d*float(i)).rgb)*w; } gl_FragColor = vec4(s,1.0); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
  const addP = pass('varying vec2 v; uniform sampler2D t; uniform float k; void main(){ gl_FragColor = vec4(texture2D(t,v).rgb * k, 1.0); }', { t: { value: null }, k: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true });
  function draw(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }

  const cA = new THREE.Color(), cB = new THREE.Color();
  return {
    /** day 0..1, sunset 0..1, inside 0|1, sweep = sun angle (radians) for time-lapse shadows */
    set(t, { day = 1, sunset = 0, inside = 0, sweep = 0, meadow = false }, look) {
      const u = sky.material.uniforms; u.uT.value = t; u.uDay.value = day; u.uSet.value = sunset; u.uIn.value = inside;
      dark.visible = !!inside; specks.forEach(s => s(inside ? t : -1)); if (plaza) plaza.visible = !inside && !meadow;
      if (inside) {
        scene.fog.color.set(0x0b1c28); scene.fog.near = 14; scene.fog.far = 60;
        hemi.intensity = 0.55; hemi.color.set(0x9fd8ff); hemi.groundColor.set(0x10202c);
        sun.color.set(0xfff1dc); sun.intensity = 1.9; rim.intensity = 1.6; scene.environmentIntensity = 0.3;
        renderer.toneMappingExposure = 1.0;
      } else {
        cA.set(0x141c36).lerp(cB.set(0xd9e6ef), day).lerp(cB.set(0xf3a97c), sunset * 0.8);
        scene.fog.color.copy(cA); scene.fog.near = 26; scene.fog.far = 95;
        hemi.intensity = lerp(0.7, 0.85, day); hemi.color.set(0x5e7fd0).lerp(cB.set(0xcfe6ff), day); hemi.groundColor.set(0x1b2036).lerp(cB.set(0x8d8a80), day);
        sun.color.set(0x8fb0ff).lerp(cB.set(0xfff4e0), day).lerp(cB.set(0xffa25e), sunset); sun.intensity = lerp(1.2, 2.7, day);
        rim.intensity = 0; scene.environmentIntensity = lerp(0.16, 0.55, day); renderer.toneMappingExposure = 1.0;
        const a = 0.66 + sweep, low = 1 - 0.45 * sunset;
        if (meadow) sun.intensity *= 0.82;
        sun.position.set(look.x + 11 * Math.sin(a), 14 * low, look.z + 11 * Math.abs(Math.cos(a)) + 1);
      }
      this.k = inside ? 0.7 : lerp(1.0, 0.3, day); this.th = inside ? 0.72 : lerp(0.6, 0.85, Math.max(day, sunset));
    },
    render(camera) {
      renderer.setRenderTarget(null); renderer.render(scene, camera);
      renderer.getDrawingBufferSize(size);
      if (!grab || grab.image.width !== size.x || grab.image.height !== size.y) { grab?.dispose(); grab = new THREE.FramebufferTexture(size.x, size.y); grab.minFilter = grab.magFilter = THREE.LinearFilter; }
      renderer.copyFramebufferToTexture(grab, zero);
      const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
      bright.uniforms.t.value = grab; bright.uniforms.th.value = this.th; draw(bright, A);
      for (const s of [1, 2.6]) {
        blur.uniforms.t.value = A.texture; blur.uniforms.d.value.set(s / 270, 0); draw(blur, B);
        blur.uniforms.t.value = B.texture; blur.uniforms.d.value.set(0, s / 480); draw(blur, A);
      }
      renderer.autoClear = false; addP.uniforms.t.value = A.texture; addP.uniforms.k.value = this.k; draw(addP, null); renderer.autoClear = true;
      renderer.shadowMap.autoUpdate = sh;
    },
  };
}
