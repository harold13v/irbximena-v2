/* ==========================================================================
   ADN · 13 capas — doble hélice de partículas (Three.js)
   · Al entrar, las partículas pasan del caos (nebulosa) al orden (hélice).
   · Cada grupo de capas se enciende con su color del logo.
   · Un pulso de luz recorre las capas de abajo hacia arriba (ascenso).
   · Capa 13, Campo Punto Cero: la hélice se abre en un campo esférico de luz.
   Solo renderiza cuando la sección está en pantalla.
   ========================================================================== */
import * as THREE from '../vendor/three.module.js';
import { S, TOUCH, REDUCED } from './state.js';

const GROUP_COLORS = ['#E2574E', '#FFD141', '#8BD336', '#3D8BFF', '#F196CE'];

const vert = /* glsl */`
uniform float uTime, uAssemble, uField, uMin, uMax, uSize, uPixel;
uniform vec3 uMouse; uniform vec3 uCol0, uCol1, uCol2, uCol3, uCol4, uAct;
attribute vec3 aNeb, aSph; attribute vec4 aR; attribute float aLayer;
varying vec3 vColor; varying float vAlpha;
vec3 groupCol(float l){ if(l<2.5) return uCol0; if(l<5.5) return uCol1; if(l<8.5) return uCol2; if(l<11.5) return uCol3; return uCol4; }
void main(){
  float d = aR.x * .4;
  float m = clamp((uAssemble - d) / .6, 0., 1.); m = m*m*(3.-2.*m);
  vec3 p = mix(aNeb, position, m);
  p = mix(p, aSph, uField * (.55 + .45 * aR.y));
  p += .035 * sin(uTime * 1.3 + aR.z * 6.283 + vec3(0., 2.1, 4.2)) * (1. + (1. - m) * 6.);
  vec4 world = modelMatrix * vec4(p, 1.);
  vec2 dm = world.xy - uMouse.xy; float md = length(dm);
  world.xy += normalize(dm + 1e-4) * smoothstep(2.4, 0., md) * .8 * uMouse.z;
  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  float act = step(uMin - .5, aLayer) * step(aLayer, uMax + .5);
  float pulse = pow(.5 + .5 * sin(aLayer * .85 - uTime * 2.4), 14.);
  vec3 base = vec3(.62, .66, 1.);
  vec3 gc = groupCol(aLayer);
  vec3 col = mix(base, gc, .35);
  col = mix(col, uAct * 1.3 + .1, act);
  float near = exp(-pow(aLayer - uMin, 2.) * .9) * (1. - act);
  col = mix(col, uAct, near * .45);
  col += pulse * .35 * (1. - act * .5);
  col = mix(col, mix(vec3(1.), gc, .35), uField * .6);
  vColor = col;
  vAlpha = (.3 + .6 * aR.w) * mix(.55, 1.8, act) * (.55 + .45 * m) + pulse * .22 + near * .25;
  gl_PointSize = uSize * uPixel * (.45 + aR.z * 1.1) * mix(1., 2.3, act) / -mv.z;
}`;
const frag = /* glsl */`
uniform float uOpacity; varying vec3 vColor; varying float vAlpha;
void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); a *= a; gl_FragColor = vec4(vColor, a * vAlpha * uOpacity); }`;

