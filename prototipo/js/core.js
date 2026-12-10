/* ==========================================================================
   IRB® — Núcleo compartido por todas las páginas
   Rayo de fondo, cursor, scroll suave, navegación, menú, sonido, transiciones
   entre páginas, revelados de texto, foco de luz, botones magnéticos, modal de
   video y carrito. Se ejecuta al importarse; exporta utilidades para cada página.
   ========================================================================== */
import { S, REDUCED, TOUCH, $, $$, store, haptic } from './state.js';
import { createRay } from './ray.js';
import { sound } from './audio.js';
import { PRODUCTOS } from './data.js';
import { initTheme } from './theme.js';

export const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const root = document.documentElement;
export const PAGE = document.body.dataset.page || 'home';

/* ---------- scroll suave (≈20% más ágil que v3) ---------- */
export let lenis = null;
if (window.Lenis && !REDUCED) {
  lenis = new window.Lenis({ lerp: .11, wheelMultiplier: 1.2, touchMultiplier: 1.15, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
export const scrollTo = (target, opts = {}) => {
  if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4), ...opts });
  else if (typeof target === 'number') window.scrollTo({ top: target }); else (typeof target === 'string' ? $(target) : target)?.scrollIntoView();
};

/* ---------- transiciones entre páginas: el rayo barre la pantalla ---------- */
const pt = $('#pt');
// páginas internas: "tienda.html" (prototipo) o "tienda" / "./" (rutas limpias de Next.js)
const isInternalPage = a => { const h = a.getAttribute('href') || ''; return !!h && !h.startsWith('#') && !/^[a-z][a-z0-9+.-]*:/i.test(h) && !h.startsWith('//') && a.target !== '_blank' && !a.hasAttribute('download') && /^(\.\/)?([\w-]+(\.html)?)?\/?(#.*)?$/.test(h); };
const pageKey = f => { f = (f || '').replace(/^\.\//, '').replace(/\/$/, '').replace(/\.html$/, ''); return f === '' || f === 'index' || f === 'v2' ? 'index' : f; };
document.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey) return;
  const href = a.getAttribute('href') || '';
  if (href.startsWith('#')) {
    if (href.length < 2 || !$(href)) return;
    e.preventDefault(); closeMenu(); scrollTo(href === '#hero' ? 0 : href); return;
  }
  if (isInternalPage(a)) {
    const here = pageKey(location.pathname.split('/').pop()), [file, hash] = href.split('#');
    if (pageKey(file) === here && hash && $('#' + hash)) { e.preventDefault(); closeMenu(); scrollTo('#' + hash); return; }
    e.preventDefault(); closeMenu(); sound.note(6, .06, 1.2);
    try { sessionStorage.setItem('irb-pt', '1'); } catch { /* sin almacenamiento */ }
    if (REDUCED || !pt) { location.href = href; return; }
    pt.classList.add('is-in');
    gsap.fromTo('#pt i', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .55, stagger: .035, ease: 'expo.in', onComplete: () => location.href = href });
  }
});
export function pageEnter() {
  let fromNav = false; try { fromNav = sessionStorage.getItem('irb-pt') === '1'; sessionStorage.removeItem('irb-pt'); } catch { /* */ }
  if (!pt || REDUCED || !fromNav) { pt && pt.remove(); return false; }
  pt.classList.add('is-in'); gsap.set('#pt i', { scaleY: 1 });
  gsap.to('#pt i', { scaleY: 0, transformOrigin: '50% 0%', duration: .7, stagger: .035, ease: 'expo.out', delay: .05, onComplete: () => pt.remove() });
  return true;
}
addEventListener('pageshow', e => { if (e.persisted && pt) { pt.classList.remove('is-in'); gsap.set('#pt i', { scaleY: 0 }); } });

