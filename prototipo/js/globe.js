/* ==========================================================================
   Globo IRB® — continentes en partículas (mismo lenguaje que la hélice ADN),
   arcos de luz que salen de Bogotá hacia cada país confirmado, marcadores
   que laten y etiquetas HTML proyectadas. Arrastrable, se pausa fuera de vista.
   ========================================================================== */
import * as THREE from '../vendor/three.module.js';
import { WORLD } from './worldmap.js';
import { S, TOUCH, REDUCED } from './state.js';

const R = 4.2;
const bits = (() => { const bin = atob(WORLD.b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; })();
const isLand = (lat, lon) => {
  const x = Math.min(WORLD.w - 1, Math.floor((lon + 180) / 360 * WORLD.w)), y = Math.min(WORLD.h - 1, Math.floor((90 - lat) / 180 * WORLD.h));
  const i = y * WORLD.w + x; return (bits[i >> 3] >> (7 - (i & 7))) & 1;
};
export const latLon = (lat, lon, r = R) => {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
};

const dotVert = /* glsl */`
uniform float uTime, uSize, uPixel; uniform vec3 uCamDir;
attribute float aR; varying float vA; varying float vLat;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.);
  vec3 n = normalize(w.xyz);
  float facing = dot(n, normalize(cameraPosition));
  vA = smoothstep(-.05, .35, facing) * (.6 + .4 * aR);
  vLat = position.y / ${R.toFixed(1)};
  vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixel * (.7 + .5 * aR) / -mv.z;
}`;
const dotFrag = /* glsl */`
uniform vec3 uA, uB; varying float vA; varying float vLat;
void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .1, d);
  vec3 c = mix(uA, uB, vLat * .5 + .5); gl_FragColor = vec4(c, a * vA); }`;
const arcVert = /* glsl */`
attribute float aT; varying float vT; void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const arcFrag = /* glsl */`
uniform float uTime, uOff, uOpacity; uniform vec3 uCol; varying float vT;
void main(){ float head = fract(uTime * .22 + uOff); float d = vT - head; float trail = smoothstep(-.28, 0., d) * step(d, 0.);
  float base = .18; gl_FragColor = vec4(mix(vec3(.75,.75,1.), uCol, vT), (base + trail * .9) * uOpacity); }`;

const trailVert = /* glsl */`
uniform float uTime, uOff, uOpacity, uSize, uPixel; attribute float aT; varying float vI; varying float vT;
void main(){ vT = aT; float head = fract(uTime * .22 + uOff); float d = aT - head;
  float trail = smoothstep(-.32, 0., d) * step(d, 0.);
  vI = (.22 + trail * 1.1) * uOpacity;
  vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixel * (.35 + trail * 1.25) / -mv.z; }`;
const trailFrag = /* glsl */`
uniform vec3 uCol; varying float vI; varying float vT;
void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .05, d);
  gl_FragColor = vec4(mix(vec3(1.), uCol, .35 + vT * .5), a * vI); }`;

/* rayos de luz: cinta continua que crece desde Bogotá y queda encendida; un brillo suave la recorre */
const beamVert = /* glsl */`
attribute float aT; attribute float aS; varying float vT; varying float vS;
void main(){ vT = aT; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const beamFrag = /* glsl */`
uniform float uTime, uOff, uDraw, uOpacity, uCore; uniform vec3 uCol; varying float vT; varying float vS;
void main(){
  if (vT > uDraw) discard;
  float edge = 1. - abs(vS);                       // 1 en el centro de la cinta, 0 en el borde
  float core = pow(edge, uCore);
  float flow = .55 + .45 * sin(vT * 26. - uTime * 2.4 + uOff * 6.);
  float tip = smoothstep(uDraw - .08, uDraw, vT) * step(uDraw, .999);
  float ends = smoothstep(0., .04, vT) * (1. - smoothstep(.96, 1., vT) * .4);
  vec3 c = mix(uCol, vec3(1.), core * .55 + tip * .5);
  gl_FragColor = vec4(c, core * (.55 + .35 * flow + tip) * ends * uOpacity);
}`;
function ribbon(curve, segs, width, R) {
  const pos = [], aT = [], aS = [], idx = [];
  for (let k = 0; k <= segs; k++) {
    const t = k / segs, p = curve.getPoint(t), tan = curve.getTangent(t), up = p.clone().normalize();
    const side = new THREE.Vector3().crossVectors(tan, up).normalize().multiplyScalar(width * (0.6 + 0.4 * Math.sin(t * Math.PI)));
    pos.push(p.x + side.x, p.y + side.y, p.z + side.z, p.x - side.x, p.y - side.y, p.z - side.z);
    aT.push(t, t); aS.push(1, -1);
    if (k < segs) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1)); g.setIndex(idx);
  return g;
}

