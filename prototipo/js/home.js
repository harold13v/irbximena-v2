/* ==========================================================================
   IRB® v5 · Home — secciones propias de la página de inicio (el núcleo vive en core.js)
   Un solo loop (gsap.ticker) mueve: rayo de fondo, hero, hélice ADN, arte de
   pilares, cinta de prensa, marquee y cierre. Todo lo que no está en
   pantalla se pausa.
   ========================================================================== */
import { S, REDUCED, TOUCH, isMobile, $, $$, store, haptic, clamp, smooth } from './state.js';
import { CONFIG, SPECTRUM } from './config.js';
import { VideoType } from './videotype.js';
import { initStrike } from './strike.js';
import { sound } from './audio.js';

import { PAISES, PRODUCTOS } from './data.js';
import { shelf } from './shop.js';
import { gsap, ScrollTrigger, lenis, scrollTo, loops, cursorOn, hideToast, toast, splitWords, countUp, VTURB, mountVturb, dockAfter, finish, tilt, pageEnter } from './core.js';

/* ==========================================================================
   01 · HERO — "IRB" con Ximena dentro (escena 2.5D) y su luz alrededor
   ========================================================================== */
// Hero: por defecto el video ocupa toda la pantalla como <video> nativo (pedido de Lorena, dic 2026).
// Con CONFIG.heroLetters = true o ?letras=1 vuelve la versión anterior: video dentro de las letras IRB (canvas).
const heroLetters = CONFIG.heroLetters || new URLSearchParams(location.search).has('letras');
document.body.classList.toggle('hero-full', !heroLetters);
const heroVid = $('#heroVideo'), heroVeil = $('.hero__veil');
let heroVT;
if (heroLetters) {
  heroVid.remove();
  heroVT = new VideoType($('#heroCv'), {
    scenes: CONFIG.heroScenes, text: 'IRB', stack: true, zoom: true, zoomFrom: .03, zoomTo: .64, ambient: .62,
    font: px => `900 ${px}px Archivo`, stretch: 'extra-expanded', tracking: '-0.02em',
    wFrac: .84, hFrac: .5, cy: .4, stackH: .155, stackCy: .31
  });
  heroVT.init();
  loops.push(dt => heroVT.draw(dt, S.heroP));
} else {
  $('#heroCv').remove();
  // 1080p (reescalado y afinado desde el original de 720p) en escritorio; 720p en móvil o con red lenta.
  // El clip tiene el final fundido con el inicio: el loop no se nota.
  const cn = navigator.connection || {}, slow = cn.saveData || /(^|-)(2g|3g)$/.test(cn.effectiveType || '');
  heroVid.muted = true; heroVid.defaultMuted = true; heroVid.autoplay = true;
  heroVid.src = innerWidth >= 900 && !slow ? CONFIG.heroVideo.hd : CONFIG.heroVideo.sd;
  heroVid.addEventListener('playing', () => heroVid.classList.add('is-on'), { once: true });
  // siempre reproduciendo: solo se detiene si la persona pulsa "Detener video"
  heroVT = {
    paused: REDUCED,
    setActive() { if (!this.paused) heroVid.play().catch(() => {}); },
    setPaused(p) { this.paused = p; p ? heroVid.pause() : heroVid.play().catch(() => {}); }
  };
  const resume = () => { if (!heroVT.paused && heroVid.paused) heroVid.play().catch(() => {}); };
  heroVid.addEventListener('pause', () => setTimeout(resume, 120));
  heroVid.addEventListener('ended', () => { heroVid.currentTime = 0; resume(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) resume(); });
  addEventListener('pointerdown', resume, { once: true }); // iOS en ahorro de energía: arranca con el primer toque
  setInterval(resume, 2000);
  resume();
  S.rayOff = true;
}
const pauseBtn = $('#heroPause');
const syncBtn = () => {
  const p = heroVT.paused; pauseBtn.setAttribute('aria-pressed', p); pauseBtn.classList.toggle('is-paused', p);
  $('span', pauseBtn).textContent = p ? 'Reproducir video' : 'Detener video';
  pauseBtn.setAttribute('aria-label', p ? 'Reproducir el video de fondo' : 'Detener el video de fondo');
};
pauseBtn.addEventListener('click', () => { heroVT.setPaused(!heroVT.paused); syncBtn(); });
syncBtn();

/* ---------------------------------------------------------------------------
   Loader → entrada del hero (el texto es visible desde el primer segundo)
   --------------------------------------------------------------------------- */
const fan = $('.loader__fan');
SPECTRUM.forEach((c, i) => {
  const l = document.createElement('i'); l.style.background = `linear-gradient(90deg, ${c}, transparent)`; l.style.transform = `rotate(${52 + i * 10.5}deg)`; fan.appendChild(l);
});
function intro() {
  document.body.classList.remove('is-loading'); lenis && lenis.start();
  heroVT.setActive(true);
  if (!REDUCED) {
    gsap.timeline()
      .from(heroLetters ? '#heroCv' : '.hero__veil', heroLetters ? { opacity: 0, scale: 1.08, duration: 1.8, ease: 'expo.out' } : { opacity: 0, duration: 1.4, ease: 'expo.out' }, 0)
      .from('.hero__h1, .hero__sub, .hero__ctas, .hero__proof, .hero__top', { y: 30, opacity: 0, duration: 1.1, stagger: .07, ease: 'expo.out' }, .15);
    // la barra superior entra solo con opacidad (nunca con transform: así no puede quedar fuera de pantalla)
    document.body.classList.add('nav-in');
  }
  if (store.get('irb-sonido') === null) setTimeout(() => { toast.classList.add('is-on'); setTimeout(hideToast, 12000); }, 2600);
  else if (store.get('irb-sonido') === '1') {
    // el navegador exige un gesto: se activa en la primera interacción
    const once = () => { sound.set(true); removeEventListener('pointerdown', once); removeEventListener('keydown', once); };
    addEventListener('pointerdown', once); addEventListener('keydown', once);
  }
}
lenis && lenis.stop();
const fromNav = pageEnter();
let seen = false; try { seen = sessionStorage.getItem('irb-loader') === '1'; sessionStorage.setItem('irb-loader', '1'); } catch { /* */ }
if (!REDUCED && !fromNav && !seen) {
  const cnt = { v: 0 }, cEl = $('.loader__count');
  gsap.timeline({ onComplete: () => $('.loader').remove() })
    .to('.loader__beam', { scaleY: 1, duration: .9, ease: 'expo.inOut' }, 0)
    .to(cnt, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => cEl.textContent = String(Math.round(cnt.v)).padStart(3, '0') }, 0)
    .to('.loader__fan i', { opacity: .9, duration: .4, stagger: .04, ease: 'power2.out' }, .75)
    .to('.loader__fan i', { width: '140vmax', duration: .8, ease: 'expo.in' }, 1.05)
    .to(S, { flash: .5, duration: .3, ease: 'power2.in' }, 1.4)
    .to('.loader', { opacity: 0, duration: .5, ease: 'power2.out' }, 1.6)
    .add(intro, 1.55)
    .to(S, { flash: 0, duration: 1.6, ease: 'expo.out' }, 1.7);
} else { $('.loader').remove(); intro(); }
if (REDUCED) document.body.classList.add('nav-in');

