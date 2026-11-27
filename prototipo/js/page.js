/* ==========================================================================
   IRB® v5 — subpáginas. Un solo bundle: el núcleo (core) se ejecuta al
   importarse y aquí se inicia sólo lo que pide cada página (body[data-page]).
   ========================================================================== */
import { S, REDUCED, TOUCH, isMobile, $, $$, clamp } from './state.js';
import { SPECTRUM, CONFIG } from './config.js';
import { sound } from './audio.js';
import { gsap, ScrollTrigger, PAGE, lenis, scrollTo, loops, pageEnter, finish, tilt, cart, productUrl, money, catName, catColor, choreograph, magnetize, bindCursor, cursorOn } from './core.js';
import { CATEGORIAS, INTENCIONES, PRODUCTOS, SESIONES, SEMINARIO, MAESTRIA, EQUIPO, MAESTROS, PAISES, BLOG, LINEAS, FORMATO, META } from './data.js';
import { drawCover } from './covers.js';
import { card, byId, intentName, syncButtons, watchCovers } from './shop.js';

pageEnter();
// en las subpáginas el rayo ya viene "refractado": el visitante llega desde el amor
S.slider = .38;
// el haz central acompaña el encabezado y luego se retira para que el contenido respire
const B0 = isMobile() ? .42 : .9; S.beam = B0;
addEventListener('load', () => { const first = $('#main > section'); if (first) ScrollTrigger.create({ trigger: first, start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => S.beam = B0 - s.progress * (B0 - .16) }); });

const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* lienzo animado genérico: sólo dibuja mientras está en pantalla */
function canvasLoop(cv, draw, { dprMax = 1.5, still = false } = {}) {
  if (!cv) return null;
  const ctx = cv.getContext('2d'), st = { W: 0, H: 0, on: false, t: 0, dpr: Math.min(devicePixelRatio || 1, dprMax) };
  const fit = () => { st.W = cv.clientWidth; st.H = cv.clientHeight; cv.width = Math.max(1, st.W * st.dpr); cv.height = Math.max(1, st.H * st.dpr); if (still || REDUCED) frame(0); };
  const frame = dt => { ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); ctx.clearRect(0, 0, st.W, st.H); draw(ctx, st.W, st.H, st.t, dt, st); };
  st.frame = frame;
  new ResizeObserver(fit).observe(cv); fit();
  new IntersectionObserver(es => es.forEach(e => st.on = e.isIntersecting)).observe(cv);
  if (!REDUCED && !still) loops.push(dt => { if (!st.on) return; st.t += dt; frame(dt); });
  return st;
}
/* parallax del puntero para los visuales del encabezado */
const P = { x: 0, y: 0 };
if (!TOUCH) addEventListener('pointermove', e => { P.x = e.clientX / innerWidth - .5; P.y = e.clientY / innerHeight - .5; }, { passive: true });

/* ==========================================================================
   Visuales de encabezado — cada uno dibuja la idea de su página
   ========================================================================== */
const HERO = {
  // QUÉ ES: 13 anillos (capas) que giran en sentidos alternos alrededor de un núcleo
  mandala(c, W, H, t) {
    const cx = W / 2 + P.x * 24, cy = H / 2 + P.y * 24, R = Math.min(W, H) * .46;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * .5); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.2, 'rgba(185,177,255,.5)'); g.addColorStop(1, 'rgba(122,108,240,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 13; i++) {
      const r = R * (.16 + i * .065), col = i === 12 ? '#ffffff' : SPECTRUM[i % 8], dir = i % 2 ? 1 : -1, seg = 3 + (i % 4);
      c.strokeStyle = rgba(col, .25 + .5 * Math.abs(Math.sin(t * .6 + i * .5))); c.lineWidth = i === 12 ? 2 : 1.3;
      for (let s = 0; s < seg; s++) { const a = t * .15 * dir * (1 + i * .04) + s * 6.283 / seg; c.beginPath(); c.arc(cx, cy, r, a, a + 6.283 / seg * .62); c.stroke(); }
    }
    const K = ['#E2574E', '#8BD336', '#3D8BFF', '#A35BD9'];
    K.forEach((k, i) => { const a = -1.5708 + i * 1.5708 + t * .12, x = cx + Math.cos(a) * R * .95, y = cy + Math.sin(a) * R * .95;
      const ng = c.createRadialGradient(x, y, 0, x, y, 22); ng.addColorStop(0, '#fff'); ng.addColorStop(.3, k); ng.addColorStop(1, rgba(k, 0)); c.fillStyle = ng; c.fillRect(x - 22, y - 22, 44, 44); });
    c.globalCompositeOperation = 'source-over';
  },
  // ESCUELA: cinco órbitas = cinco etapas de la ruta; cada una con su luz viajera
  orbits(c, W, H, t) {
    const cx = W / 2 + P.x * 20, cy = H / 2 + P.y * 20, R = Math.min(W, H) * .44, cols = ['#7A6CF0', '#E2574E', '#FFD141', '#8BD336', '#F196CE'];
    c.globalCompositeOperation = 'lighter';
    const sg = c.createRadialGradient(cx, cy, 0, cx, cy, R * .3); sg.addColorStop(0, 'rgba(255,255,255,.95)'); sg.addColorStop(.3, 'rgba(255,74,61,.4)'); sg.addColorStop(1, 'rgba(255,74,61,0)');
    c.fillStyle = sg; c.fillRect(0, 0, W, H);
    cols.forEach((col, i) => {
      const rx = R * (.3 + i * .17), ry = rx * (.36 + i * .04), rot = -.35 + i * .14, sp = .5 / (1 + i * .5), a = t * sp + i * 1.3;
      c.save(); c.translate(cx, cy); c.rotate(rot);
      c.strokeStyle = rgba(col, .28); c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.283); c.stroke();
      for (let k = 0; k < 14; k++) { const b = a - k * .05, x = Math.cos(b) * rx, y = Math.sin(b) * ry; c.fillStyle = rgba(col, (1 - k / 14) * .8); c.beginPath(); c.arc(x, y, 4 - k * .22, 0, 6.283); c.fill(); }
      c.restore();
    });
    c.globalCompositeOperation = 'source-over';
  },
  // SESIONES: un pulso que nace en el centro y se expande — el acompañamiento uno a uno
  pulse(c, W, H, t) {
    const cx = W / 2 + P.x * 18, cy = H / 2 + P.y * 18, R = Math.min(W, H) * .5;
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const k = ((t * .28 + i / 7) % 1), r = R * k, col = SPECTRUM[(i + Math.floor(t * .28)) % 8];
      c.strokeStyle = rgba(col, (1 - k) * .7); c.lineWidth = 1 + (1 - k) * 3; c.beginPath(); c.arc(cx, cy, r, 0, 6.283); c.stroke();
    }
    const beat = Math.pow(Math.max(0, Math.sin(t * 2.2)), 8);
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * (.22 + beat * .05)); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.35, 'rgba(61,139,255,.55)'); g.addColorStop(1, 'rgba(61,139,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
  },
  // RECURSOS: ondas superpuestas — lo que se escucha y se lee
  wave(c, W, H, t) {
    c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 8; k++) {
      c.strokeStyle = rgba(SPECTRUM[k], .55); c.lineWidth = 1.6; c.beginPath();
      for (let x = 0; x <= W; x += 4) {
        const u = x / W, env = Math.sin(u * Math.PI), y = H / 2 + (P.y * 30) + Math.sin(u * (6 + k) + t * (.8 + k * .12) + k) * H * .18 * env * (.4 + .6 * Math.sin(t * .4 + k));
        x ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
  }
};
// EQUIPO: constelación — un punto por maestro certificado, todos unidos al centro (Bogotá)
const STARS = MAESTROS.map((m, i) => { const a = i * 2.39996, r = Math.sqrt((i + 1) / MAESTROS.length); return { a, r, c: m.certs.includes('E') ? '#8BD336' : m.certs.includes('SC') ? '#A35BD9' : '#3D8BFF', tw: Math.random() * 6 }; });
HERO.constel = (c, W, H, t) => {
  const cx = W / 2 + P.x * 26, cy = H / 2 + P.y * 26, R = Math.min(W, H) * .46;
  c.globalCompositeOperation = 'lighter';
  STARS.forEach(s => {
    const a = s.a + t * .04, x = cx + Math.cos(a) * s.r * R, y = cy + Math.sin(a) * s.r * R * .82, tw = .5 + .5 * Math.sin(t * 1.6 + s.tw);
    c.strokeStyle = rgba(s.c, .08 + .1 * tw); c.lineWidth = 1; c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke();
    c.fillStyle = rgba(s.c, .55 + .45 * tw); c.beginPath(); c.arc(x, y, 2 + tw * 1.6, 0, 6.283); c.fill();
  });
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, 40); g.addColorStop(0, '#fff'); g.addColorStop(.4, 'rgba(139,211,54,.6)'); g.addColorStop(1, 'rgba(139,211,54,0)');
  c.fillStyle = g; c.fillRect(cx - 40, cy - 40, 80, 80);
  c.globalCompositeOperation = 'source-over';
};
[['#mandala', 'mandala'], ['#orbits', 'orbits'], ['#pulseCv', 'pulse'], ['#waveCv', 'wave'], ['#constel', 'constel']].forEach(([s, k]) => $(s) && canvasLoop($(s), HERO[k]));
// el encabezado se disuelve suavemente al bajar
if (!REDUCED) $$('.phero__viz').forEach(v => gsap.to(v, { yPercent: 18, opacity: .25, ease: 'none', scrollTrigger: { trigger: v.closest('section'), start: 'top top', end: 'bottom top', scrub: true } }));

