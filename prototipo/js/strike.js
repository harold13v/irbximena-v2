/* ==========================================================================
   El rayo — transición entre el hero y "Qué es".
   Con el scroll:
     1. carga   : un rayo índigo, quebrado y con ramas, baja desde arriba y chisporrotea
     2. impacto : destello, sacudida y onda expansiva (el fondo WebGL se enciende con S.flash)
     3. haz     : el rayo se endereza en un haz de luz que atraviesa un prisma
     4. espectro: el haz se abre en los 8 colores de IRB® (el fondo se tiñe con S.prism)
     5. salida  : los colores se lavan y entra la sección "Qué es"
   Solo dibuja mientras la sección está en pantalla. Con movimiento reducido, imagen fija.
   ========================================================================== */
import { S, REDUCED, TOUCH, $, $$, clamp, smooth } from './state.js';
import { ScrollTrigger, loops } from './core.js';

const SPEC = ['#7A6CF0', '#E2574E', '#FF4A3D', '#FFD141', '#8BD336', '#3D8BFF', '#A35BD9', '#F196CE'];

/* rayo fractal: desplazamiento del punto medio + ramas */
function bolt(ax, ay, bx, by, spread, depth, rnd, out, branches, lvl = 0) {
  if (depth === 0) { out.push([bx, by]); return; }
  const mx = (ax + bx) / 2 + (rnd() - .5) * spread, my = (ay + by) / 2 + (rnd() - .5) * spread * .25;
  bolt(ax, ay, mx, my, spread / 2, depth - 1, rnd, out, branches, lvl);
  if (lvl < 1 && depth >= 4 && rnd() < .42) {
    const len = Math.hypot(bx - ax, by - ay) * (.6 + rnd() * .7), ang = Math.atan2(by - ay, bx - ax) + (rnd() < .5 ? -1 : 1) * (.45 + rnd() * .5);
    const b = [[mx, my]]; bolt(mx, my, mx + Math.cos(ang) * len, my + Math.sin(ang) * len, spread * .7, depth - 1, rnd, b, branches, lvl + 1);
    branches.push({ pts: b, at: out.length });
  }
  bolt(mx, my, bx, by, spread / 2, depth - 1, rnd, out, branches, lvl);
}
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