/* hero: scroll → atravesar la "I" → llegar al video de Ximena (transición corta) */
const heroUi = $('#heroUi'), heroWatch = $('#heroWatch');
ScrollTrigger.create({
  trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: true,
  onUpdate: s => {
    const p = S.heroP = s.progress;
    const uiOut = smooth(.01, .16, p);
    heroUi.style.opacity = 1 - uiOut; heroUi.style.transform = `translate3d(0,${-uiOut * 60}px,0)`;
    heroUi.style.visibility = uiOut > .99 ? 'hidden' : 'visible';
    if (heroLetters) $('#heroCv').style.opacity = 1 - smooth(.9, 1, p);
    else {
      // el video se acerca un poco y se funde a negro índigo antes de que llegue el rayo
      // el video se disuelve en la luz de fondo (sin bordes): se acerca, se desenfoca un poco y se funde
      const f = smooth(.42, .92, p);
      heroVid.style.transform = `scale(${1 + p * .08})`;
      heroVid.style.opacity = heroVeil.style.opacity = 1 - f;
      pauseBtn.style.opacity = 1 - smooth(.2, .4, p); pauseBtn.style.visibility = p > .4 ? 'hidden' : 'visible';
      // mientras el video tapa toda la pantalla, el rayo WebGL de fondo no se dibuja (ahorra GPU)
      S.rayOff = p < .3;
    }
    // con el video ya a pantalla completa: invitación a verlo entero, con sonido
    const w = heroLetters ? smooth(.6, .68, p) * (1 - smooth(.88, .95, p)) : smooth(.22, .32, p) * (1 - smooth(.6, .7, p));
    heroWatch.style.opacity = w; heroWatch.style.transform = `translate3d(-50%,${(1 - w) * 30}px,0)`; heroWatch.style.visibility = w > .01 ? 'visible' : 'hidden';
    S.beam = 1 - smooth(.04, .4, p) * .84;
  },
  onToggle: s => { heroVT.setActive(s.isActive); if (!s.isActive) S.rayOff = false; if (s.isActive && !heroLetters) heroVid.play().catch(() => {}); }
});

/* ==========================================================================
   01b · EL RAYO — transición hero → "Qué es"
   ========================================================================== */
initStrike();

/* ascenso: sección activa (indicador lateral + color de acento) */
const ascLinks = $$('.ascenso a');
$$('[data-sec]').forEach(sec => {
  if (sec.tagName === 'A') return;
  const id = sec.dataset.sec;
  ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 45%', onToggle: s => {
    if (!s.isActive) return;
    ascLinks.forEach(a => a.classList.toggle('is-on', a.dataset.sec === id));
  } });
});

/* ==========================================================================
   02 · QUÉ ES — tarjetas de alto contraste + cifras-puerta interactivas
   ========================================================================== */