/* niebla viva (misma que en la home) */
function fog(cv) {
  const B = Array.from({ length: 16 }, (_, i) => ({ x: Math.random(), y: .35 + Math.random() * .65, r: .18 + Math.random() * .3, sp: .006 + Math.random() * .012, o: Math.random() * 6.28, c: ['185,177,255', '122,108,240', '241,150,206', '61,46,230'][i % 4] }));
  canvasLoop(cv, (c, W, H, t) => {
    const hg = c.createRadialGradient(W * .5, H * .38, 0, W * .5, H * .38, W * .5); hg.addColorStop(0, 'rgba(122,108,240,.45)'); hg.addColorStop(1, 'rgba(122,108,240,0)');
    c.fillStyle = hg; c.fillRect(0, 0, W, H);
    for (const b of B) { const x = ((b.x + t * b.sp) % 1.4 - .2) * W, y = (b.y + Math.sin(t * .3 + b.o) * .03) * H, r = b.r * W, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${b.c},.22)`); g.addColorStop(1, `rgba(${b.c},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  });
}

/* tarjetas que se voltean */
document.addEventListener('click', e => { const f = e.target.closest('[data-flip]'); if (!f || e.target.closest('a')) return; f.classList.toggle('is-flip'); sound.note(5 + [...f.parentElement.children].indexOf(f), .05); });

/* llegar a una subsección desde otra página (p. ej. escuela.html#maestria) */
function arriveAtHash(handler) {
  const go = () => { const h = decodeURIComponent(location.hash.slice(1)); if (!h) return; if (handler && handler(h)) return; const el = document.getElementById(h); if (el) setTimeout(() => scrollTo(el, { duration: 1.2, offset: -20 }), 350); };
  addEventListener('load', go); addEventListener('hashchange', go);
}

/* ==========================================================================
   QUÉ ES IRB®
   ========================================================================== */
function queEs() {
  /* La cajita de los tesoros: el polvo (las creencias) cubre una luz que siempre estuvo ahí */
  const stage = $('#boxStage'), cv = $('#boxCv');
  const dust = document.createElement('canvas'), dctx = dust.getContext('2d', { willReadFrequently: true }); // máscara de polvo
  let cleared = false, dirty = 0, dustA = 1;
  const st = canvasLoop(cv, (c, W, H, t) => {
    // el tesoro: un núcleo de luz blanca que se abre en los 8 colores
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .42;
    c.fillStyle = '#0b0928'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) { const a = t * .25 + i * .785, x = cx + Math.cos(a) * R * .9, y = cy + Math.sin(a) * R * .9; c.strokeStyle = rgba(SPECTRUM[i], .65); c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke(); }
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * .7); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(185,177,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    if (dustA > 0) { c.globalAlpha = dustA; c.drawImage(dust, 0, 0, W, H); c.globalAlpha = 1; }
  }, { dprMax: 1.25 });
  const paintDust = () => {
    dust.width = Math.max(1, st.W); dust.height = Math.max(1, st.H);
    const W = dust.width, H = dust.height, g = dctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#6d6154'); g.addColorStop(1, '#3d342c'); dctx.fillStyle = g; dctx.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 14; i++) { dctx.fillStyle = `rgba(${200 + Math.random() * 55},${180 + Math.random() * 50},${150 + Math.random() * 40},${Math.random() * .16})`; dctx.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 1 + Math.random() * 2); }
    dctx.fillStyle = 'rgba(243,239,230,.55)'; dctx.font = `500 ${Math.max(11, W * .028)}px "Geist Mono", monospace`; dctx.textAlign = 'center';
    dctx.fillText('"ESO NO ES POSIBLE"   "SÉ REALISTA"   "POR TU BIEN"', W / 2, H * .2);
    dctx.fillText('"NO ALCANZA"   "PRIMERO EL DEBER"', W / 2, H * .82);
  };
  new ResizeObserver(() => { if (!cleared) paintDust(); }).observe(cv); paintDust();
  const erase = (x, y, r) => {
    dctx.globalCompositeOperation = 'destination-out';
    const g = dctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = g; dctx.beginPath(); dctx.arc(x, y, r, 0, 6.283); dctx.fill(); dctx.globalCompositeOperation = 'source-over';
    if (REDUCED) st.frame(0);
    if (++dirty % 12 === 0) check();
  };
  const check = () => {
    const W = dust.width, H = dust.height, d = dctx.getImageData(0, 0, W, H).data; let empty = 0, n = 0;
    for (let i = 3; i < d.length; i += 4 * 97) { n++; if (d[i] < 40) empty++; }
    if (empty / n > .5) reveal();
  };
  const reveal = () => {
    if (cleared) return; cleared = true; stage.classList.add('is-clear');
    sound.chord(5); const o = { a: 1 }; gsap.to(o, { a: 0, duration: 1.6, ease: 'power2.out', onUpdate: () => { dustA = o.a; if (REDUCED) st.frame(0); } });
  };
  let last = null;
  cv.addEventListener('pointermove', e => {
    if (cleared || e.pointerType === 'touch') return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    $('#boxHint').classList.add('is-off');
    if (last) { const dx = x - last[0], dy = y - last[1], n = Math.ceil(Math.hypot(dx, dy) / 10); for (let i = 1; i <= n; i++) erase(last[0] + dx * i / n, last[1] + dy * i / n, Math.min(r.width, r.height) * .09); }
    last = [x, y];
  });
  cv.addEventListener('pointerleave', () => last = null);
  // en móvil (y para quien sólo hace scroll): el scroll mismo va quitando el polvo en espiral
  let sp = 0;
  ScrollTrigger.create({ trigger: stage, start: 'top 75%', end: 'center 35%', onUpdate: s => {
    if (cleared) return; const W = dust.width, H = dust.height, to = s.progress;
    while (sp < to) { sp += .004; const a = sp * 40, rr = sp * Math.min(W, H) * .62; erase(W / 2 + Math.cos(a) * rr, H / 2 + Math.sin(a) * rr * .8, Math.min(W, H) * (TOUCH ? .12 : .06)); }
    if (to > .97 && TOUCH) reveal();
  } });
  if (TOUCH) $('#boxHint').textContent = 'Desliza hacia abajo para quitar el polvo';

  /* comandos: la lista y la figura se iluminan juntas */
  const btns = $$('#cmdList button'), nodes = $$('#bodySvg .cmd');
  let auto = 0, userSet = false;
  const setCmd = k => { btns.forEach(b => b.classList.toggle('is-on', b.dataset.k === k)); nodes.forEach(n => n.classList.toggle('is-on', n.dataset.k === k)); };
  btns.forEach(b => { const go = () => { userSet = true; setCmd(b.dataset.k); sound.note(3 + btns.indexOf(b) * 2, .05); }; b.addEventListener('mouseenter', go); b.addEventListener('click', go); });
  nodes.forEach(n => n.addEventListener('click', () => { userSet = true; setCmd(n.dataset.k); }));
  setCmd('corazon');
  let tm = null; ScrollTrigger.create({ trigger: '#sistema', start: 'top 60%', end: 'bottom 20%', onToggle: s => { clearInterval(tm); if (s.isActive && !REDUCED) tm = setInterval(() => { if (userSet) return clearInterval(tm); auto = (auto + 1) % 4; setCmd(btns[auto].dataset.k); }, 2600); } });

  /* 13 capas: 12 de color y la 13, el Campo Punto Cero, en blanco */
  $('.capas13').innerHTML = Array.from({ length: 13 }, (_, i) => `<i style="--c:${i === 12 ? '#ffffff' : SPECTRUM[i % 8]}" title="Capa ${i + 1}"><span>${String(i + 1).padStart(2, '0')}</span></i>`).join('');
  if (!REDUCED) gsap.from('.capas13 i', { scaleY: 0, transformOrigin: '50% 100%', stagger: .05, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '.capas13', start: 'top 90%' } });
  // la tarjeta vs: la versión IRB® se enciende al entrar
  ScrollTrigger.create({ trigger: '.vs__grid', start: 'top 65%', once: true, onEnter: () => $('.vs__card--lit').classList.add('is-on') });
  tilt('.fw', 6);
}