export function initStrike() {
  const sec = $('#rayo'); if (!sec) return;
  const stage = $('#strikeStage'), cv = $('#strikeCv'), c = cv.getContext('2d'), flash = $('#strikeFlash');
  const names = $$('.strike__name span', sec), line = $('.strike__line', sec);
  const dpr = Math.min(devicePixelRatio || 1, TOUCH ? 1.5 : 2);
  let W = 0, H = 0, p = 0, on = false, t = 0, seed = 7, lastGen = -1, main = [], branches = [];

  const resize = () => { W = stage.clientWidth || innerWidth; H = stage.clientHeight || innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); lastGen = -1; };
  resize(); addEventListener('resize', resize);

  const impact = () => ({ x: W / 2, y: H * (W < 700 ? .5 : .54) });
  const gen = () => {
    const rnd = seeded(seed), I = impact();
    main = [[W / 2 + (rnd() - .5) * W * .18, -20]]; branches = [];
    bolt(main[0][0], main[0][1], I.x, I.y, Math.min(W, 900) * .34, 8, rnd, main, branches);
  };

  /* trazo con resplandor: varias pasadas aditivas, de ancha y tenue a fina y brillante */
  const glow = (pts, n, a, scale = 1) => {
    if (n < 2) return;
    const passes = [[34, .05, '#5b4cf0'], [16, .12, '#7A6CF0'], [7, .35, '#a99cff'], [2.2, 1, '#f3efff']];
    for (const [w, al, col] of passes) {
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < n; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.strokeStyle = col; c.globalAlpha = al * a; c.lineWidth = w * scale; c.stroke();
    }
  };

  function draw(dt) {
    if (!on) return;
    if (!REDUCED) t += dt;
    const ctx = c; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const I = impact();
    const charge = smooth(.02, .27, p), hit = smooth(.27, .31, p), beamIn = smooth(.31, .42, p), fan = smooth(.38, .62, p), out = smooth(.8, 1, p);

    /* 1 · carga: el rayo baja; mientras carga, cambia de forma (parpadeo eléctrico) */
    if (p < .44) {
      const tick = Math.floor(t * (p < .27 ? 11 : 4));
      if (tick !== lastGen) { lastGen = tick; seed = 7 + (REDUCED ? 0 : tick % 9973); gen(); }
      const n = Math.max(2, Math.round(main.length * (hit > 0 ? 1 : charge)));
      const flick = REDUCED ? 1 : .55 + .45 * Math.abs(Math.sin(t * 37) * Math.sin(t * 13));
      const a = (hit > 0 ? 1 : (.35 + .65 * charge) * flick) * (1 - beamIn);
      glow(main, n, a, .7 + hit * .9);
      for (const b of branches) if (b.at < n) glow(b.pts, Math.min(b.pts.length, Math.round(b.pts.length * clamp((n - b.at) / 40))), a * .55, .55);
      // punta: chispa que baja con el rayo
      if (hit === 0 && charge > .02) {
        const [tx, ty] = main[n - 1], r = 30 + 30 * charge;
        const g = ctx.createRadialGradient(tx, ty, 0, tx, ty, r); g.addColorStop(0, 'rgba(225,220,255,.9)'); g.addColorStop(1, 'rgba(122,108,240,0)');
        ctx.globalAlpha = flick; ctx.fillStyle = g; ctx.fillRect(tx - r, ty - r, r * 2, r * 2);
      }
    }

    /* 2 · impacto: onda expansiva y núcleo encendido */
    if (hit > 0) {
      const k = smooth(.29, .52, p), R = Math.max(W, H) * (.05 + k * .95);
      ctx.globalAlpha = (1 - k) * .9; ctx.strokeStyle = '#b9b1ff'; ctx.lineWidth = 1.5 + 12 * (1 - k);
      ctx.beginPath(); ctx.ellipse(I.x, I.y, R, R * .32, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = (1 - k) * .35; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(I.x, I.y, R * .7, R * .22, 0, 0, Math.PI * 2); ctx.stroke();
      const core = Math.max(W, H) * (.12 + .25 * (1 - k)), g = ctx.createRadialGradient(I.x, I.y, 0, I.x, I.y, core);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.25, 'rgba(160,148,255,.55)'); g.addColorStop(1, 'rgba(91,76,240,0)');
      ctx.globalAlpha = (1 - smooth(.31, .5, p)) * hit; ctx.fillStyle = g; ctx.fillRect(I.x - core, I.y - core, core * 2, core * 2);
    }

    /* 3 · haz recto que baja hasta el prisma */
    const ps = Math.min(W, H) * (W < 700 ? .13 : .1); // tamaño del prisma
    const top = I.y - ps * .62, bot = I.y + ps * .45;
    if (beamIn > 0) {
      const a = beamIn * (1 - out), bw = 3 + 9 * beamIn + Math.sin(t * 3) * 1.2;
      const g = ctx.createLinearGradient(0, 0, 0, I.y);
      g.addColorStop(0, 'rgba(122,108,240,0)'); g.addColorStop(.35, 'rgba(160,150,255,.9)'); g.addColorStop(1, '#ffffff');
      for (const [w, al] of [[bw * 7, .07], [bw * 3, .2], [bw, .9]]) { ctx.globalAlpha = a * al; ctx.fillStyle = g; ctx.fillRect(I.x - w / 2, 0, w, I.y - ps * .1); }
      // el prisma
      ctx.globalAlpha = a; ctx.strokeStyle = '#f3efe6'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(I.x, top); ctx.lineTo(I.x + ps * .62, bot); ctx.lineTo(I.x - ps * .62, bot); ctx.closePath(); ctx.stroke();
      const pg = ctx.createRadialGradient(I.x, I.y, 0, I.x, I.y, ps); pg.addColorStop(0, 'rgba(255,255,255,.55)'); pg.addColorStop(1, 'rgba(160,148,255,0)');
      ctx.globalAlpha = a * (.6 + .4 * Math.sin(t * 2.4) ** 2); ctx.fillStyle = pg; ctx.fillRect(I.x - ps, I.y - ps, ps * 2, ps * 2);
    }

    /* 4 · espectro: 8 rayos que se abren desde el prisma hacia abajo */
    if (fan > 0) {
      const a = (1 - out * .85), spread = (W < 700 ? .5 : .62) * (.25 + .75 * fan), len = Math.hypot(W, H) * (.15 + .95 * fan);
      SPEC.forEach((col, i) => {
        const k = (i - 3.5) / 3.5, ang = Math.PI / 2 + k * spread + Math.sin(t * .8 + i) * .01;
        const x2 = I.x + Math.cos(ang) * len, y2 = bot - 2 + Math.sin(ang) * len, wEnd = (18 + 120 * fan + out * 260) * (W < 700 ? .6 : 1);
        const g = ctx.createLinearGradient(I.x, bot, x2, y2); g.addColorStop(0, col); g.addColorStop(1, col + '00');
        const nx = -Math.sin(ang), ny = Math.cos(ang);
        ctx.globalAlpha = a * (.55 + .25 * fan); ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(I.x + nx * 2, bot - 2 + ny * 2); ctx.lineTo(x2 + nx * wEnd / 2, y2 + ny * wEnd / 2); ctx.lineTo(x2 - nx * wEnd / 2, y2 - ny * wEnd / 2); ctx.lineTo(I.x - nx * 2, bot - 2 - ny * 2); ctx.fill();
        // hilo brillante en el centro de cada color
        ctx.globalAlpha = a * .8; ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(I.x, bot - 2); ctx.lineTo(I.x + Math.cos(ang) * len * .55, bot - 2 + Math.sin(ang) * len * .55); ctx.stroke();
      });
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  /* estado del scroll → capas HTML, fondo WebGL y sacudida */
  const update = () => {
    const hitF = smooth(.265, .29, p) * (1 - smooth(.3, .4, p));
    flash.style.opacity = hitF;
    S.flash = hitF * .7;
    const shake = REDUCED ? 0 : hitF * 14;
    stage.style.transform = shake > .3 ? `translate3d(${(Math.random() - .5) * shake}px,${(Math.random() - .5) * shake}px,0)` : '';
    S.prism = smooth(.4, .62, p) * (1 - smooth(.86, 1, p)) * .8;
    // el haz de fondo acompaña la carga y se retira cuando el prisma toma el relevo (si no, el fondo se lava a blanco)
    S.beam = Math.max(.16, smooth(0, .27, p) * .75 * (1 - smooth(.3, .45, p) * .7));
    names.forEach((el, i) => { const k = smooth(.44 + i * .05, .56 + i * .05, p) * (1 - smooth(.86, .96, p)); el.style.opacity = k; el.style.transform = `translate3d(0,${(1 - k) * 40}px,0)`; el.style.filter = `blur(${(1 - k) * 10}px)`; });
    const lk = smooth(.6, .7, p) * (1 - smooth(.88, .97, p)); line.style.opacity = lk; line.style.transform = `translate3d(0,${(1 - lk) * 24}px,0)`;
  };

  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: s => { p = REDUCED ? Math.max(s.progress, .7) : s.progress; update(); },
    onToggle: s => { on = s.isActive; if (!on) { S.prism = 0; flash.style.opacity = 0; stage.style.transform = ''; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); } }
  });
  loops.push(draw);
}