tilt('.bcard');
if (!REDUCED) gsap.from('.bcard, .tile', { y: 60, opacity: 0, duration: 1.1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '#bento', start: 'top 85%' } });
// prisma: un rayo entra y sale en los 8 colores del logo
(() => {
  const g = $('.prism__out'), NS = 'http://www.w3.org/2000/svg';
  SPECTRUM.forEach((c, i) => {
    const l = document.createElementNS(NS, 'line'), ang = (-16 + i * 5) * Math.PI / 180;
    l.setAttribute('x1', 150); l.setAttribute('y1', 74); l.setAttribute('x2', 150 + Math.cos(ang) * 168); l.setAttribute('y2', 74 + Math.sin(ang) * 168 + i * 3);
    l.setAttribute('stroke', c); l.setAttribute('pathLength', 1); l.setAttribute('stroke-dasharray', 1); l.setAttribute('stroke-dashoffset', 1); g.appendChild(l);
  });
  const run = () => gsap.timeline()
    .fromTo('.prism__in', { attr: { x2: 0 } }, { attr: { x2: 128 }, duration: .7, ease: 'power2.in' })
    .to('.prism__out line', { attr: { 'stroke-dashoffset': 0 }, duration: 1, stagger: .06, ease: 'expo.out' }, '-=.1');
  if (REDUCED) $$('.prism__out line').forEach(l => l.setAttribute('stroke-dashoffset', 0));
  else ScrollTrigger.create({ trigger: '.prism', start: 'top 85%', once: true, onEnter: run });
  $('.bcard--cream').addEventListener('mouseenter', () => { gsap.set('.prism__out line', { attr: { 'stroke-dashoffset': 1 } }); run(); sound.chord(3); });
})();
// ¿Te reconoces? — el mensaje responde a lo que marcas
(() => {
  const btns = $$('#ident button'), msg = $('#identMsg'), count = $('#idCount');
  const lines = ['IRB® es para quien siente que hay algo más y decide recordarlo.', 'Ese es un buen punto de partida. No estás solo: miles empezaron ahí.',
    'Lo que sientes tiene raíz, y se puede transformar.', 'Este camino es para ti. Empieza por la meditación gratuita ↘'];
  btns.forEach((b, i) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
    const n = btns.filter(x => x.getAttribute('aria-pressed') === 'true').length;
    count.textContent = n ? `${n} de ${btns.length}` : 'Marca lo que sientes';
    const t = lines[Math.min(3, n)]; if (msg.textContent !== t) gsap.fromTo(msg, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .5, onStart: () => msg.textContent = t });
    sound.note(2 + i, .07); haptic(6);
  }));
})();
// cifras-puerta: cada una con su propia visualización viva
(() => {
  $$('.tile__viz').forEach(cv => {
    const ctx = cv.getContext('2d'), kind = cv.dataset.viz, tile = cv.parentElement;
    const css = getComputedStyle(tile), c1 = css.getPropertyValue('--c').trim(), c2 = css.getPropertyValue('--c2').trim();
    let on = false, hover = 0, t = Math.random() * 10, W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
    const fit = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }; fit(); addEventListener('resize', fit);
    new IntersectionObserver(es => es.forEach(e => on = e.isIntersecting)).observe(cv);
    tile.addEventListener('mouseenter', () => { hover = 1; sound.note(5, .05); }); tile.addEventListener('mouseleave', () => hover = 0);
    let hv = 0;
    loops.push(dt => {
      if (!on) return; hv += (hover - hv) * .08; t += (REDUCED ? 0 : dt) * (1 + hv * 1.8);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const cx = W * .68, cy = H * .3;
      if (kind === 'capas') { // 13 capas que respiran y se iluminan en ola
        for (let i = 0; i < 13; i++) {
          const y = H * .1 + i * (H * .42 / 12), w = W * (.34 + .16 * Math.sin(t * .9 + i * .45)), a = .25 + .65 * Math.pow(.5 + .5 * Math.sin(t * 1.6 - i * .5), 3);
          ctx.fillStyle = i % 2 ? c1 : c2; ctx.globalAlpha = a; ctx.fillRect(cx - w / 2, y, w, 3);
        }
      } else if (kind === 'puertas') { // 8 arcos en los colores del logo
        for (let i = 0; i < 8; i++) {
          const x = W * .38 + i * W * .072, h = H * (.16 + .1 * Math.sin(t * 1.1 + i * .7)), y = H * .42;
          ctx.strokeStyle = SPECTRUM[i]; ctx.globalAlpha = .45 + .45 * Math.pow(.5 + .5 * Math.sin(t * 1.4 - i * .6), 2); ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x - 9, y - h); ctx.arc(x, y - h, 9, Math.PI, 0); ctx.lineTo(x + 9, y); ctx.stroke();
        }
      } else if (kind === 'dimensiones') { // tres círculos que se entrelazan
        for (let i = 0; i < 3; i++) {
          const a = t * .5 + i * 2.094, r = H * .13;
          ctx.strokeStyle = [c1, c2, '#b9b1ff'][i]; ctx.globalAlpha = .85; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, r, 0, Math.PI * 2); ctx.stroke();
        }
      } else { // mini globo de puntos con Bogotá latiendo
        const R = H * .2;
        for (let la = -80; la <= 80; la += 12) for (let lo = 0; lo < 360; lo += 12) {
          const phi = la * Math.PI / 180, th = lo * Math.PI / 180 + t * .35, z = Math.cos(phi) * Math.cos(th); if (z < 0) continue;
          ctx.globalAlpha = .2 + .6 * z; ctx.fillStyle = c1; ctx.fillRect(cx + Math.cos(phi) * Math.sin(th) * R, cy - Math.sin(phi) * R, 1.8, 1.8);
        }
        const pr = (t * .6) % 1; ctx.globalAlpha = 1 - pr; ctx.strokeStyle = '#FFD141'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx - R * .25, cy - R * .05, 4 + pr * 26, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  });
})();

/* ==========================================================================
   03 · MANIFIESTO — corto (3–4 líneas); las cifras se subrayan con el espectro
   ========================================================================== */
(() => {
  const mt = $('#manifestoText'), raw = mt.textContent; mt.textContent = '';
  raw.split(/(\[[^\]]+\]|\s+)/).filter(Boolean).forEach(tok => {
    if (/^\s+$/.test(tok)) { mt.append(' '); return; }
    const s = document.createElement('span'); s.className = 'mw';
    if (tok.startsWith('[')) { s.classList.add('num'); s.textContent = tok.slice(1, -1); } else s.textContent = tok;
    mt.append(s);
  });
  const ws = $$('.mw', mt); let ni = 0;
  ws.forEach(w => { if (w.classList.contains('num')) w.dataset.c = '#ffffff'; });
  let lit = 0;
  ScrollTrigger.create({ trigger: '.manifesto', start: 'top 60%', end: 'bottom bottom', onUpdate: s => {
    const k = Math.min(ws.length, Math.ceil(s.progress * 1.2 * ws.length));
    if (k === lit) return;
    const a = Math.min(k, lit), b = Math.max(k, lit);
    for (let i = a; i < b; i++) { ws[i].style.color = i < k ? (ws[i].dataset.c || 'var(--cream)') : ''; ws[i].classList.toggle('is-lit', i < k); }
    if (k > lit && ws[k - 1].dataset.c) sound.note(5 + (ni++ % 4), .05);
    lit = k;
  } });
})();

/* ==========================================================================
   04 · MIEDO → AMOR — automático: el scroll transforma palabra a palabra y
   lleva todo el sitio de lo frío a lo cálido (shader, colores y sonido)
   ========================================================================== */