/* ==========================================================================
   ESCUELA
   ========================================================================== */
function escuela() {
  // módulos del seminario: avanzan solos mientras se leen; el usuario puede elegir
  const tabs = $('#modTabs'), M = SEMINARIO.modulos;
  tabs.innerHTML = M.map((m, i) => `<button role="tab" style="--c:${SPECTRUM[i]}" data-i="${i}"><b>${String(i + 1).padStart(2, '0')}</b><span>${m.n}</span></button>`).join('');
  let cur = -1, timer = null, inView = false, paused = false;
  const DUR = 6;
  const show = i => {
    if (i === cur) return; cur = i;
    $$('button', tabs).forEach((b, k) => { b.classList.toggle('is-on', k === i); b.classList.toggle('is-done', k < i); b.setAttribute('aria-selected', k === i); });
    $('#modWk').textContent = `Semana ${String(i + 1).padStart(2, '0')} de 08`; $('#modT').textContent = M[i].n; $('#modD').textContent = M[i].d;
    $('#modPanel').style.setProperty('--c', SPECTRUM[i]);
    if (!REDUCED) gsap.fromTo(['#modT', '#modD'], { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .06, ease: 'expo.out' });
    gsap.killTweensOf('#modBar'); gsap.fromTo('#modBar', { scaleX: 0 }, { scaleX: 1, duration: DUR, ease: 'none', paused: paused || !inView || REDUCED });
    clearTimeout(timer); if (!paused && inView && !REDUCED) timer = setTimeout(() => show((cur + 1) % M.length), DUR * 1000);
  };
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; paused = true; clearTimeout(timer); show(+b.dataset.i); sound.note(+b.dataset.i + 2, .05); });
  ScrollTrigger.create({ trigger: '.mods', start: 'top 75%', end: 'bottom 25%', onToggle: s => { inView = s.isActive; if (inView && !paused) { cur = cur < 0 ? -1 : cur; const n = cur < 0 ? 0 : cur; cur = -1; show(n); } else clearTimeout(timer); } });
  show(0);

  $('#semIncl').innerHTML = SEMINARIO.incluye.map(t => `<li><i>✓</i>${t}</li>`).join('');
  $('#fitYes').innerHTML = SEMINARIO.si.map(t => `<li>${t}</li>`).join('');
  $('#fitNo').innerHTML = SEMINARIO.no.map(t => `<li>${t}</li>`).join('');
  // 13 áreas: tocar una enciende las demás en onda — "lo que se ordena en una se refleja en todas"
  const areas = $('#semAreas');
  areas.innerHTML = SEMINARIO.areas.map((a, i) => `<span style="--c:${i === 12 ? '#ffffff' : SPECTRUM[i % 8]}">${a}</span>`).join('');
  const chips = $$('span', areas);
  chips.forEach((ch, i) => ch.addEventListener('pointerenter', () => { chips.forEach((o, k) => { const d = Math.abs(k - i); setTimeout(() => { o.classList.add('is-wave'); setTimeout(() => o.classList.remove('is-wave'), 520); }, d * 55); }); }));

  $('#gmBlocks').innerHTML = MAESTRIA.bloques.map((b, i) => `<div class="gmb spot" style="--c:${SPECTRUM[i % 8]}"><b>${String(i + 1).padStart(2, '0')}</b><span>${b}</span></div>`).join('');
  $('#gmMeds').innerHTML = MAESTRIA.meditaciones.map(m => `<li>${m}</li>`).join('');
  $('#certGrid').innerHTML = MAESTRIA.certificaciones.map(c => `
    <article class="cert spot" style="--c:${c.c}"><span class="cert__k">${c.k}</span><h3>${c.n}</h3><p>${c.d}</p>
      ${c.precio ? `<span class="cert__p mono">USD ${c.precio}</span>` : ''}
      <a class="link-line" href="${c.k === 'E' ? 'https://api.whatsapp.com/send?phone=573104283751&text=Hola,%20quiero%20informaci%C3%B3n%20de%20la%20certificaci%C3%B3n%20en%20Ergon%C3%A9tica' : MAESTRIA.cta}" target="_blank" rel="noopener">Pedir información ↗</a></article>`).join('');
  tilt('.cert', 7); tilt('.gmb', 5);

  // retiro: brasas que suben (los fuegos de IRB®)
  const E = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), s: .02 + Math.random() * .05, r: .8 + Math.random() * 2.4, c: ['#FFD141', '#FF4A3D', '#E2574E', '#F196CE'][Math.floor(Math.random() * 4)], w: Math.random() * 6 }));
  canvasLoop($('#retreatCv'), (c, W, H, t) => {
    const g = c.createRadialGradient(W * .5, H * 1.05, 0, W * .5, H * 1.05, H * .9); g.addColorStop(0, 'rgba(255,74,61,.5)'); g.addColorStop(.5, 'rgba(226,87,78,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
    E.forEach(e => { const y = (1 - ((e.y + t * e.s) % 1)) * H, x = (e.x + Math.sin(t + e.w) * .015) * W, a = Math.min(1, y / H * 1.4); c.fillStyle = rgba(e.c, a * .8); c.beginPath(); c.arc(x, y, e.r, 0, 6.283); c.fill(); });
    c.globalCompositeOperation = 'source-over';
  });
  // la línea de la ruta se dibuja al pasar
  if (!REDUCED) gsap.fromTo('.route__line', { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: '.route', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  // barra fija de inscripción: aparece tras el encabezado, se retira cuando el CTA real está en pantalla
  const sc = $('#stickyCta');
  if (sc) {
    let past = false; const vis = new Set();
    const upd = () => sc.classList.toggle('is-on', past && !vis.size);
    ScrollTrigger.create({ trigger: '.phero', start: 'bottom 40%', onEnter: () => { past = true; upd(); }, onLeaveBack: () => { past = false; upd(); } });
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); upd(); });
    $$('.sem__cta, .gm__inv, .footer, .retreat').forEach(el => io.observe(el));
  }
  arriveAtHash();
}