export class Globe {
  constructor(canvas, places, colors) {
    this.cv = canvas; this.places = places;
    this.mobile = TOUCH || innerWidth <= 900;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.dpr); this.renderer.setClearColor(0, 0);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, 1, .1, 100); this.camera.position.set(0, 0, 15.5);
    this.g = new THREE.Group(); this.scene.add(this.g);
    // vista anclada: centro en América Latina (Colombia arriba al centro)
    const C = latLon(-6, -72);
    this.baseY = Math.atan2(-C.x, C.z);
    const zz = -C.x * Math.sin(this.baseY) + C.z * Math.cos(this.baseY);
    this.baseX = Math.atan2(C.y, zz);
    this.g.rotation.order = 'XYZ';
    this.rot = { y: 0, v: 0 }; this.t = 0; this.visible = false;
    this.buildDots(); this.buildAtmosphere(); this.buildArcs(colors); this.buildRays(); this.buildMarkers(colors);
    this.resize(); addEventListener('resize', () => this.resize());
    let down = false, lx = 0;
    canvas.addEventListener('pointerdown', e => { down = true; lx = e.clientX; canvas.style.cursor = 'grabbing'; });
    addEventListener('pointerup', () => { down = false; canvas.style.cursor = 'grab'; });
    addEventListener('pointermove', e => { if (down) { this.rot.v += (e.clientX - lx) * .0045; lx = e.clientX; } }, { passive: true });
  }

  buildDots() {
    const N = this.mobile ? 30000 : 60000, pos = [], ar = [], gold = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = gold * i;
      const x = Math.cos(th) * r, z = Math.sin(th) * r;
      const lat = Math.asin(y) * 180 / Math.PI, lon = Math.atan2(z, -x) * 180 / Math.PI - 180;
      const L = ((lon + 540) % 360) - 180;
      if (!isLand(lat, L)) continue;
      const v = latLon(lat, L); pos.push(v.x, v.y, v.z); ar.push(Math.random());
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aR', new THREE.Float32BufferAttribute(ar, 1));
    this.du = { uTime: { value: 0 }, uSize: { value: this.mobile ? 40 : 34 }, uPixel: { value: this.dpr }, uCamDir: { value: new THREE.Vector3() }, uA: { value: new THREE.Color('#3D8BFF') }, uB: { value: new THREE.Color('#b9b1ff') } };
    const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: this.du, vertexShader: dotVert, fragmentShader: dotFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.g.add(pts);
    // núcleo oscuro para ocultar la cara trasera + halo
    const core = new THREE.Mesh(new THREE.SphereGeometry(R * .985, 64, 64), new THREE.MeshBasicMaterial({ color: 0x0b0933 }));
    core.renderOrder = -1; this.g.add(core);
  }

  /* atmósfera: brillo de borde (fresnel) */
  buildAtmosphere() {
    const m = new THREE.ShaderMaterial({
      uniforms: { uC: { value: new THREE.Color('#7A6CF0') } }, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uC; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1. - abs(dot(vN, vV)), 3.2); gl_FragColor = vec4(uC, f * .9); }'
    });
    this.g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.055, 64, 64), m));
  }

  /* rayos: luz que nace en Bogotá y se abre en todas direcciones (decorativa, no marca países) */
  /* Bogotá: columna de luz y un halo suave (la fuente de donde salen los rayos) */
  buildRays() {
    this.rays = [];
    const hub = this.places.find(p => p.hub) || this.places[0], H = latLon(hub.lat, hub.lon, R);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.015, .08, 1.8, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFE89A, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false }));
    beam.position.copy(H.clone().multiplyScalar(1 + .9 / R)); beam.lookAt(new THREE.Vector3()); beam.rotateX(Math.PI / 2); this.g.add(beam);
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
    const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(.25, 'rgba(255,209,65,.55)'); gr.addColorStop(1, 'rgba(255,209,65,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.glow.position.copy(H.clone().multiplyScalar(1.02)); this.glow.scale.setScalar(1.3); this.g.add(this.glow);
  }

  buildArcs(colors) {
    this.arcs = [];
    const hub = this.places.find(p => p.hub) || this.places[0], H = latLon(hub.lat, hub.lon);
    this.places.forEach((p, i) => {
      if (p === hub) return;
      const P = latLon(p.lat, p.lon), mid = H.clone().add(P).multiplyScalar(.5);
      mid.setLength(R + H.distanceTo(P) * .2);                  // arco bajo: luz que abraza el planeta, no una trayectoria
      const curve = new THREE.QuadraticBezierCurve3(H, mid, P);
      const col = new THREE.Color(colors[(i * 2 + 1) % colors.length]);
      const mk = (w, core, op) => {
        const u = { uTime: { value: 0 }, uOff: { value: i * .37 }, uDraw: { value: 0 }, uOpacity: { value: op }, uCore: { value: core }, uCol: { value: col } };
        const m = new THREE.Mesh(ribbon(curve, 160, w), new THREE.ShaderMaterial({ uniforms: u, vertexShader: beamVert, fragmentShader: beamFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
        this.g.add(m); return u;
      };
      const halo = mk(.16, 1.6, .35), line = mk(.035, 1.2, 1);
      this.arcs.push({ halo, line, delay: .25 + i * .18 });
    });
  }

  buildMarkers(colors) {
    this.markers = this.places.map((p, i) => {
      const v = latLon(p.lat, p.lon, R * 1.01);
      const ring = new THREE.Mesh(new THREE.RingGeometry(.09, .13, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(p.hub ? '#FFD141' : colors[(i * 2 + 1) % colors.length]), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
      ring.position.copy(v); ring.lookAt(v.clone().multiplyScalar(2));
      const dot = new THREE.Mesh(new THREE.CircleGeometry(.06, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      dot.position.copy(v); dot.lookAt(v.clone().multiplyScalar(2));
      this.g.add(ring, dot);
      return { ring, v, p };
    });
  }

  resize() {
    const w = this.cv.clientWidth || 600, h = this.cv.clientHeight || 600;
    this.w = w; this.h = h; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }

  /** proyecta cada país a coordenadas del canvas para las etiquetas HTML */
  project(cb) {
    const v = new THREE.Vector3(), cam = this.camera.position;
    this.g.updateMatrixWorld();
    this.markers.forEach((m, i) => {
      v.copy(m.v).applyMatrix4(this.g.matrixWorld);
      const facing = v.clone().normalize().dot(cam.clone().normalize()) > .12;
      v.project(this.camera);
      cb(i, (v.x * .5 + .5) * this.w, (-v.y * .5 + .5) * this.h, facing);
    });
  }

  render(dt) {
    if (!this.visible) return;
    this.t += REDUCED ? 0 : dt;
    // anclado: se puede arrastrar, pero vuelve suavemente a América Latina
    this.rot.v *= .9; this.rot.y += this.rot.v; this.rot.y *= .96;
    this.g.rotation.y = this.baseY + this.rot.y + Math.sin(this.t * .25) * .05 + (S.mx - .5) * .12;
    this.g.rotation.x = this.baseX + (S.my - .5) * .1;
    // cada rayo se extiende desde Bogotá (uno tras otro) y queda encendido
    this.arcs.forEach(a => { const d = REDUCED ? 1 : Math.min(1, Math.max(0, (this.t - a.delay) / 1.6)), e = 1 - Math.pow(1 - d, 3);
      for (const u of [a.halo, a.line]) { u.uTime.value = this.t; u.uDraw.value = e; } });
    if (this.glow) this.glow.scale.setScalar(1.2 + Math.sin(this.t * 1.6) * .12);
    this.markers.forEach((m, i) => { const k = (this.t * .8 + i * .3) % 1; m.ring.scale.setScalar(1 + k * 2.2); m.ring.material.opacity = 1 - k; });
    this.renderer.render(this.scene, this.camera);
  }
}