(() => {
  const sec = $('#transforma'), rows = $$('.shift__row', sec), fill = $('#meterFill'), dotEl = $('#meterDot');
  let lastStep = -1;
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom',
    onUpdate: s => {
      const p = smooth(.05, .82, s.progress);
      rows.forEach((r, i) => r.style.setProperty('--rp', clamp((p - i * .14) / .58).toFixed(3)));
      S.slider = p; sound.love(p);
      fill.style.transform = `scaleX(${p})`; dotEl.style.left = (p * 100) + '%';
      const step = Math.round(p * 8); if (step !== lastStep) { if (step > lastStep && step > 0) sound.note(step + 1, .05, 1.2); lastStep = step; }
    },
    onLeave: () => gsap.to(S, { slider: .5, duration: 1.5 }), onEnterBack: () => {}
  });
})();

/* ==========================================================================
   05 · ADN — capa por capa (13 estados). Three.js se carga al acercarse.
   ========================================================================== */
const LAYER_COLORS = (() => { // 13 colores interpolados a lo largo de los 8 del logo
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), out = [];
  for (let i = 0; i < 13; i++) {
    const f = i / 12 * 7, a = Math.floor(f), b = Math.min(7, a + 1), k = f - a, A = hex(SPECTRUM[a]), B = hex(SPECTRUM[b]);
    out.push('#' + A.map((v, j) => Math.round(v + (B[j] - v) * k).toString(16).padStart(2, '0')).join(''));
  }
  return out;
})();
(() => {
  const sec = $('#adn'), card = $('#layerCard'), num = $('#layerNum'), grp = $('#layerGroup'), ttl = $('#layerTitle'), dsc = $('#layerDesc'), rail = $('#rail13');
  const ranges = ['Capas 1–3', 'Capas 4–6', 'Capas 7–9', 'Capas 10–12', 'Capa única'];
  CONFIG.capas.forEach((c, i) => rail.insertAdjacentHTML('beforeend', `<button role="tab" style="--c:${LAYER_COLORS[i]}" aria-label="Capa ${i + 1}">${String(i + 1).padStart(2, '0')}</button>`));
  const railBtns = $$('button', rail);
  let helix = null, idx = -1, prog = 0, inner = null;
  const setLayer = i => {
    if (i === idx) return; const dir = i > idx ? 1 : -1; idx = i;
    const c = CONFIG.capas[i], G = CONFIG.grupos[c.g], col = LAYER_COLORS[i];
    card.style.setProperty('--lc', col);
    railBtns.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.classList.toggle('is-done', k < i); b.setAttribute('aria-selected', k === i); });
    const apply = () => {
      num.textContent = String(i + 1).padStart(2, '0');
      grp.textContent = c.g === 4 ? 'Capa 13 · La que lo une todo' : `${G.n} · ${ranges[c.g]}`;
      ttl.textContent = c.t || `Capa ${i + 1}`; ttl.classList.toggle('is-pending', !c.t);
      dsc.textContent = c.d || G.d;
    };
    if (REDUCED) apply();
    else gsap.timeline().to([num, '.layer__body'], { y: -14 * dir, opacity: 0, duration: .18, ease: 'power2.in' })
      .add(apply).fromTo([num, '.layer__body'], { y: 18 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .05, ease: 'expo.out' });
    helix && helix.setLayer(i, col);
    sound.note(Math.min(10, 1 + i % 10), .08, 2.2);
  };
  setLayer(0);
  const io = new IntersectionObserver(async es => {
    if (!es.some(e => e.isIntersecting) || helix) return; io.disconnect();
    try {
      const { Helix } = await import('./adn.js');
      helix = new Helix($('#adnCv')); helix.setLayer(idx, LAYER_COLORS[idx]); helix.visible = true;
      loops.push(dt => {
        if (!helix.visible) return;
        helix.u.uAssemble.value += (smooth(0, .07, prog) - helix.u.uAssemble.value) * .08;
        helix.u.uField.value += ((idx === 12 ? 1 : 0) - helix.u.uField.value) * .05;
        helix.render(dt);
      });
    } catch (e) { console.warn('[IRB] ADN sin WebGL', e); }
  }, { rootMargin: '100% 0px' });
  io.observe(sec);
  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: s => { if (helix) helix.visible = s.isActive; } });
  inner = ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom',
    onUpdate: s => { prog = s.progress; setLayer(Math.min(12, Math.floor(clamp((s.progress - .06) / .9) * 12.999))); }
  });
  railBtns.forEach((b, i) => b.addEventListener('click', () => scrollTo(inner.start + (inner.end - inner.start) * (.06 + .9 * (i + .5) / 13))));
})();

/* ==========================================================================
   06 · PILARES — recorrido horizontal (escritorio) + arte generativo
   ========================================================================== */