/* ==========================================================================
   TIENDA
   ========================================================================== */
function tienda() {
  const ICOL = { miedo: '#7A6CF0', riqueza: '#FFD141', amor: '#F196CE', conciencia: '#A35BD9', salud: '#8BD336', meditar: '#3D8BFF', proposito: '#E2574E' };
  const ST = { cat: 'all', intent: null, q: '', sort: 'rel' };
  const ALL = PRODUCTOS;
  // (las cifras del catálogo ahora viven en la escalera de profundidad)

  /* cielo del encabezado: partículas que toman el color de la intención elegida */
  const col = { r: 122, g: 108, b: 240 };
  const parts = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random(), s: Math.random() * 6 }));
  canvasLoop($('#sheroCv'), (c, W, H, t) => {
    const g = c.createRadialGradient(W * .72, H * .42, 0, W * .72, H * .42, W * .6); g.addColorStop(0, `rgba(${col.r | 0},${col.g | 0},${col.b | 0},.32)`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    parts.forEach(p => { const x = ((p.x + t * .008 * p.z + P.x * .02 * p.z) % 1) * W, y = ((p.y - t * .012 * p.z + 1) % 1) * H, tw = .4 + .6 * Math.sin(t * 1.3 + p.s);
      c.fillStyle = `rgba(${col.r | 0},${col.g | 0},${col.b | 0},${.35 * tw * p.z})`; c.beginPath(); c.arc(x, y, 1 + p.z * 1.8, 0, 6.283); c.fill(); });
    c.globalCompositeOperation = 'source-over';
  });
  const tint = hex => { const n = parseInt(hex.slice(1), 16); gsap.to(col, { r: n >> 16, g: (n >> 8) & 255, b: n & 255, duration: 1.2, ease: 'power2.out' }); };

  /* intenciones */
  const intents = $('#intents');
  intents.innerHTML = INTENCIONES.map(i => `<button style="--c:${ICOL[i.id]}" data-intent="${i.id}" aria-pressed="false"><i></i>${i.n}<sup>${ALL.filter(p => p.tags.includes(i.id)).length}</sup></button>`).join('');
  intents.addEventListener('click', e => { const b = e.target.closest('[data-intent]'); if (!b) return; setIntent(ST.intent === b.dataset.intent ? null : b.dataset.intent, true); });
  function setIntent(id, fromUser) {
    ST.intent = id;
    $$('[data-intent]').forEach(b => { const on = b.dataset.intent === id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    tint(id ? ICOL[id] : '#7A6CF0'); sound.note(id ? 4 + INTENCIONES.findIndex(i => i.id === id) : 2, .06);
    ruta(); apply();
    if (fromUser && id) setTimeout(() => scrollTo('#ruta', { offset: -90 }), 120);
  }

  /* ruta sugerida: taller (entender) → meditación (practicar) → música o conferencia (acompañar) */
  function ruta() {
    const box = $('#ruta'), id = ST.intent;
    if (!id) { box.hidden = true; ScrollTrigger.refresh(); return; }
    const pick = cats => { for (const c of cats) { const l = ALL.filter(p => p.cat === c && p.tags.includes(id)); if (l.length) return l.find(p => p.mes) || l[0]; } return null; };
    const steps = [['Entender', pick(['talleres'])], ['Practicar cada día', pick(['meditaciones'])], ['Acompañarte', pick(['musica', 'conferencias'])]].filter(s => s[1]);
    const free = ALL.find(p => p.cat === 'gratis' && p.tags.includes(id));
    box.hidden = false; box.style.setProperty('--c', ICOL[id]);
    $('#rutaEy').textContent = `Tu ruta · ${intentName(id)}`;
    $('#rutaT').innerHTML = `${steps.length} pasos para <span class="h-serif">${intentName(id).toLowerCase()}.</span>`;
    $('#rutaSteps').innerHTML = steps.map(([k, p], i) => `<li data-view="${p.id}" style="--c:${catColor(p.cat)}"><canvas data-cover="${p.id}"></canvas><div><span class="mono">${String(i + 1).padStart(2, '0')} · ${k}</span><b>${p.n}</b><em>${catName(p.cat)} · ${money(p.p)}</em></div></li>`).join('')
      + (free ? `<li class="is-free" data-view="${free.id}"><canvas data-cover="${free.id}"></canvas><div><span class="mono">Antes de empezar · gratis</span><b>${free.n}</b><em>${free.sub || 'Recurso'} · Gratis</em></div></li>` : '');
    $$('#rutaSteps canvas').forEach(cv => { const p = byId(cv.dataset.cover); requestAnimationFrame(() => drawCover(cv, p, { w: 64, h: 76, mini: true })); });
    const total = steps.reduce((s, [, p]) => s + p.p, 0);
    $('#rutaTotal').textContent = `USD ${total}`;
    $('#rutaAdd').onclick = () => { steps.forEach(([, p]) => cart.add(p.id)); sound.chord(6); $('#rutaAdd .btn-inner').textContent = '✓ Ruta guardada'; };
    $('#rutaAdd .btn-inner').textContent = steps.every(([, p]) => cart.has(p.id)) ? '✓ Ruta guardada' : 'Guardar la ruta';
    $('#rutaFirst').href = productUrl(steps[0][1]); $('#rutaFirst').dataset.buy = steps[0][1].id;
    if (!REDUCED) gsap.from('#rutaSteps li', { x: 40, opacity: 0, stagger: .08, duration: .9, ease: 'expo.out' });
    ScrollTrigger.refresh();
  }

  /* escalera de profundidad: cada nivel prepara el siguiente */
  const rng = cs => { const v = ALL.filter(p => cs.includes(p.cat) && p.p > 0).map(p => p.p); return v.length ? `USD ${Math.min(...v)}–${Math.max(...v)}` : ''; };
  const LAD = [
    ['01', 'Empieza sin pagar', 'Una meditación, guías y mini cursos para tu primer contacto.', 'Gratis', '#gratis', '#8BD336'],
    ['02', 'Practica cada día', 'Meditaciones guiadas y música para sostener la frecuencia en tu rutina.', rng(['meditaciones', 'musica']), '#meditaciones', '#7A6CF0'],
    ['03', 'Profundiza en un tema', 'Talleres y conferencias para transformar un área concreta de tu vida.', rng(['talleres', 'conferencias']), '#talleres', '#E2574E'],
    ['04', 'Vive el método completo', 'El Seminario de Iniciación: 8 semanas con tutores y comunidad.', 'Escuela IRB®', 'escuela.html#seminario', '#FFD141'],
    ['05', 'Acompañamiento 1 a 1', 'Sesiones personalizadas con Ximena, Nancy Beltrán o terapeutas certificados.', 'Sesiones', 'sesiones.html', '#3D8BFF']
  ];
  $('#ladder').innerHTML = LAD.map(([n, t, d, pr, href, c]) => `<li style="--c:${c}"><a href="${href.startsWith('#') ? 'tienda.html' + href : href}" class="spot"><b>${n}</b><strong>${t}</strong><p>${d}</p><span>${pr} →</span></a></li>`).join('');

  $('#ladder').addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; const h = (a.getAttribute('href').split('#')[1] || ''); if (!a.getAttribute('href').startsWith('tienda.html#')) return; e.preventDefault(); e.stopPropagation(); setCat(h); scrollTo('#catalogo', { offset: -80 }); });

  /* destacados del mes */
  const mes = ALL.filter(p => p.mes);
  $('#mesGrid').innerHTML = mes.map(p => `
    <article class="mcard2 spot" style="--c:${catColor(p.cat)}" data-view="${p.id}" tabindex="0">
      <canvas data-cover="${p.id}"></canvas>
      <div class="mcard2__in"><span class="mono">${catName(p.cat)} del mes</span><h3>${p.n}</h3>${p.sub ? `<em>${p.sub}</em>` : ''}<p>${p.d}</p>
        <div class="mcard2__f"><b>${money(p.p)}</b><a class="btn btn--solid" data-buy="${p.id}" href="${productUrl(p)}" target="_blank" rel="noopener"><span class="btn-inner">Comprar <span class="arr">↗</span></span></a><button class="btn btn--ghost" data-add="${p.id}"><span class="btn-inner">+ Guardar</span></button></div></div>
    </article>`).join('');
  watchCovers($('#mesGrid'));
  tilt('.mcard2', 4);

  /* categorías */
  const cats = $('#cats');
  cats.innerHTML = `<button role="tab" data-cat="all" style="--c:#b9b1ff" class="is-on"><b>Todo</b><sup>${ALL.length}</sup></button>` + CATEGORIAS.map(c => `<button role="tab" data-cat="${c.id}" style="--c:${c.c}"><b>${c.n}</b><sup>${ALL.filter(p => p.cat === c.id).length}</sup><span>${c.d}</span></button>`).join('');
  cats.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; setCat(b.dataset.cat); });
  function setCat(c) { ST.cat = c; $$('[data-cat]').forEach(b => { b.classList.toggle('is-on', b.dataset.cat === c); b.setAttribute('aria-selected', b.dataset.cat === c); }); sound.note(3, .05); apply(); }

  /* búsqueda + orden */
  const q = $('#q'); let qt;
  q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { ST.q = q.value.trim(); apply(); }, 120); });
  addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== q && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); scrollTo('#catalogo', { offset: -80 }); setTimeout(() => q.focus(), 500); } });
  $('#sort').addEventListener('change', e => { ST.sort = e.target.value; apply(); });
  $('#reset').addEventListener('click', () => { ST.q = ''; q.value = ''; setIntent(null); setCat('all'); });
  $('#active').addEventListener('click', e => { const x = e.target.closest('[data-clear]'); if (!x) return; const k = x.dataset.clear; if (k === 'q') { ST.q = ''; q.value = ''; apply(); } if (k === 'cat') setCat('all'); if (k === 'intent') setIntent(null); });

  const hay = p => norm([p.n, p.sub, p.d, catName(p.cat), ...p.tags.map(intentName)].join(' '));
  const grid = $('#grid'), count = $('#count');
  function apply() {
    let list = ALL.filter(p => (ST.cat === 'all' || p.cat === ST.cat) && (!ST.intent || p.tags.includes(ST.intent)));
    if (ST.q) { const words = norm(ST.q).split(/\s+/); list = list.filter(p => { const h = hay(p); return words.every(w => h.includes(w)); }); }
    if (ST.sort === 'asc') list.sort((a, b) => a.p - b.p); else if (ST.sort === 'desc') list.sort((a, b) => b.p - a.p);
    else if (ST.sort === 'az') list.sort((a, b) => a.n.localeCompare(b.n, 'es'));
    else list.sort((a, b) => (b.mes ? 1 : 0) - (a.mes ? 1 : 0));
    // FLIP: recordar posiciones, reordenar, animar desde la posición anterior
    const before = new Map(); $$('.pcard', grid).forEach(el => before.set(el, el.getBoundingClientRect()));
    const els = list.map(card);
    $$('.pcard', grid).forEach(el => { if (!els.includes(el)) el.remove(); });
    els.forEach(el => grid.appendChild(el));
    if (!REDUCED) els.forEach((el, i) => {
      const b = before.get(el), a = el.getBoundingClientRect();
      if (b) { const dx = b.left - a.left, dy = b.top - a.top; if (dx || dy) gsap.fromTo(el, { x: dx, y: dy }, { x: 0, y: 0, duration: .8, ease: 'expo.out', overwrite: 'auto' }); }
      else gsap.fromTo(el, { opacity: 0, y: 40, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .7, delay: Math.min(i, 12) * .03, ease: 'expo.out', overwrite: 'auto' });
    });
    count.textContent = `${list.length} de ${ALL.length} recursos`;
    $('#empty').hidden = list.length > 0;
    const chips = [];
    if (ST.cat !== 'all') chips.push(['cat', CATEGORIAS.find(c => c.id === ST.cat).n]);
    if (ST.intent) chips.push(['intent', intentName(ST.intent)]);
    if (ST.q) chips.push(['q', `"${esc(ST.q)}"`]);
    $('#active').innerHTML = chips.map(([k, t]) => `<button data-clear="${k}">${t} <i>×</i></button>`).join('');
    syncButtons(); tilt('.pcard', 6); bindCursor(grid);
    ScrollTrigger.refresh();
  }

  /* libro y gratis */
  const libro = byId('l-irb');
  const syncBook = () => { $('#bookBuy').href = productUrl(libro); };
  cart.listeners.push(syncBook); syncBook();
  bookTilt();

  /* vista rápida */
  // "para quién es" por formato: ayuda a decidir sin prometer resultados
  const PARA = {
    talleres: ['Quieres trabajar un tema concreto de tu vida con calma y en profundidad', 'Prefieres aprender a tu ritmo y volver al contenido cuando lo necesites', 'Buscas herramientas prácticas que puedas aplicar desde el primer día'],
    meditaciones: ['Quieres una práctica guiada, corta y fácil de sostener', 'Estás empezando a meditar, o ya meditas y quieres la frecuencia IRB®', 'Te sirve tener un momento fijo del día solo para ti'],
    musica: ['Te gusta meditar, orar o descansar con música', 'Quieres armonizar tus espacios con mantras y tonos IRB®', 'Prefieres escuchar más que leer o ver videos'],
    conferencias: ['Quieres escuchar a Ximena desarrollar un tema completo', 'Buscas una mirada nueva antes de comprometerte con un taller', 'Te gusta aprender escuchando, en el carro o caminando'],
    libro: ['Quieres entender los fundamentos de IRB® desde casa', 'Prefieres leer y subrayar a tu ritmo', 'Buscas un regalo con sentido para alguien que quieres'],
    gratis: ['Es tu primer contacto con IRB®', 'Quieres probar antes de invertir', 'Te sirve un recurso corto para empezar hoy']
  };
  const qv = $('#qv');
  let qvId = null;
  function openQV(id) {
    const p = byId(id); if (!p) return; qvId = id;
    qv.style.setProperty('--c', catColor(p.cat));
    $('#qvArt').innerHTML = p.cover ? `<img src="${p.cover}" alt="">` : '<canvas></canvas>';
    $('#qvCat').textContent = catName(p.cat) + (p.mes ? ' · Del mes' : '');
    $('#qvT').textContent = p.n; $('#qvSub').textContent = p.sub || ''; $('#qvD').textContent = p.d;
    $('#qvTags').innerHTML = p.tags.map(t => `<button style="--c:${ICOL[t]}" data-goto-intent="${t}">${intentName(t)}</button>`).join('');
    $('#qvP').textContent = money(p.p);
    $('#qvGet').innerHTML = [FORMATO[p.cat] + (p.sub && p.cat !== 'gratis' ? ` · ${p.sub}` : ''), META[p.id], '100% online, desde cualquier dispositivo', p.p === 0 ? 'Sin costo' : 'Pago único, sin suscripción'].filter(Boolean).map(t => `<li>${t}</li>`).join('');
    $('#qvFit').innerHTML = (PARA[p.cat] || []).map(t => `<li>${t}</li>`).join('');
    $('#qvAdd').dataset.add = id; syncButtons(); syncQV();
    const rel = ALL.filter(o => o.id !== id && o.tags.some(t => p.tags.includes(t))).sort((a, b) => b.tags.filter(t => p.tags.includes(t)).length - a.tags.filter(t => p.tags.includes(t)).length || (a.cat === p.cat) - (b.cat === p.cat)).slice(0, 3);
    $('#qvRel').innerHTML = rel.map(o => `<button data-qv="${o.id}" style="--c:${catColor(o.cat)}"><canvas data-cover="${o.id}"></canvas><span><b>${o.n}</b><em>${catName(o.cat)} · ${money(o.p)}</em></span></button>`).join('');
    document.body.classList.add('qv-open'); qv.setAttribute('aria-hidden', 'false'); lenis && lenis.stop();
    requestAnimationFrame(() => { const cv = $('#qvArt canvas'); if (cv) drawCover(cv, p); $$('#qvRel canvas').forEach(c => drawCover(c, byId(c.dataset.cover), { w: 56, h: 66, mini: true })); });
    if (!REDUCED) gsap.fromTo('.qv__body > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .04, duration: .7, ease: 'expo.out', delay: .15 });
    sound.note(6, .05);
    history.replaceState(null, '', '#' + id);
  }
  const syncQV = () => { if (!qvId) return; const p = byId(qvId); const pay = $('#qvPay'); pay.href = productUrl(p); $('.btn-inner', pay).innerHTML = (p.p === 0 ? 'Recibir gratis' : 'Comprar ahora') + ' <span class="arr">↗</span>'; };
  cart.listeners.push(syncQV);
  function closeQV() { if (!document.body.classList.contains('qv-open')) return; document.body.classList.remove('qv-open'); qv.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); qvId = null; history.replaceState(null, '', location.pathname); }
  qv.addEventListener('click', e => {
    if (e.target.closest('[data-qv-close]')) return closeQV();
    const r = e.target.closest('[data-qv]'); if (r) return openQV(r.dataset.qv);
    const gi = e.target.closest('[data-goto-intent]'); if (gi) { closeQV(); setIntent(gi.dataset.gotoIntent, true); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeQV(); });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-add], [data-buy], .qv')) return;
    if (e.target.closest('[data-buy]')) return;
    const v = e.target.closest('[data-view], .pcard__art, .pcard__title'); if (!v) return;
    const id = v.dataset.view || (v.closest('.pcard') || {}).dataset?.id; if (id) { e.preventDefault(); openQV(id); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('.pcard, .mcard2')) openQV(e.target.dataset.id || e.target.dataset.view); });

  apply();
  /* rutas por enlace: #talleres → filtra; #t-tiempo → abre el producto */
  arriveAtHash(h => {
    if (CATEGORIAS.some(c => c.id === h) && h !== 'libro') { setCat(h); setTimeout(() => scrollTo('#catalogo', { offset: -80 }), 350); return true; }
    if (INTENCIONES.some(i => i.id === h)) { setIntent(h, true); return true; }
    if (byId(h)) { setTimeout(() => openQV(h), 400); return true; }
    return false;
  });
}
function bookTilt() {
  const card = $('#bookCard'); if (!card || TOUCH) return;
  card.parentElement.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; card.style.transform = `rotateY(${(x - .5) * 22}deg) rotateX(${(.5 - y) * 18}deg) translateZ(20px)`; card.style.setProperty('--gx', x * 100 + '%'); card.style.setProperty('--gy', y * 100 + '%'); });
  card.parentElement.addEventListener('pointerleave', () => card.style.transform = '');
}