/* ---------- rayo de fondo + cursor + loop único ---------- */
const ray = $('#ray') ? createRay($('#ray')) : { draw() {} }; // páginas sin rayo: no dibuja nada
const cur = $('.cursor'), dot = $('.cursor-dot'), curLabel = $('.cursor span');
let cx = innerWidth / 2, cy = innerHeight / 2, px = cx, py = cy;
addEventListener('pointermove', e => { cx = e.clientX; cy = e.clientY; S.tmx = cx / innerWidth; S.tmy = 1 - cy / innerHeight; }, { passive: true });
export const loops = [];
gsap.ticker.add((time, dtMs) => {
  const dt = Math.min(dtMs / 1000, .05), now = performance.now();
  S.mx += (S.tmx - S.mx) * .045; S.my += (S.tmy - S.my) * .045;
  if (!TOUCH && cur) { px += (cx - px) * .18; py += (cy - py) * .18; cur.style.transform = `translate3d(${px}px,${py}px,0)`; dot.style.transform = `translate3d(${cx}px,${cy}px,0)`; }
  const target = Math.max(S.slider, S.prism, Math.min(1, S.scroll * 1.1) * .82);
  S.love += (target - S.love) * .05;
  if (!S.rayOff || !ray.once) { ray.draw(now); ray.once = true; }
  for (const f of loops) f(dt, now);
});
export const cursorOn = (el, label, cls = 'is-media') => {
  if (!cur) return;
  el.addEventListener('mouseenter', () => { curLabel.textContent = label; cur.classList.add(cls); });
  el.addEventListener('mouseleave', () => cur.classList.remove('is-media', 'is-link'));
};
export const bindCursor = (scope = document) => $$('a, button:not(.reel), .breath', scope).forEach(el => { if (!el.dataset.cur) { el.dataset.cur = 1; cursorOn(el, '', 'is-link'); } });
bindCursor();

/* ---------- navegación, progreso, menú ---------- */
const nav = $('#nav'), progEl = $('.progress');
let lastY = 0, navSolid = null, navHid = false;
export const onScroll = () => {
  const y = scrollY, max = root.scrollHeight - innerHeight;
  S.scroll = max > 0 ? y / max : 0;
  progEl.style.transform = `scaleX(${S.scroll.toFixed(4)})`;
  // la barra se oculta al bajar (el diseño respira) y vuelve en cuanto el visitante sube
  const open = document.body.classList.contains('menu-open') || document.body.classList.contains('cart-open') || document.body.classList.contains('qv-open');
  const dy = y - lastY;
  const solid = y > 40;
  let hid = navHid;
  if (y < 120 || open) hid = false; else if (dy > 6) hid = true; else if (dy < -6) hid = false;
  if (solid !== navSolid) { nav.classList.toggle('is-solid', solid); navSolid = solid; }
  if (hid !== navHid) { nav.classList.toggle('is-hidden', hid); document.body.classList.toggle('nav-hidden', !!hid); navHid = hid; }
  lastY = y;
};
addEventListener('scroll', onScroll, { passive: true });
$$('[data-nav]').forEach(a => a.classList.toggle('is-current', a.dataset.nav === PAGE));

const menuBtn = $('#menuBtn'), menu = $('#menu');
export function closeMenu() { if (!document.body.classList.contains('menu-open')) return; document.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); }
menuBtn.addEventListener('click', () => {
  if (document.body.classList.contains('menu-open')) return closeMenu();
  closeCart();
  document.body.classList.add('menu-open'); menuBtn.setAttribute('aria-expanded', 'true'); menu.setAttribute('aria-hidden', 'false'); lenis && lenis.stop();
  sound.note(7, .08);
  gsap.fromTo('.menu__big a', { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: .045, duration: 1, ease: 'expo.out', delay: .2 });
  gsap.fromTo('.menu__small > div', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: .06, duration: 1, ease: 'expo.out', delay: .35 });
});