if (!REDUCED) gsap.from('.pillar', { y: 80, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.pillars__grid', start: 'top 85%' } });
(() => {
  const palettes = { heart: ['#A35BD9', '#F196CE', '#E2574E'], spiral: ['#3D8BFF', '#7A6CF0', '#b9b1ff'], bloom: ['#FFD141', '#8BD336', '#FFB38A'] };
  $$('canvas[data-art]').forEach(cv => {
    const ctx = cv.getContext('2d'), kind = cv.dataset.art, pal = palettes[kind];
    const N = TOUCH ? 1100 : 2000, pts = [];
    for (let i = 0; i < N; i++) { const sz = .2 + Math.random() * .8, lv = sz < .47 ? 0 : sz < .73 ? 1 : 2; pts.push({ a: Math.random() * Math.PI * 2, r: Math.random(), s: sz, z: 1.6 * sz + .6, b: lv * 3 + (i % 3) }); }
    const paths = Array.from({ length: 9 }, () => []), ALPHA = [.52, .66, .8];
    let on = false, t = Math.random() * 10, hover = 0, hx = .5, hy = .5;
    new IntersectionObserver(es => es.forEach(e => on = e.isIntersecting), { rootMargin: '0px 60px' }).observe(cv);
    cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); hx = (e.clientX - r.left) / r.width; hy = (e.clientY - r.top) / r.height; hover = 1; });
    cv.parentElement.addEventListener('pointerleave', () => hover = 0);
    const fit = () => { const d = Math.min(devicePixelRatio, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; };
    fit(); addEventListener('resize', fit);
    const shape = (p, t) => {
      const a = p.a, r = p.r;
      if (kind === 'heart') { // corazón que late: lo personal
        const x = 16 * Math.pow(Math.sin(a), 3), y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        const k = (.35 + .65 * Math.sqrt(r)) * (1 + .06 * Math.pow(Math.sin(t * 2.2), 8)) / 34; return [x * k, -y * k];
      }
      if (kind === 'spiral') { // espiral áurea: lo espiritual
        const th = r * 14 + t * .25, rr = Math.exp(.17 * r * 14) / Math.exp(.17 * 14) * .46;
        return [Math.cos(th) * rr, Math.sin(th) * rr];
      }
      // flor de 8 pétalos (los 8 colores del logo): la prosperidad que florece
      const pet = Math.abs(Math.cos(4 * a + t * .2)), rr = (.1 + .36 * pet) * Math.sqrt(r) + .02 * Math.sin(t + r * 9);
      return [Math.cos(a) * rr, Math.sin(a) * rr];
    };
    loops.push(dt => {
      if (!on) return; t += REDUCED ? 0 : dt;
      const w = cv.width, h = cv.height, s = Math.min(w, h);
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.24)'; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const P of paths) P.length = 0;
      const hxw = hx * w, hyh = hy * h, rad = s * .25;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]; p.a += .0015 * p.s;
        const xy = shape(p, t); let x = w / 2 + xy[0] * s, y = h / 2 + xy[1] * s;
        if (hover) { const dx = x - hxw, dy = y - hyh, d = Math.sqrt(dx * dx + dy * dy) + 1; if (d < rad) { const f = (1 - d / rad) * 40 / d; x += dx * f; y += dy * f; } }
        paths[p.b].push(x, y, p.z);
      }
      for (let k = 0; k < 9; k++) {
        const P = paths[k]; if (!P.length) continue;
        ctx.beginPath(); for (let j = 0; j < P.length; j += 3) ctx.rect(P[j], P[j + 1], P[j + 2], P[j + 2]);
        ctx.fillStyle = pal[k % 3]; ctx.globalAlpha = ALPHA[(k / 3) | 0]; ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  });
})();

/* ==========================================================================
   07 · CAMINO — 8 puertas; un río de partículas sube y las enciende
   ========================================================================== */
(() => {
  const list = $('#pathList');
  const arch = (c, i) => `<svg viewBox="0 0 116 140" aria-hidden="true"><defs>
      <linearGradient id="dg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".25"/></linearGradient>
      <radialGradient id="dh${i}" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
      <ellipse class="glow" cx="58" cy="80" rx="62" ry="70" fill="url(#dh${i})"/>
      <path d="M18 136 V58 a40 40 0 0 1 80 0 V136 Z" fill="url(#dg${i})"/>
      <path d="M18 136 V58 a40 40 0 0 1 80 0 V136" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/></svg>`;
  CONFIG.puertas.forEach((p, i) => list.insertAdjacentHTML('beforeend', `
    <li class="door${p.badge === 'Gratis' ? ' door--free' : ''}" style="--c:${SPECTRUM[i]}">
      <div class="door__arch">${arch(SPECTRUM[i], i)}<b>0${i + 1}</b></div>
      <div><h3 class="door__t">${p.t}${p.badge ? `<span class="door__badge">${p.badge}</span>` : ''}</h3><span class="door__tag">${p.tag}</span><p class="door__d">${p.d}</p></div>
      <a class="door__cta magnetic" href="${p.href}">${p.cta} <span>↗</span></a>
    </li>`));
  const doors = $$('.door', list);
  doors.forEach((d, i) => ScrollTrigger.create({ trigger: d, start: 'top 72%', onEnter: () => { d.classList.add('lit'); sound.note(i + 2, .06); }, onLeaveBack: () => d.classList.remove('lit') }));
  // río de partículas: llena la línea con el scroll, flota y se dispersa
  const cv = $('#river'), ctx = cv.getContext('2d'); const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, on = false, fillP = 0, t = 0;
  let nodes = [];
  const fit = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; const top = cv.getBoundingClientRect().top; nodes = doors.map(d => { const r = d.getBoundingClientRect(); return (r.top + r.height / 2 - top) / Math.max(1, H); }); }; fit(); addEventListener('resize', () => { fit(); });
  ScrollTrigger.create({ trigger: list, start: 'top 70%', end: 'bottom 70%', onUpdate: s => fillP = s.progress, onRefresh: fit });
  new IntersectionObserver(es => es.forEach(e => on = e.isIntersecting)).observe(cv);
  const N = TOUCH ? 160 : 320, P = Array.from({ length: N }, () => ({ y: Math.random(), s: .2 + Math.random(), o: Math.random() * 6.28, dx: (Math.random() - .5), sp: .02 + Math.random() * .05 }));
  const colAt = y => { const f = clamp(y) * 7, a = Math.floor(f), b = Math.min(7, a + 1); return [SPECTRUM[a], SPECTRUM[b], f - a]; };
  loops.push(dt => {
    if (!on) return; t += REDUCED ? 0 : dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const x0 = W * .5, fillH = H * fillP;
    // línea base y línea llena con degradado del logo
    ctx.fillStyle = 'rgba(243,239,230,.1)'; ctx.fillRect(x0 - 1, 0, 2, H);
    const g = ctx.createLinearGradient(0, 0, 0, H); SPECTRUM.forEach((c, i) => g.addColorStop(i / 7, c));
    ctx.fillStyle = g; ctx.shadowColor = '#b9b1ff'; ctx.shadowBlur = 18; ctx.fillRect(x0 - 1.5, 0, 3, fillH); ctx.shadowBlur = 0;
    // partículas que suben por el tramo encendido y flotan alrededor
    ctx.globalCompositeOperation = 'lighter';
    for (const p of P) {
      p.y -= p.sp * dt * (REDUCED ? 0 : 1); if (p.y < 0) p.y += 1;
      const y = p.y * fillH; if (y < 2) continue;
      const spread = (W * .38) * (.25 + .75 * Math.abs(Math.sin(t * .6 + p.o))) * p.dx;
      const x = x0 + spread + Math.sin(t * 1.4 + p.o) * 4;
      const [a, b] = colAt(y / H); ctx.fillStyle = a; ctx.globalAlpha = .35 + .5 * (1 - Math.abs(p.dx));
      const r = .8 + p.s * 1.6; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    }
    // un nodo por puerta: se enciende cuando la luz lo alcanza
    nodes.forEach((ny, i) => {
      const y = ny * H, lit = fillH >= y - 2, col = SPECTRUM[i];
      ctx.globalAlpha = 1; ctx.strokeStyle = lit ? col : 'rgba(243,239,230,.25)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x0, y, lit ? 9 + Math.sin(t * 2 + i) * 1.5 : 6, 0, 6.283); ctx.stroke();
      if (lit) { const ng = ctx.createRadialGradient(x0, y, 0, x0, y, 30); ng.addColorStop(0, col); ng.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = .55; ctx.fillStyle = ng; ctx.fillRect(x0 - 30, y - 30, 60, 60); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x0, y, 3, 0, 6.283); ctx.fill(); }
      // rama de luz hacia su puerta
      if (lit) { const bg2 = ctx.createLinearGradient(x0, 0, W, 0); bg2.addColorStop(0, col); bg2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = bg2; ctx.globalAlpha = .7; ctx.fillRect(x0 + 9, y - .75, W - x0 - 9, 1.5); ctx.globalAlpha = 1; }
    });
    // chispa en la punta del llenado
    const hg = ctx.createRadialGradient(x0, fillH, 0, x0, fillH, 26); hg.addColorStop(0, 'rgba(255,255,255,.95)'); hg.addColorStop(1, 'rgba(185,177,255,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = hg; ctx.fillRect(x0 - 26, fillH - 26, 52, 52);
    ctx.globalCompositeOperation = 'source-over';
  });
})();