/* ==========================================================================
   SESIONES
   ========================================================================== */
function sesiones() {
  const grid = $('#sesGrid'), ag = n => `https://api.whatsapp.com/send?phone=573213042822&text=${encodeURIComponent(`Hola, quiero agendar la sesión ${n}`)}`;
  grid.innerHTML = SESIONES.map((s, i) => `
    <article class="sesc spot${s.star ? ' is-star' : ''}" style="--c:${s.c}" data-mod="${s.mod.join(' ')}" data-emp="${s.empresa ? 1 : 0}">
      <div class="sesc__top"><b>${String(i + 1).padStart(2, '0')}</b><div class="sesc__mods">${s.mod.map(m => `<span>${m}</span>`).join('')}${s.dur ? `<span>${s.dur}</span>` : ''}</div></div>
      ${s.star ? '<span class="sesc__star">Con Ximena</span>' : ''}${s.empresa ? '<span class="sesc__star sesc__star--emp">Empresas y equipos</span>' : ''}
      <h3>${s.n}</h3><p>${s.d}</p>
      <div class="sesc__f"><span class="mono">${s.f}</span>
        <div class="sesc__acts">${s.url.includes('whatsapp') ? '' : `<a class="link-line" href="${s.url}" target="_blank" rel="noopener">Detalles ↗</a>`}<a class="btn btn--solid" href="${s.url.includes('whatsapp') ? s.url : ag(s.n)}" target="_blank" rel="noopener"><span class="btn-inner">Agendar ↗</span></a></div></div>
      <i class="sesc__ring" aria-hidden="true"></i>
    </article>`).join('');
  tilt('.sesc', 5);
  $('#sesFilter').addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return; const f = b.dataset.f;
    $$('#sesFilter button').forEach(x => x.classList.toggle('is-on', x === b));
    const cards = $$('.sesc', grid);
    cards.forEach(c => { const on = f === 'all' || (f === 'empresa' ? c.dataset.emp === '1' : c.dataset.mod.includes(f)); c.classList.toggle('is-dim', !on); });
    sound.note(4, .05);
  });
  finder();
  lines();
}
/* buscador de sesión: puntúa cada sesión según las respuestas */
function finder() {
  const st = $('#fStage'); if (!st) return;
  const Q = [
    { q: '¿Qué quieres trabajar?', o: [['Mi vida en general: salud, dinero, relaciones', { 'Armonía con tu vida': 3 }], ['Mi relación con el dinero y la prosperidad', { 'Activación de Riqueza': 3 }], ['Mi historia familiar, mi origen', { 'Reparentación Origen': 3 }], ['Mis sueños, mi creatividad', { 'Laboratorio de sueños': 3, 'Sesión de Cumpleaños': 1 }], ['Mi energía, sentirme más liviano', { 'Desintoxicación Áurica': 3, 'Activación de ADN': 2 }], ['Mi propósito y mis códigos personales', { 'Numerología': 3, 'Activación de ADN': 1 }], ['Un equipo, una empresa o una familia', { 'Sincronización Cuántica': 4 }]] },
    { q: '¿Para quién es?', o: [['Para mí', {}], ['Para regalarla a alguien', { 'Sesión de Cumpleaños': 2, 'Armonía con tu vida': 1 }], ['Para mi empresa o equipo', { 'Sincronización Cuántica': 3 }], ['Para mi mascota', { 'Activación de ADN': 4 }]] },
    { q: '¿Cómo prefieres vivirla?', o: [['Online, desde donde esté', { mod: 'Online' }], ['Presencial, en Bogotá', { mod: 'Presencial' }], ['Me da igual', { mod: null }]] }
  ];
  const steps = $$('#fSteps li'); let k = 0, picks = [];
  const go = dir => {
    steps.forEach((li, i) => { li.classList.toggle('is-on', i === k); li.classList.toggle('is-done', i < k); });
    let html;
    if (k < Q.length) {
      html = `<span class="mono finder__n">Pregunta ${k + 1} de ${Q.length}</span><h3 class="finder__q">${Q[k].q}</h3><div class="finder__opts">${Q[k].o.map((o, i) => `<button data-i="${i}"><kbd>${'ABCDEFG'[i]}</kbd><span>${o[0]}</span><i>→</i></button>`).join('')}</div>${k ? '<button class="finder__back" data-back>← Anterior</button>' : ''}`;
    } else {
      const score = {}; let mod = null;
      picks.forEach((pi, qi) => { const w = Q[qi].o[pi][1]; Object.entries(w).forEach(([n, v]) => { if (n === 'mod') mod = v; else score[n] = (score[n] || 0) + v; }); });
      const rank = SESIONES.map(x => ({ x, sc: (score[x.n] || 0) + (mod && x.mod.some(m => m.includes(mod)) ? 1.5 : mod ? -2 : 0) })).sort((a, b) => b.sc - a.sc);
      const best = rank[0].x, alt = rank[1].x, how = mod && best.mod.some(m => m.includes(mod)) ? mod.toLowerCase() : best.mod[0].toLowerCase();
      const msg = `Hola, quiero agendar la sesión ${best.n} (${how}). Llegué por el buscador de la página.`;
      html = `<span class="mono finder__n">Tu sesión sugerida</span>
        <div class="finder__res" style="--c:${best.c}"><h3>${best.n}</h3><p>${best.d}</p><span class="mono">${best.f} · ${best.mod.join(' · ')}${best.dur ? ' · ' + best.dur : ''}</span></div>
        <div class="hero__ctas"><a class="btn btn--solid" href="https://api.whatsapp.com/send?phone=573213042822&text=${encodeURIComponent(msg)}" target="_blank" rel="noopener"><span class="btn-inner">Agendar por WhatsApp <span class="arr">↗</span></span></a><button class="btn btn--ghost" data-restart><span class="btn-inner">Volver a empezar</span></button></div>
        <p class="finder__alt">También podría servirte: <a class="link-line" href="#sesiones-lista">${alt.n}</a></p>`;
      sound.chord(5);
    }
    st.innerHTML = html;
    if (!REDUCED) gsap.from(st.children, { y: 24 * dir, opacity: 0, stagger: .05, duration: .6, ease: 'expo.out' });
  };
  st.addEventListener('click', e => {
    const o = e.target.closest('[data-i]'); if (o) { picks[k] = +o.dataset.i; k++; sound.note(3 + k, .05); return go(1); }
    if (e.target.closest('[data-back]')) { k--; picks.length = k; return go(-1); }
    if (e.target.closest('[data-restart]')) { k = 0; picks = []; return go(-1); }
  });
  addEventListener('keydown', e => { if (k >= Q.length || !st.getBoundingClientRect().top || st.getBoundingClientRect().bottom < 0 || st.getBoundingClientRect().top > innerHeight) return; const i = 'abcdefg'.indexOf(e.key.toLowerCase()); if (i >= 0 && i < Q[k].o.length && !/input|textarea/i.test(document.activeElement.tagName)) { picks[k] = i; k++; go(1); } });
  go(1);
}
function lines() {
  const el = $('#lines'); if (!el) return;
  el.innerHTML = LINEAS.map((l, i) => `<a class="line spot" style="--c:${SPECTRUM[[0, 5, 4, 3][i]]}" href="https://api.whatsapp.com/send?phone=${l.wa}" target="_blank" rel="noopener"><span class="mono">${l.n}</span><b>${l.tel}</b><em>Escribir por WhatsApp ↗</em></a>`).join('');
}

