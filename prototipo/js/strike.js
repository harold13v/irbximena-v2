/* ==========================================================================
   El rayo — transición entre el hero y "Qué es" (v2, más sobria y más corta).
   Con el scroll (≈1 pantalla de recorrido):
     1. carga    : un hilo de luz índigo, fino y con pocas ramas, desciende y vibra
     2. impacto  : destello breve y una línea de luz horizontal (como un lente)
     3. haz      : el rayo se aquieta en un haz recto que entra en un prisma de vidrio
     4. espectro : el haz sale en 8 colores, finos, con polvo de luz flotando en ellos
     5. salida   : todo se apaga suave y entra "Qué es"
   Solo dibuja mientras la sección está en pantalla. Con movimiento reducido, imagen fija.
   ========================================================================== */
import { S, REDUCED, TOUCH, $, $$, smooth } from './state.js';
import { ScrollTrigger, loops } from './core.js';

const SPEC = ['#7A6CF0', '#E2574E', '#FF4A3D', '#FFD141', '#8BD336', '#3D8BFF', '#A35BD9', '#F196CE'];
const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* rayo fractal (desplazamiento del punto medio); ramas cortas y escasas */
function bolt(ax, ay, bx, by, spread, depth, rnd, out, branches, lvl = 0) {
  if (depth === 0) { out.push([bx, by]); return; }
  const mx = (ax + bx) / 2 + (rnd() - .5) * spread, my = (ay + by) / 2 + (rnd() - .5) * spread * .2;
  bolt(ax, ay, mx, my, spread / 2, depth - 1, rnd, out, branches, lvl);
  if (lvl === 0 && depth >= 5 && rnd() < .3) {
    const len = Math.hypot(bx - ax, by - ay) * (.35 + rnd() * .4), ang = Math.atan2(by - ay, bx - ax) + (rnd() < .5 ? -1 : 1) * (.5 + rnd() * .4);
    const b = [[mx, my]]; bolt(mx, my, mx + Math.cos(ang) * len, my + Math.sin(ang) * len, spread * .5, depth - 2, rnd, b, branches, 1);
    branches.push({ pts: b, at: out.length });
  }
  bolt(mx, my, bx, by, spread / 2, depth - 1, rnd, out, branches, lvl);
}