/* marquee guiado por la velocidad del scroll */
(() => {
  const mq = $('#marquee'); let x = 0, vel = 0, on = false;
  ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onToggle: s => on = s.isActive, onUpdate: s => vel = s.getVelocity() / 600 });
  loops.push(() => { if (!on || REDUCED) return; x -= 1 + Math.abs(vel); vel *= .9; const w = mq.scrollWidth / 2; if (-x > w) x += w; mq.style.transform = `translate3d(${x}px,0,0) skewX(${clamp(-vel * 2, -12, 12)}deg)`; });
})();

/* ==========================================================================
   08 · VOCES — un video a la vez, con sonido; el ambiente baja
   ========================================================================== */
const reels = $$('.reel');
reels.forEach((r, i) => r.insertAdjacentHTML('beforeend', `<span class="reel__label">Historia 0${i + 1}</span><i class="reel__corner tr"></i><i class="reel__corner bl"></i><span class="reel__sweep"></span>`));
reels.forEach(r => {
  const v = $('video', r), bar = $('.reel__prog i', r);
  cursorOn(r, 'Escuchar');
  v.addEventListener('timeupdate', () => bar.style.transform = `scaleX(${v.currentTime / (v.duration || 1)})`);
  v.addEventListener('ended', () => { r.classList.remove('is-playing'); sound.duck(false); });
  r.addEventListener('click', () => {
    const playing = !v.paused;
    reels.forEach(o => { $('video', o).pause(); o.classList.remove('is-playing'); });
    if (!playing) { v.muted = false; v.play().catch(() => { v.muted = true; v.play(); }); r.classList.add('is-playing'); sound.duck(true); curLabel.textContent = 'Pausar'; }
    else { sound.duck(false); curLabel.textContent = 'Escuchar'; }
  });
});
new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) reels.forEach(r => { const v = $('video', r); if (!v.paused) { v.pause(); r.classList.remove('is-playing'); sound.duck(false); } }); }), { threshold: 0 }).observe($('#reels'));


/* ==========================================================================
   08b · PRODUCTOS — estante horizontal: lo del mes primero y una muestra de
   cada categoría. "Ver" lleva a la ficha del producto dentro de la tienda.
   ========================================================================== */