function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export class Helix {
  constructor(canvas) {
    this.cv = canvas;
    this.mobile = TOUCH || innerWidth <= 900;
    this.N = this.mobile ? 9000 : 20000;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
    this.group = new THREE.Group(); this.scene.add(this.group);
    this.rot = { y: 0, v: 0, speed: .28 };
    this.mouse = new THREE.Vector3(99, 99, 0); this.mt = new THREE.Vector2(99, 99);
    this.visible = false; this.t = 0;
    this.build(); this.resize();
    addEventListener('resize', () => this.resize());
    this.bindDrag();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; });
  }

  build() {
    const N = this.N, r = rnd(13);
    const pos = new Float32Array(N * 3), neb = new Float32Array(N * 3), sph = new Float32Array(N * 3), lay = new Float32Array(N), aR = new Float32Array(N * 4);
    const H = 6.2, RAD = 2.0, TW = .95, golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const kind = i % 10; let x, y, z, l;
      if (kind < 6) { // hebras
        const strand = kind % 2; y = (r() * 2 - 1) * H; const ang = y * TW + strand * Math.PI, j = .15;
        x = Math.cos(ang) * RAD + (r() - .5) * j; z = Math.sin(ang) * RAD + (r() - .5) * j; y += (r() - .5) * j;
        l = (y + H) / (2 * H) * 12.99;
      } else { // peldaños: 13 capas
        const k = Math.floor(r() * 13); y = -H + (k + .5) * (2 * H / 13); const ang = y * TW, u = r();
        x = Math.cos(ang) * RAD * (1 - 2 * u) + (r() - .5) * .05; z = Math.sin(ang) * RAD * (1 - 2 * u) + (r() - .5) * .05; y += (r() - .5) * .05; l = k;
      }
      pos.set([x, y, z], i * 3); lay[i] = Math.min(12, Math.max(0, Math.round(l)));
      // nebulosa: el miedo, la dispersión
      const t = Math.pow(r(), .6), a = r() * Math.PI * 2, rr = 3 + t * 9;
      neb.set([Math.cos(a) * rr, (r() - .5) * 10, Math.sin(a) * rr * .6 - 2], i * 3);
      // campo punto cero: esfera de Fibonacci con atmósfera
      const fy = 1 - (i / (N - 1)) * 2, fr = Math.sqrt(1 - fy * fy), th = golden * i, R = 5.2 * (1 + (r() < .2 ? r() * .35 : 0));
      sph.set([Math.cos(th) * fr * R, fy * R, Math.sin(th) * fr * R], i * 3);
      aR.set([r(), r(), r(), r()], i * 4);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aNeb', new THREE.BufferAttribute(neb, 3));
    geo.setAttribute('aSph', new THREE.BufferAttribute(sph, 3));
    geo.setAttribute('aLayer', new THREE.BufferAttribute(lay, 1));
    geo.setAttribute('aR', new THREE.BufferAttribute(aR, 4));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 30);
    const C = GROUP_COLORS.map(c => new THREE.Color(c));
    this.u = {
      uTime: { value: 0 }, uAssemble: { value: 0 }, uField: { value: 0 }, uMin: { value: 0 }, uMax: { value: 2 },
      uSize: { value: this.mobile ? 44 : 40 }, uPixel: { value: this.dpr }, uOpacity: { value: 1 }, uMouse: { value: this.mouse },
      uCol0: { value: C[0] }, uCol1: { value: C[1] }, uCol2: { value: C[2] }, uCol3: { value: C[3] }, uCol4: { value: C[4] }, uAct: { value: new THREE.Color('#E2574E') }
    };
    const mat = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
    this.points = new THREE.Points(geo, mat); this.points.frustumCulled = false;
    this.group.add(this.points);
  }

  resize() {
    const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight;
    this.w = w; this.h = h; this.mobile = innerWidth <= 900;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.position.z = w / h < .8 ? 21 : 16; this.camera.updateProjectionMatrix();
    // escritorio: hélice a la derecha; móvil: arriba y centrada (la lista va abajo)
    if (this.mobile) { this.group.position.set(0, 2.4, 0); this.group.scale.setScalar(.82); }
    else { this.group.position.set(3.6, 0, 0); this.group.scale.setScalar(.92); }
  }

  bindDrag() {
    let down = false, lx = 0;
    const c = this.cv;
    c.addEventListener('pointerdown', e => { down = true; lx = e.clientX; });
    addEventListener('pointerup', () => down = false);
    addEventListener('pointermove', e => {
      if (down) { this.rot.v += (e.clientX - lx) * .004; lx = e.clientX; }
      if (!TOUCH && this.visible) {
        const v = new THREE.Vector3((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, .5).unproject(this.camera).sub(this.camera.position).normalize();
        const t = -this.camera.position.z / v.z, p = this.camera.position.clone().add(v.multiplyScalar(t));
        this.mt.set(p.x, p.y);
      }
    }, { passive: true });
  }

  /* una sola capa activa, con su propio color */
  setLayer(i, color) {
    const g = window.gsap;
    g.to(this.u.uMin, { value: i, duration: .8, ease: 'power3.out' });
    g.to(this.u.uMax, { value: i, duration: .8, ease: 'power3.out' });
    const c = new THREE.Color(color);
    g.to(this.u.uAct.value, { r: c.r, g: c.g, b: c.b, duration: .8 });
    this.rot.v += .02;
  }

  setLayers(min, max) {
    const g = window.gsap;
    g.to(this.u.uMin, { value: min, duration: .9, ease: 'power3.out' });
    g.to(this.u.uMax, { value: max, duration: .9, ease: 'power3.out' });
  }

  render(dt) {
    if (!this.visible || this.lost) return;
    this.t += REDUCED ? 0 : dt;
    this.u.uTime.value = this.t;
    this.rot.v *= .94;
    this.rot.y += (REDUCED ? 0 : this.rot.speed * dt * (1 - this.u.uField.value * .6)) + this.rot.v;
    this.group.rotation.y = this.rot.y;
    this.group.rotation.x = .12 + (S.my - .5) * .12;
    this.group.rotation.z = Math.sin(this.t * .2) * .06;
    this.mouse.x += (this.mt.x - this.mouse.x) * .08; this.mouse.y += (this.mt.y - this.mouse.y) * .08;
    this.mouse.z += ((this.mt.x === 99 ? 0 : 1) - this.mouse.z) * .05;
    this.renderer.render(this.scene, this.camera);
  }
}