/* ==========================================================================
   XIMENA
   ========================================================================== */
function ximena() {
  fog($('#xFog'));
  if (!REDUCED) {
    gsap.from('.xhero__name span', { yPercent: 110, stagger: .08, duration: 1.4, ease: 'expo.out', delay: .2 });
    gsap.from('.xhero__cut', { yPercent: 6, opacity: 0, filter: 'blur(16px)', duration: 1.8, ease: 'power3.out', delay: .3 });
    gsap.to('.xhero__name', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '#xhero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.xhero__media', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '#xhero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  // línea de vida: en escritorio se recorre de lado con el scroll; en móvil, se desliza con el dedo
  const track = $('#lifeTrack'), cards = $$('.lcard', track), n = cards.length;
  const setN = p => { const i = Math.min(n - 1, Math.round(p * (n - 1))); $('#lifeN').textContent = `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`; cards.forEach((c, k) => c.classList.toggle('is-on', k === i)); $('#lifeBar').style.transform = `scaleX(${p})`; };
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.life', pin: '.life__pin', start: 'top top', end: () => '+=' + (dist() + innerHeight * .4), scrub: .6, invalidateOnRefresh: true, onUpdate: s => setN(s.progress) } });
  });
  mm.add('(max-width: 900px)', () => { const f = () => setN(track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth)); track.addEventListener('scroll', f, { passive: true }); f(); return () => track.removeEventListener('scroll', f); });
  setN(0);
  // la frase se ilumina palabra por palabra mientras se lee
  if (!REDUCED) ScrollTrigger.create({ trigger: '.xquote', start: 'top 75%', end: 'bottom 45%', scrub: true, onUpdate: s => { const ws = $$('.xquote__t .w'); ws.forEach((w, i) => w.classList.toggle('is-lit', i / ws.length < s.progress * 1.1)); } });
  $('#pressWall').innerHTML = CONFIG.prensa.map(n => `<span class="spot"><img src="media/prensa-${n}.png" alt="${n.replace(/-/g, ' ')}" loading="lazy"></span>`).join('');
  tilt('.xrole', 6);
}