/* ---------- sonido ---------- */
initTheme({ gsap, sound });
const soundBtn = $('#soundBtn');
export const toast = $('#soundToast');
sound.listeners.push(on => { soundBtn.classList.toggle('is-on', on); soundBtn.setAttribute('aria-pressed', on); $('.sound__txt', soundBtn).textContent = on ? 'Sonido on' : 'Sonido'; });
soundBtn.addEventListener('click', () => { sound.set(!sound.on); sound.chord(3); });
export const hideToast = () => toast && toast.classList.remove('is-on');
if (toast) {
  $('#toastYes').addEventListener('click', () => { sound.set(true); sound.chord(3); hideToast(); });
  $('#toastNo').addEventListener('click', () => { store.set('irb-sonido', '0'); hideToast(); });
}
if (store.get('irb-sonido') === '1') {
  const once = () => { sound.set(true); removeEventListener('pointerdown', once); removeEventListener('keydown', once); };
  addEventListener('pointerdown', once); addEventListener('keydown', once);
}

/* ---------- texto: palabras que suben desde una máscara + contadores ---------- */
export const splitWords = el => {
  const walk = node => [...node.childNodes].forEach(ch => {
    if (ch.nodeType === 3) {
      const frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span'); w.className = 'w';
        const i = document.createElement('span'); i.className = 'wi'; i.textContent = part; w.appendChild(i); frag.appendChild(w);
      });
      ch.replaceWith(frag);
    } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
  });
  walk(el); return $$('.wi', el);
};
export const countUp = el => {
  const to = +el.dataset.count, o = { v: 0 };
  if (REDUCED) { el.textContent = to; return; }
  gsap.to(o, { v: to, duration: 2.2, ease: 'expo.out', onUpdate: () => el.textContent = Math.round(o.v) });
};
export function choreograph(scope = document) {
  $$('.split', scope).forEach(el => {
    if (el.dataset.split) return; el.dataset.split = 1;
    const ws = splitWords(el);
    if (!REDUCED) gsap.from(ws, { yPercent: 115, xPercent: -4, rotate: 4, duration: 1.2, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('.reveal, .lead, .founder__quote, .sign, .founder__facts, .founder__film, .places', scope).forEach(el => {
    if (el.dataset.rv || REDUCED) return; el.dataset.rv = 1;
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  $$('[data-stagger]', scope).forEach(el => {
    if (el.dataset.sg || REDUCED) return; el.dataset.sg = 1;
    gsap.from(el.children, { y: 50, opacity: 0, duration: 1, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('[data-count]', scope).forEach(el => { if (el.dataset.ct) return; el.dataset.ct = 1; ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => countUp(el) }); });
}

/* ---------- foco de luz + botones magnéticos ---------- */
document.addEventListener('pointermove', e => {
  const el = e.target.closest && e.target.closest('.spot'); if (!el) return;
  const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, { passive: true });
export function magnetize(scope = document) {
  if (TOUCH) return;
  $$('.magnetic', scope).forEach(b => {
    if (b.dataset.mg) return; b.dataset.mg = 1;
    const xTo = gsap.quickTo(b, 'x', { duration: .6, ease: 'elastic.out(1,.4)' }), yTo = gsap.quickTo(b, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .3); yTo((e.clientY - r.top - r.height / 2) * .4); });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    b.addEventListener('mouseenter', () => sound.note(8, .025, .8));
  });
}
export function tilt(selector, deg = 8) {
  if (TOUCH) return;
  $$(selector).forEach(c => {
    if (c.dataset.tl) return; c.dataset.tl = 1;
    const rx = gsap.quickTo(c, 'rotationX', { duration: .8, ease: 'power3.out' }), ry = gsap.quickTo(c, 'rotationY', { duration: .8, ease: 'power3.out' });
    gsap.set(c, { transformPerspective: 1100 });
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * deg); rx(-((e.clientY - r.top) / r.height - .5) * deg); });
    c.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

/* ---------- videos: VTurb (reproductor oficial de IRB®) ----------
   Ya no se usa Vimeo. El reproductor se inyecta solo cuando se pide (clic) para no
   cargar scripts de terceros en el primer pintado. Cada id se monta una sola vez. */
const VT_ACC = '642b6263-14fd-4a98-8a8d-aaad23494ac4';
const VT_IDS = {
  ximena: { id: '6afca9584249ba0dec320bd9', media: '6afca954f3027049c0afc834', title: 'Quién es Ximena Duque Valencia' },
  hero: { id: '6af96382316ca0a2a4f72883', media: '6af9637bf5f35a3e0ae70e6a', title: 'IRB® en vivo' }
};
const vtScript = id => `https://scripts.converteai.net/${VT_ACC}/players/${id}/v4/player.js`;
const addLink = (rel, href, as) => { if (document.head.querySelector(`link[rel="${rel}"][href="${href}"]`)) return; const l = document.createElement('link'); l.rel = rel; l.href = href; if (as) l.as = as; if (as === 'fetch') l.crossOrigin = 'anonymous'; document.head.appendChild(l); };
export const VTURB = {
  ids: VT_IDS,
  preload(key) {
    const v = VT_IDS[key]; if (!v) return;
    ['https://cdn.converteai.net', 'https://scripts.converteai.net', 'https://images.converteai.net', 'https://license.vturb.com'].forEach(h => addLink('dns-prefetch', h));
    addLink('preconnect', 'https://scripts.converteai.net'); addLink('preconnect', 'https://cdn.converteai.net');
    addLink('prefetch', vtScript(v.id)); addLink('prefetch', 'https://scripts.converteai.net/lib/js/smartplayer-wc/v4/smartplayer.js');
  }
};
/* monta el reproductor VTurb dentro de un contenedor (inline o modal) */
export function mountVturb(box, key, onError) {
  const v = VT_IDS[key] || { id: key, title: 'Video' };
  const wrap = document.createElement('div'); wrap.className = 'vt-wrap';
  wrap.innerHTML = `<vturb-smartplayer id="vid-${v.id}" style="display:block;margin:0 auto;width:100%"><div class="vturb-player-placeholder" style="position:relative;width:100%;padding:56.25% 0 0;z-index:0;background-color:black"></div></vturb-smartplayer>`;
  box.appendChild(wrap);
  try { window._plt = window._plt || (performance.timeOrigin ? performance.timeOrigin + performance.now() : Date.now()); } catch { /* */ }
  const sc = document.createElement('script'); sc.async = true; sc.src = vtScript(v.id);
  sc.onerror = () => { wrap.innerHTML = '<p class="modal__err">No pudimos cargar el video. Revisa tu conexión e inténtalo de nuevo.</p>'; onError && onError(); };
  document.head.appendChild(sc);
  return wrap;
}
const modal = $('#modal'), modalBox = $('#modalBox');
export function openVturb(key) {
  if (!modal) return;
  modalBox.innerHTML = '';
  mountVturb(modalBox, key);
  const alt = $('#modalAlt'); if (alt) alt.style.display = 'none';
  modal.classList.add('open', 'is-vturb'); lenis && lenis.stop(); sound.duck(true); $('#modalClose').focus();
}
export function closeModal() { if (!modal || !modal.classList.contains('open')) return; modal.classList.remove('open', 'is-vturb'); modalBox.innerHTML = ''; lenis && lenis.start(); sound.duck(false); }
document.addEventListener('click', e => { const b = e.target.closest('[data-vturb]'); if (b) { e.preventDefault(); openVturb(b.dataset.vturb); } });
if (modal) { $('#modalClose').addEventListener('click', closeModal); modal.addEventListener('click', e => e.target === modal && closeModal()); }

/* ==========================================================================
   CARRITO — se guarda en este navegador. El pago se hace en Hotmart / la
   página de cada producto (enlace para Colombia u otros países).
   ========================================================================== */
const cartEl = $('#cart');
const byId = id => PRODUCTOS.find(p => p.id === id);
export const cart = {
  items: (() => { try { return JSON.parse(store.get('irb-cart') || '[]').filter(byId); } catch { return []; } })(),
  region: store.get('irb-region') || 'co',
  save() { store.set('irb-cart', JSON.stringify(this.items)); renderCart(); },
  has(id) { return this.items.includes(id); },
  add(id) { if (!this.has(id)) { this.items.push(id); this.save(); sound.chord(4); haptic(14); bump(); } },
  remove(id) { this.items = this.items.filter(x => x !== id); this.save(); },
  toggle(id) { this.has(id) ? this.remove(id) : this.add(id); },
  listeners: []
};
export const productUrl = (p, region = cart.region) => typeof p.url === 'string' ? p.url : (p.url[region] || p.url.co);
export const money = v => v === 0 ? 'Gratis' : v == null ? 'Ver precio' : `USD ${v}`;
function bump() { const b = $('#cartBtn'); if (!b || REDUCED) return; gsap.fromTo(b, { scale: 1.25 }, { scale: 1, duration: .8, ease: 'elastic.out(1,.4)' }); }
function renderCart() {
  const n = cart.items.length;
  $$('[data-cart-count]').forEach(el => { el.textContent = n; el.parentElement.classList.toggle('has-items', n > 0); });
  cart.listeners.forEach(f => f());
  if (!cartEl) return;
  const list = $('#cartList'), total = cart.items.reduce((s, id) => s + (byId(id).p || 0), 0);
  list.innerHTML = n ? cart.items.map(id => { const p = byId(id); return `
    <li class="citem" style="--c:${catColor(p.cat)}"><span class="citem__dot"></span><div><b>${p.n}</b><span>${catName(p.cat)} · ${money(p.p)}</span></div>
      <a class="citem__pay" href="${productUrl(p)}" target="_blank" rel="noopener">${p.p === 0 ? 'Recibir' : 'Pagar'} ↗</a><button class="citem__x" data-rm="${id}" aria-label="Quitar ${p.n}">×</button></li>`; }).join('')
    : '<li class="cart__empty">Aún no has guardado nada. Explora la tienda y guarda aquí lo que resuene contigo.</li>';
  $('#cartTotal').textContent = n ? `USD ${total}` : '—';
  $$('[data-region]').forEach(b => b.classList.toggle('is-on', b.dataset.region === cart.region));
}
const CATS = { talleres: ['Taller', '#E2574E'], meditaciones: ['Meditación', '#7A6CF0'], musica: ['Música', '#3D8BFF'], conferencias: ['Conferencia', '#FFD141'], libro: ['Libro', '#F196CE'], gratis: ['Gratis', '#8BD336'] };
export const catName = c => CATS[c][0]; export const catColor = c => CATS[c][1];
export function openCart() { if (!cartEl) return; closeMenu(); document.body.classList.add('cart-open'); cartEl.setAttribute('aria-hidden', 'false'); lenis && lenis.stop(); renderCart(); }
export function closeCart() { if (!cartEl || !document.body.classList.contains('cart-open')) return; document.body.classList.remove('cart-open'); cartEl.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); }
if (cartEl) {
  $('#cartBtn').addEventListener('click', () => document.body.classList.contains('cart-open') ? closeCart() : openCart());
  $('#cartClose').addEventListener('click', closeCart);
  $('#cartScrim').addEventListener('click', closeCart);
  cartEl.addEventListener('click', e => {
    const rm = e.target.closest('[data-rm]'); if (rm) cart.remove(rm.dataset.rm);
    const rg = e.target.closest('[data-region]'); if (rg) { cart.region = rg.dataset.region; store.set('irb-region', cart.region); renderCart(); }
  });
}
renderCart();
addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); closeModal(); closeCart(); } });

/* ---------- barra inferior móvil ---------- */
export function dockAfter(triggerSel) {
  const dock = $('#dock'); if (!dock) return;
  let past = !triggerSel, blocked = false; const vis = new Set();
  const upd = () => { const on = past && !blocked; dock.classList.toggle('is-on', on); if (on) hideToast(); };
  if (triggerSel && $(triggerSel)) ScrollTrigger.create({ trigger: triggerSel, start: 'top 80%', onEnter: () => { past = true; upd(); }, onLeaveBack: () => { past = false; upd(); } });
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); blocked = vis.size > 0; upd(); }, { threshold: .15 });
  $$('[data-dock-hide], .footer').forEach(el => io.observe(el)); upd();
}

export function finish() {
  choreograph(); magnetize(); bindCursor();
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  onScroll();
}