(() => {
  const el = $('#homeShelf'); if (!el) return;
  const pick = [...PRODUCTOS.filter(p => p.mes), ...['talleres', 'meditaciones', 'musica', 'conferencias', 'libro', 'gratis'].flatMap(c => PRODUCTOS.filter(p => p.cat === c && !p.mes).slice(0, c === 'talleres' || c === 'meditaciones' ? 2 : 1))];
  shelf(el, pick, id => { location.href = 'tienda.html#' + id; });
  tilt('#homeShelf .pcard', 6);
  if (!REDUCED) gsap.from('#homeShelf > *', { x: 120, opacity: 0, stagger: .05, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
})();

/* ==========================================================================
   09 · MUNDO — globo de partículas (Three.js) con arcos desde Bogotá
   ========================================================================== */
(() => {
  $('#places').innerHTML = PAISES.map(p => `<span><i></i>${p.n}</span>`).join('');
  const wrap = $('#globe'), cv = $('#globeCanvas');
  const labels = PAISES.map(p => { const d = document.createElement('div'); d.className = 'globe__label' + (p.hub ? ' is-hub' : ''); d.innerHTML = `<i></i>${p.n}`; wrap.appendChild(d); return d; });
  let globe = null;
  const io = new IntersectionObserver(async es => {
    if (!es.some(e => e.isIntersecting) || globe) return; io.disconnect();
    try {
      const { Globe } = await import('./globe.js');
      globe = new Globe(cv, PAISES, SPECTRUM);
      $('#globeFallback').remove(); cv.classList.add('on');
      new IntersectionObserver(es2 => es2.forEach(e => globe.visible = e.isIntersecting)).observe(wrap);
      loops.push(dt => {
        if (!globe.visible) return;
        globe.render(dt);
        globe.project((i, x, y, front) => { labels[i].style.transform = `translate3d(${x}px,${y}px,0)`; labels[i].classList.toggle('is-on', front); });
      });
    } catch (e) { console.warn('[IRB] globo sin WebGL', e); }
  }, { rootMargin: '80% 0px' });
  io.observe(wrap);
})();

/* ==========================================================================
   10 · DESCUBRE — diagnóstico editorial (papel beige, esquinas rectas)
   ========================================================================== */
(() => {
  const stage = $('#quizStage'), bar = $('#quizBar'), stepL = $('#quizStep'), steps = $$('#paperSteps li');
  const st = { step: 0, picks: [] }, total = CONFIG.quiz.length;
  const render = (dir = 1) => {
    let html;
    steps.forEach((li, k) => { li.classList.toggle('is-on', k === st.step); li.classList.toggle('is-done', k < st.step); });
    if (st.step < total) {
      const Q = CONFIG.quiz[st.step];
      stepL.textContent = `Pregunta ${st.step + 1} de ${total}`; bar.style.transform = `scaleX(${st.step / total})`;
      html = `<h3 class="pq">${Q.q}</h3><div class="popts">${Q.o.map((o, k) => `<button class="popt" data-k="${k}"><kbd>${'ABCD'[k]}</kbd><span>${o[0]}</span><i>→</i></button>`).join('')}</div>
        ${st.step ? '<button class="pback" data-back>← Pregunta anterior</button>' : ''}`;
    } else {
      const score = new Array(8).fill(0);
      st.picks.forEach((pi, qi) => { const Q = CONFIG.quiz[qi]; score[Q.o[pi][1]] += (Q.w || 1); });
      const best = score.indexOf(Math.max(...score)), P = CONFIG.puertas[best], col = SPECTRUM[best];
      stepL.textContent = 'Tu resultado'; bar.style.transform = 'scaleX(1)';
      const msg = encodeURIComponent(`Hola, hice el diagnóstico en la web y mi puerta es: ${P.t}. Quiero más información.`);
      html = `<div class="pres" style="--dc:${col}"><div class="pres__swatch"><i></i><span>Puerta 0${best + 1} de 8<br>${P.tag}</span></div>
        <h3>${P.t}</h3><p>${P.d}</p>
        <form class="pform" novalidate><input name="nombre" placeholder="Tu nombre" aria-label="Tu nombre" autocomplete="given-name"><input type="email" name="email" placeholder="Tu correo" aria-label="Tu correo" autocomplete="email" inputmode="email"><button type="submit">Recibir mi regalo →</button></form>
        <p class="pres__msg" role="status"></p>
        <div class="pres__links"><a href="${P.href}">${P.cta}</a><a href="https://wa.me/${CONFIG.whatsapp}?text=${msg}">Escribirnos por WhatsApp</a></div>
        <button class="pback" data-reset>↺ Volver a empezar</button></div>`;
      S.slider = Math.max(S.slider, .6); sound.chord(best % 5 + 2); haptic(20);
    }
    const swap = () => { stage.innerHTML = html; if (!REDUCED) gsap.fromTo(stage.children, { y: 22 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .05, ease: 'expo.out' }); $$('.popt', stage).forEach(b => cursorOn(b, '', 'is-link')); };
    stage.children.length && !REDUCED ? gsap.to(stage.children, { y: -14 * dir, opacity: 0, duration: .25, onComplete: swap }) : swap();
  };
  stage.addEventListener('click', e => {
    const op = e.target.closest('.popt');
    if (op) { st.picks[st.step] = +op.dataset.k; st.step++; sound.note(3 + st.step, .07); haptic(8); render(1); return; }
    if (e.target.closest('[data-back]')) { st.step = Math.max(0, st.step - 1); render(-1); return; }
    if (e.target.closest('[data-reset]')) { st.step = 0; st.picks = []; render(-1); }
  });
  stage.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, msg = $('.pres__msg', stage);
    const nombre = f.nombre.value.trim(), email = f.email.value.trim();
    if (!nombre || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = 'Escribe tu nombre y un correo válido.'; return; }
    // Punto de conexión: CRM desde el servidor. Aquí no se envía ni se guarda nada.
    msg.textContent = `Gracias, ${nombre}. En la versión publicada tu regalo llega a ${email}.`;
  });
  addEventListener('keydown', e => {
    const k = 'abcd'.indexOf(e.key.toLowerCase()); if (k < 0 || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    const r = $('#quizBox').getBoundingClientRect(); if (r.top < innerHeight * .6 && r.bottom > innerHeight * .4) $$('.popt', stage)[k]?.click();
  });
  render();
})();

/* ==========================================================================
   11 · FUNDADORA — la foto se abre como una ventana; la firma asciende
   ========================================================================== */
if (!REDUCED) {
  gsap.fromTo('.founder__cut', { yPercent: 8, opacity: 0, filter: 'blur(14px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', ease: 'none', scrollTrigger: { trigger: '#founderMedia', start: 'top 92%', end: 'top 35%', scrub: true } });
  gsap.to('#signRect', { attr: { width: 520 }, duration: 2.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.sign', start: 'top 88%' } });
} else { $('#signRect').setAttribute('width', 520); }
// niebla viva que funde la silueta de Ximena con el fondo
(() => {
  const cv = $('#founderFog'), ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5);
  let W = 0, H = 0, on = false, t = 0;
  const fit = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }; fit(); addEventListener('resize', fit);
  new IntersectionObserver(es => es.forEach(e => on = e.isIntersecting)).observe(cv);
  const B = Array.from({ length: 16 }, (_, i) => ({ x: Math.random(), y: .35 + Math.random() * .65, r: .18 + Math.random() * .3, sp: .006 + Math.random() * .012, o: Math.random() * 6.28, c: ['185,177,255', '122,108,240', '241,150,206', '61,46,230'][i % 4] }));
  loops.push(dt => {
    if (!on) return; t += REDUCED ? 0 : dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    // halo de luz detrás
    const hg = ctx.createRadialGradient(W * .5, H * .38, 0, W * .5, H * .38, W * .5); hg.addColorStop(0, 'rgba(122,108,240,.45)'); hg.addColorStop(1, 'rgba(122,108,240,0)');
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
    for (const b of B) {
      const x = ((b.x + t * b.sp) % 1.4 - .2) * W, y = (b.y + Math.sin(t * .3 + b.o) * .03) * H, r = b.r * W;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${b.c},.22)`); g.addColorStop(1, `rgba(${b.c},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
})();

/* prensa: cinta infinita (solo en pantalla) */
(() => {
  const row = $('#pressRow');
  const html = CONFIG.prensa.map(n => `<img src="media/prensa-${n}.png" alt="${n.replace(/-/g, ' ')}" loading="lazy">`).join('');
  row.innerHTML = html + html;
  let x = 0, on = false, w = 0;
  new IntersectionObserver(es => es.forEach(e => { on = e.isIntersecting; w = row.scrollWidth / 2; })).observe(row);
  loops.push(() => { if (on && !REDUCED) { x -= .5; if (-x > w) x += w; row.style.transform = `translate3d(${x}px,0,0)`; } });
})();

/* libro con inclinación 3D y brillo */
(() => {
  const card = $('#bookCard'); if (TOUCH) return;
  card.parentElement.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.transform = `rotateY(${(x - .5) * 22}deg) rotateX(${(.5 - y) * 18}deg) translateZ(20px)`;
    card.style.setProperty('--gx', x * 100 + '%'); card.style.setProperty('--gy', y * 100 + '%');
  });
  card.parentElement.addEventListener('pointerleave', () => card.style.transform = '');
})();

/* ==========================================================================
   13 · RESPIRA — inhala 4 · sostén 4 · exhala 6 (×3). El sonido y el rayo respiran contigo.
   ========================================================================== */
(() => {
  const b = $('#breath'), orb = $('#orb'), txt = $('#breathTxt'), sub = $('#breathSub'), arc = $('#breathArc');
  let tl = null;
  const setT = (a, s) => { txt.firstChild.textContent = a; sub.textContent = s; };
  const stop = done => {
    tl && tl.kill(); tl = null; sound.breath(false, 1.2); gsap.to(S, { beam: .16, duration: 1.2 });
    if (done) { setT('Gracias.', 'Ahora recibe tu meditación ↓'); gsap.to(S, { slider: Math.max(S.slider, .9), duration: 2 }); orb.style.background = 'radial-gradient(circle at 40% 35%,#fff,#FFD141 18%,#E2574E 34%,#A35BD9 52%,#3D8BFF 64%,rgba(61,139,255,0) 74%)'; sound.chord(5); haptic(30); }
    else { setT('Toca para empezar', '3 respiraciones · 42 s'); gsap.to(arc, { attr: { 'stroke-dashoffset': 1 }, duration: .6 }); }
  };
  const run = () => {
    if (tl) return stop(false);
    tl = gsap.timeline({ onComplete: () => stop(true) });
    for (let n = 0; n < 3; n++) {
      tl.call(() => { setT('Inhala', `Respiración ${n + 1} de 3`); sound.breath(true, 4); haptic(10); gsap.to(S, { beam: .9, duration: 4, ease: 'sine.inOut' }); })
        .to(orb, { scale: 1.12, duration: 4, ease: 'sine.inOut' })
        .call(() => setT('Sostén', `Respiración ${n + 1} de 3`))
        .to(orb, { scale: 1.16, duration: 4, ease: 'none' })
        .call(() => { setT('Exhala', `Respiración ${n + 1} de 3`); sound.breath(false, 6); gsap.to(S, { beam: .2, duration: 6, ease: 'sine.inOut' }); })
        .to(orb, { scale: .6, duration: 6, ease: 'sine.inOut' });
    }
    // el anillo avanza en paralelo a las tres respiraciones (posición 0 = desde el inicio)
    tl.to(arc, { attr: { 'stroke-dashoffset': 0 }, duration: tl.duration(), ease: 'none' }, 0);
  };
  b.addEventListener('click', run);
  b.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), run()));
  if (!REDUCED) gsap.to(orb, { scale: .7, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  $('#giftForm').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, msg = $('#giftMsg');
    if (!f.checkValidity()) { msg.textContent = 'Completa tu nombre, un correo válido y acepta la política de datos.'; return; }
    // Punto de conexión: CRM / email marketing desde el servidor. Aquí no se envía nada.
    msg.textContent = `Gracias, ${f.nombre.value.split(' ')[0]}. En la versión publicada tu meditación llega a tu correo.`; f.reset(); sound.chord(4);
  });
})();

/* ==========================================================================
   14 · CIERRE — "amor" lleno de galaxia (espejo del hero)
   ========================================================================== */
(() => {
  let ap = 0;
  const vt = new VideoType($('#amorCv'), {
    scenes: [{ type: 'video', src: 'media/galaxia.mp4' }], text: 'amor', clipDur: 9999, grade: 'none', edge: .8,
    font: px => `italic 400 ${px}px "Instrument Serif"`, wFrac: .8, hFrac: .5, cy: .56,
    scaleAt: p => .84 + .2 * smooth(0, .8, p)
  });
  vt.init();
  ScrollTrigger.create({ trigger: '#amor', start: 'top bottom', end: 'bottom bottom', scrub: true,
    onUpdate: s => { ap = s.progress; S.beam = Math.max(S.beam, .16 + smooth(.3, 1, ap) * .55); },
    onToggle: s => vt.setActive(s.isActive) });
  loops.push(dt => vt.draw(dt, ap));
})();

dockAfter('#que');
finish();