/* ==========================================================================
   EQUIPO + DIRECTORIO DE MAESTROS
   ========================================================================== */
function equipo() {
  $('#teamTag').textContent = `${MAESTROS.length} maestros · ${new Set(MAESTROS.map(m => m.pais)).size} países`;
  const ini = n => n.replace(/^(Dra\.|A\.)\s*/, '').split(/\s+/).filter(w => /^[A-ZÁÉÍÓÚÑ]/.test(w)).slice(0, 2).map(w => w[0]).join('');
  $('#teamGrid').innerHTML = EQUIPO.map((m, i) => `
    <article class="tm spot" style="--c:${SPECTRUM[i % 8]};--c2:${SPECTRUM[(i + 3) % 8]}"><span class="tm__av" aria-hidden="true">${ini(m.n)}</span><h3>${m.n}</h3><span class="mono">${m.r}</span><p>${m.d}</p></article>`).join('');
  tilt('.tm', 7);

  // globo con los países del directorio
  const wrap = $('#globe'), cv = $('#globeCanvas');
  const labels = PAISES.map(p => { const d = document.createElement('div'); d.className = 'globe__label' + (p.hub ? ' is-hub' : ''); d.innerHTML = `<i></i>${p.n}`; wrap.appendChild(d); return d; });
  let globe = null;
  const io = new IntersectionObserver(async es => {
    if (!es.some(e => e.isIntersecting) || globe) return; io.disconnect();
    try {
      const { Globe } = await import('./globe.js');
      globe = new Globe(cv, PAISES, SPECTRUM); $('#globeFallback').remove(); cv.classList.add('on');
      new IntersectionObserver(es2 => es2.forEach(e => globe.visible = e.isIntersecting)).observe(wrap);
      loops.push(dt => { if (!globe.visible) return; globe.render(dt); globe.project((i, x, y, front) => { labels[i].style.transform = `translate3d(${x}px,${y}px,0)`; labels[i].classList.toggle('is-on', front); }); });
    } catch (e) { console.warn('[IRB] globo sin WebGL', e); }
  }, { rootMargin: '60% 0px' });
  io.observe(wrap);

  // directorio
  const D = { q: '', c: 'all', p: 'all' }, CC = { AD: '#3D8BFF', SC: '#A35BD9', E: '#8BD336' };
  const paises = [...new Set(MAESTROS.map(m => m.pais))].map(p => [p, MAESTROS.filter(m => m.pais === p).length]).sort((a, b) => b[1] - a[1]);
  $('#countries').innerHTML = `<button class="is-on" data-p="all">Todos <sup>${MAESTROS.length}</sup></button>` + paises.map(([p, n]) => `<button data-p="${p}">${p} <sup>${n}</sup></button>`).join('');
  const list = $('#dirList');
  const render = () => {
    const words = norm(D.q).split(/\s+/).filter(Boolean);
    const L = MAESTROS.filter(m => (D.c === 'all' || m.certs.includes(D.c)) && (D.p === 'all' || m.pais === D.p) && words.every(w => norm(`${m.n} ${m.ciudad} ${m.pais}`).includes(w)));
    list.innerHTML = L.length ? L.map(m => `<div class="mrow"><b>${m.n}</b><span class="mrow__c">${['AD', 'SC', 'E'].filter(c => m.certs.includes(c)).map(c => `<i style="--c:${CC[c]}">${c}</i>`).join('')}</span><span class="mrow__l">${m.ciudad}</span><span class="mrow__p mono">${m.pais}</span></div>`).join('')
      : '<p class="dir__empty">Ningún maestro coincide con esa búsqueda.</p>';
    if (!REDUCED) gsap.from($$('.mrow', list).slice(0, 18), { y: 16, opacity: 0, stagger: .02, duration: .5, ease: 'power3.out' });
    ScrollTrigger.refresh();
  };
  let t; $('#dq').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { D.q = e.target.value; render(); }, 120); });
  $('#certF').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; D.c = b.dataset.c; $$('#certF button').forEach(x => x.classList.toggle('is-on', x === b)); render(); });
  $('#countries').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; D.p = b.dataset.p; $$('#countries button').forEach(x => x.classList.toggle('is-on', x === b)); render(); sound.note(5, .04); });
  render();
  arriveAtHash();
}

