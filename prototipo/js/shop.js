/* ==========================================================================
   Tienda compartida (home + tienda + recursos): tarjetas, portadas perezosas,
   carrito y región de pago. Cada tarjeta se crea una sola vez y se reutiliza
   al filtrar, para poder animar su posición (FLIP) sin parpadeos.
   ========================================================================== */
import { $, $$, store, REDUCED, TOUCH } from './state.js';
import { PRODUCTOS, INTENCIONES, FORMATO, META } from './data.js';
import { drawCover, cardHTML } from './covers.js';
import { gsap, cart, money, catName, productUrl, cursorOn } from './core.js';

export const byId = id => PRODUCTOS.find(p => p.id === id);
export const intentName = id => (INTENCIONES.find(i => i.id === id) || {}).n || id;

/* portadas: se dibujan al entrar en pantalla (y otra vez si cambia mucho el tamaño) */
const coverIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const cv = e.target; coverIO.unobserve(cv);
  const p = byId(cv.dataset.cover); if (p) drawCover(cv, p);
}), { rootMargin: '40% 0px' });
export const watchCovers = (scope = document) => $$('canvas[data-cover]', scope).forEach(cv => coverIO.observe(cv));

const cache = new Map();
export function card(p) {
  if (cache.has(p.id)) return cache.get(p.id);
  const t = document.createElement('template');
  t.innerHTML = cardHTML(p, { catName, money, inCart: cart.has(p.id), url: productUrl(p), formato: FORMATO[p.cat], meta: META[p.id], intent: intentName(p.tags[0]) }).trim();
  const el = t.content.firstElementChild; cache.set(p.id, el);
  if (!TOUCH) cursorOn($('.pcard__art', el), 'Ver');
  $('.pcard__art', el).addEventListener('keydown', e => { if (e.key === 'Enter') $('.pcard__art', el).click(); });
  watchCovers(el);
  return el;
}

/* estado visual de todos los botones "+ Carrito" */
export function syncButtons() {
  $$('[data-add]').forEach(b => {
    const on = cart.has(b.dataset.add);
    b.classList.toggle('is-in', on);
    if (b.classList.contains('pcard__add')) { b.textContent = on ? '✓' : '+'; return; }
    const lbl = b.querySelector('.btn-inner') || b;
    lbl.textContent = on ? '✓ Guardado' : '+ Guardar';
  });
  $$('[data-buy]').forEach(a => { const p = byId(a.dataset.buy); if (p) a.href = productUrl(p); });
}
cart.listeners.push(syncButtons);

/* región de pago (Colombia / otros países) fuera del cajón del carrito */
document.addEventListener('click', e => {
  const rg = e.target.closest('[data-region]'); if (!rg || rg.closest('#cart')) return;
  cart.region = rg.dataset.region; store.set('irb-region', cart.region); cart.save();
});

/* clic en "+ Carrito": alterna y da una pequeña respuesta física */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  cart.toggle(b.dataset.add);
  if (!REDUCED) gsap.fromTo(b, { scale: .9 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.45)' });
  if (cart.has(b.dataset.add)) flyToCart(b);
});
function flyToCart(from) {
  const to = $('#cartBtn'); if (!to || REDUCED) return;
  const a = from.getBoundingClientRect(), z = to.getBoundingClientRect();
  const dot = document.createElement('i'); dot.className = 'flydot'; document.body.appendChild(dot);
  gsap.set(dot, { x: a.left + a.width / 2, y: a.top + a.height / 2 });
  gsap.to(dot, { x: z.left + z.width / 2, duration: .7, ease: 'power2.inOut' });
  gsap.to(dot, { y: z.top + z.height / 2, duration: .7, ease: 'back.in(2.2)', onComplete: () => dot.remove() });
}

/* estante horizontal (home): arrastre con el mouse, scroll nativo en móvil */
export function shelf(el, list, onView) {
  list.forEach(p => el.appendChild(card(p)));
  const more = document.createElement('a'); more.className = 'pcard pcard--more'; more.href = 'tienda.html';
  more.innerHTML = `<span class="mono">${PRODUCTOS.length} recursos</span><b>Ver toda<br>la tienda</b><i>→</i>`;
  el.appendChild(more);
  el.addEventListener('click', e => {
    const v = e.target.closest('[data-view], .pcard__art'); if (!v) return;
    const c = v.closest('.pcard'); if (c && c.dataset.id) onView(c.dataset.id);
  });
  if (TOUCH) return;
  let down = false, sx = 0, sl = 0, moved = false;
  el.addEventListener('pointerdown', e => { if (e.button) return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 5) { moved = true; el.classList.add('is-drag'); } el.scrollLeft = sl - d; });
  addEventListener('pointerup', () => { down = false; setTimeout(() => el.classList.remove('is-drag'), 0); });
  el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  el.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return; e.stopPropagation(); }, { passive: true });
}

export { productUrl };