export function initStrike() {
  const sec = $('#rayo'); if (!sec) return;
  const stage = $('#strikeStage'), cv = $('#strikeCv'), c = cv.getContext('2d'), flash = $('#strikeFlash');
  const names = $$('.strike__name span', sec), line = $('.strike__line', sec), rule = $('.strike__rule', sec);
  const dpr = Math.min(devicePixelRatio || 1, TOUCH ? 1.5 : 2);
  let W = 0, H = 0, p = 0, on = false, t = 0, lastGen = -1, main = [], branches = [];

  // polvo de luz: partículas fijas (posición relativa dentro del abanico) que flotan despacio
  const rndD = seeded(91), dust = Array.from({ length: TOUCH ? 70 : 140 }, () => ({ k: rndD() * 2 - 1, d: rndD(), s: .4 + rndD() * 1.3, ph: rndD() * 6.28, v: .2 + rndD() * .6 }));

  const resize = () => { W = stage.clientWidth || innerWidth; H = stage.clientHeight || innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); lastGen = -1; };
  resize(); addEventListener('resize', resize);

  const impact = () => ({ x: W / 2, y: H * (W < 700 ? .5 : .52) });
  const gen = seed => {
    const rnd = seeded(seed), I = impact();
    main = [[W / 2 + (rnd() - .5) * W * .08, -10]]; branches = [];
    bolt(main[0][0], main[0][1], I.x, I.y, Math.min(W, 900) * .2, 8, rnd, main, branches);
  };
  const path = (pts, n) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) c.lineTo(pts[i][0], pts[i][1]); };
  /* trazo luminoso fino: halo amplio y tenue + núcleo de un pixel y medio */
  const glow = (pts, n, a, s = 1) => {
    if (n < 2) return;
    for (const [w, al, col] of [[22, .045, '#6a5cf0'], [9, .1, '#8f82ff'], [3.2, .38, '#c7bfff'], [1.1, 1, '#ffffff']]) {
      path(pts, n); c.strokeStyle = col; c.globalAlpha = al * a; c.lineWidth = w * s; c.stroke();
    }
  };

  function draw(dt) {
    if (!on) return;
    if (!REDUCED) t += dt;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
    const I = impact();
    const charge = smooth(.0, .24, p), hit = smooth(.24, .27, p), calm = smooth(.27, .4, p), fan = smooth(.33, .58, p), out = smooth(.84, 1, p);

    /* 1 · carga — el rayo se dibuja de arriba abajo y vibra (cambia de forma unas 8 veces por segundo) */
    if (calm < 1) {
      const tick = REDUCED ? 0 : Math.floor(t * (hit ? 3 : 8));
      if (tick !== lastGen || !main.length) { lastGen = tick; gen(11 + tick % 7919); }
      const n = Math.max(2, Math.round(main.length * (hit ? 1 : charge)));
      const flick = REDUCED ? 1 : .7 + .3 * Math.abs(Math.sin(t * 29) * Math.sin(t * 11));
      const a = (hit ? 1 : (.3 + .7 * charge) * flick) * (1 - calm);
      glow(main, n, a, .8 + hit * .5);
      for (const b of branches) if (b.at < n) glow(b.pts, Math.max(2, Math.round(b.pts.length * Math.min(1, (n - b.at) / 30))), a * .45, .5);
      if (!hit && charge > .02) { // punta incandescente
        const [x, y] = main[n - 1], r = 14 + 22 * charge, g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.3, 'rgba(180,170,255,.4)'); g.addColorStop(1, 'rgba(106,92,240,0)');
        c.globalAlpha = flick; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }

    /* 2 · impacto — una línea de luz horizontal (destello anamórfico) y un halo que se abre */
    if (hit) {
      const k = smooth(.25, .46, p), streak = W * (.2 + .9 * k), a = (1 - k);
      const g = c.createLinearGradient(I.x - streak, 0, I.x + streak, 0);
      g.addColorStop(0, 'rgba(122,108,240,0)'); g.addColorStop(.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(122,108,240,0)');
      c.globalAlpha = a; c.fillStyle = g; c.fillRect(I.x - streak, I.y - 1, streak * 2, 2);
      c.globalAlpha = a * .35; c.fillRect(I.x - streak * .7, I.y - 5, streak * 1.4, 10);
      const R = Math.max(W, H) * (.08 + .5 * k), h = c.createRadialGradient(I.x, I.y, 0, I.x, I.y, R);
      h.addColorStop(0, 'rgba(255,255,255,.7)'); h.addColorStop(.2, 'rgba(160,148,255,.25)'); h.addColorStop(1, 'rgba(106,92,240,0)');
      c.globalAlpha = a; c.fillStyle = h; c.fillRect(I.x - R, I.y - R, R * 2, R * 2);
    }

    /* 3 · haz recto y prisma de vidrio */
    const ps = Math.min(W, H) * (W < 700 ? .11 : .085), top = I.y - ps * .58, bot = I.y + ps * .42;
    if (calm > 0) {
      const a = calm * (1 - out);
      const g = c.createLinearGradient(0, 0, 0, I.y);
      g.addColorStop(0, 'rgba(122,108,240,0)'); g.addColorStop(.45, 'rgba(190,182,255,.85)'); g.addColorStop(1, '#ffffff');
      for (const [w, al] of [[26, .05], [8, .16], [1.6, .95]]) { c.globalAlpha = a * al; c.fillStyle = g; c.fillRect(I.x - w / 2, 0, w, I.y - ps * .05); }
      // vidrio: relleno casi invisible, aristas con un brillo que recorre el contorno
      c.globalAlpha = a * .08; c.fillStyle = '#ffffff';
      c.beginPath(); c.moveTo(I.x, top); c.lineTo(I.x + ps * .6, bot); c.lineTo(I.x - ps * .6, bot); c.closePath(); c.fill();
      const sweep = .12 + ((t * .35) % 1) * .76, eg = c.createLinearGradient(I.x - ps * .6, bot, I.x + ps * .6, top);
      eg.addColorStop(0, 'rgba(243,239,230,.35)'); eg.addColorStop(sweep - .12, 'rgba(243,239,230,.35)');
      eg.addColorStop(sweep, 'rgba(255,255,255,1)'); eg.addColorStop(sweep + .12, 'rgba(243,239,230,.35)'); eg.addColorStop(1, 'rgba(243,239,230,.35)');
      c.globalAlpha = a; c.strokeStyle = eg; c.lineWidth = 1;
      c.beginPath(); c.moveTo(I.x, top); c.lineTo(I.x + ps * .6, bot); c.lineTo(I.x - ps * .6, bot); c.closePath(); c.stroke();
      const core = c.createRadialGradient(I.x, I.y + ps * .05, 0, I.x, I.y + ps * .05, ps * .7);
      core.addColorStop(0, 'rgba(255,255,255,.6)'); core.addColorStop(1, 'rgba(160,148,255,0)');
      c.globalAlpha = a * (.7 + .3 * Math.sin(t * 2) ** 2); c.fillStyle = core; c.fillRect(I.x - ps, I.y - ps, ps * 2, ps * 2);
    }

    /* 4 · espectro — 8 haces finos que se abren; cada uno con halo suave y un hilo brillante */
    if (fan > 0) {
      const a = 1 - out, spread = (W < 700 ? .7 : .95) * (.2 + .8 * fan), len = Math.hypot(W, H) * (.1 + .95 * fan), ox = I.x, oy = bot - 1;
      SPEC.forEach((col, i) => {
        const k = (i - 3.5) / 3.5, ang = Math.PI / 2 + k * spread * .5 + Math.sin(t * .6 + i) * .004;
        const ex = ox + Math.cos(ang) * len, ey = oy + Math.sin(ang) * len, nx = -Math.sin(ang), ny = Math.cos(ang);
        const wEnd = (W < 700 ? 22 : 40) * (.3 + .7 * fan) * (1 + out * 2.5);
        const g = c.createLinearGradient(ox, oy, ex, ey); g.addColorStop(0, rgba(col, .9)); g.addColorStop(.55, rgba(col, .28)); g.addColorStop(1, rgba(col, 0));
        c.globalAlpha = a * .55; c.fillStyle = g;
        c.beginPath(); c.moveTo(ox + nx, oy + ny); c.lineTo(ex + nx * wEnd, ey + ny * wEnd); c.lineTo(ex - nx * wEnd, ey - ny * wEnd); c.lineTo(ox - nx, oy - ny); c.fill();
        c.globalAlpha = a * .9; c.strokeStyle = g; c.lineWidth = .9;
        c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + Math.cos(ang) * len * .8, oy + Math.sin(ang) * len * .8); c.stroke();
      });
      // polvo de luz dentro del abanico
      for (const d of dust) {
        const ang = Math.PI / 2 + d.k * spread * .5, r = len * (.08 + .85 * ((d.d + t * d.v * .02) % 1));
        const x = ox + Math.cos(ang) * r + Math.sin(t * .7 + d.ph) * 4, y = oy + Math.sin(ang) * r;
        const tw = .4 + .6 * Math.sin(t * 2 + d.ph) ** 2;
        c.globalAlpha = a * fan * tw * .8; c.fillStyle = SPEC[Math.min(7, Math.floor((d.k + 1) * 4))];
        c.fillRect(x, y, d.s, d.s);
      }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }

  /* estado del scroll → capas HTML y fondo WebGL */
  const update = () => {
    const hitF = smooth(.235, .255, p) * (1 - smooth(.26, .36, p));
    flash.style.opacity = hitF * .35;
    S.flash = hitF * .12;
    S.prism = smooth(.36, .6, p) * (1 - smooth(.84, 1, p)) * .7;
    S.beam = Math.max(.16, smooth(0, .24, p) * .7 * (1 - smooth(.27, .4, p) * .75));
    names.forEach((el, i) => {
      const k = smooth(.4 + i * .04, .52 + i * .04, p) * (1 - smooth(.86, .96, p));
      el.style.opacity = k; el.style.transform = `translate3d(0,${(1 - k) * 18}px,0)`;
    });
    const lk = smooth(.55, .66, p) * (1 - smooth(.86, .96, p));
    line.style.opacity = lk; line.style.transform = `translate3d(0,${(1 - lk) * 12}px,0)`;
    rule.style.transform = `scaleX(${smooth(.5, .64, p) * (1 - smooth(.86, .96, p))})`;
  };

  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: s => { p = REDUCED ? Math.max(s.progress, .7) : s.progress; update(); },
    onToggle: s => { on = s.isActive; if (!on) { S.prism = 0; S.flash = 0; flash.style.opacity = 0; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); } }
  });
  loops.push(draw);
}