/* ==========================================================================
   RECURSOS
   ========================================================================== */
function recursos() {
  PRODUCTOS.filter(p => p.cat === 'gratis').forEach(p => $('#freeGrid').appendChild(card(p)));
  $$('#freeGrid [data-add]').forEach(b => b.remove()); // los gratis se reciben directo
  $$('#freeGrid .pcard__acts').forEach(a => { const id = a.closest('.pcard').dataset.id; a.innerHTML = `<a class="btn btn--solid" href="${productUrl(byId(id))}" target="_blank" rel="noopener"><span class="btn-inner">Recibir gratis ↗</span></a>`; });
  $$('#freeGrid .pcard__view').forEach(b => b.remove());
  tilt('#freeGrid .pcard', 6);
  // ecualizador del podcast
  const eq = $('#podEq'); eq.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="--c:${SPECTRUM[i % 8]}"></i>`).join('');
  const bars = $$('i', eq); let on = false; new IntersectionObserver(es => es.forEach(e => on = e.isIntersecting)).observe(eq);
  if (!REDUCED) { let t = 0; loops.push(dt => { if (!on) return; t += dt; bars.forEach((b, i) => { const v = .15 + .85 * Math.abs(Math.sin(t * (1.3 + (i % 5) * .3) + i * .7) * Math.sin(t * .7 + i * .21)); b.style.transform = `scaleY(${v.toFixed(3)})`; }); }); }
  // blog: lista editorial; en escritorio, una luz con la fecha sigue al cursor
  const list = $('#blogList'), peek = $('#blogPeek');
  list.innerHTML = BLOG.map((b, i) => `<li style="--c:${SPECTRUM[i % 8]}"><a href="${b.url}" target="_blank" rel="noopener" data-f="${b.f}"><span class="mono">${String(i + 1).padStart(2, '0')}</span><b>${b.t}</b><em class="mono">${b.f}</em><i>↗</i></a></li>`).join('');
  if (!TOUCH) {
    const xTo = gsap.quickTo(peek, 'x', { duration: .5, ease: 'power3.out' }), yTo = gsap.quickTo(peek, 'y', { duration: .5, ease: 'power3.out' });
    list.addEventListener('pointermove', e => { const r = list.getBoundingClientRect(); xTo(e.clientX - r.left); yTo(e.clientY - r.top); });
    $$('a', list).forEach(a => a.addEventListener('mouseenter', () => { peek.textContent = a.dataset.f; peek.style.setProperty('--c', getComputedStyle(a.parentElement).getPropertyValue('--c')); peek.classList.add('is-on'); }));
    list.addEventListener('mouseleave', () => peek.classList.remove('is-on'));
  }
  arriveAtHash();
}

/* historias reales (videos de testimonio) en cualquier página que las tenga */
(() => {
  const reels = $$('.reel'); if (!reels.length) return;
  reels.forEach(r => {
    const v = $('video', r), bar = $('.reel__prog i', r);
    cursorOn(r, 'Escuchar');
    v.addEventListener('timeupdate', () => bar.style.transform = `scaleX(${v.currentTime / (v.duration || 1)})`);
    v.addEventListener('ended', () => { r.classList.remove('is-playing'); sound.duck(false); });
    r.addEventListener('click', () => {
      const playing = !v.paused;
      reels.forEach(o => { $('video', o).pause(); o.classList.remove('is-playing'); });
      if (!playing) { v.muted = false; v.play().catch(() => { v.muted = true; v.play(); }); r.classList.add('is-playing'); sound.duck(true); } else sound.duck(false);
    });
  });
  new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) reels.forEach(r => { const v = $('video', r); if (!v.paused) { v.pause(); r.classList.remove('is-playing'); sound.duck(false); } }); }), { threshold: 0 }).observe($('#reels'));
})();

({ 'que-es': queEs, escuela, tienda, sesiones, ximena, equipo, recursos }[PAGE] || (() => {}))();
if (PAGE !== 'tienda' && PAGE !== 'sesiones') lines();
finish();
