/* ==========================================================================
   Tema Noche / Día — "amanecer".
   · La página nueva se revela en un círculo que nace del botón (View
     Transitions), con un anillo de luz en el borde y un acorde.
   · El rayo de fondo no se recrea: su uniform uLight viaja de 0 a 1.
   · Se recuerda en este navegador y se sincroniza entre pestañas.
   ========================================================================== */
import { S, REDUCED, store } from './state.js';

const root = document.documentElement;
export const isLight = () => root.dataset.theme === 'light';
S.light = isLight() ? 1 : 0;
const listeners = [];
export const onTheme = f => listeners.push(f);
const meta = () => document.querySelector('meta[name="theme-color"]');

function apply(light) {
  root.dataset.theme = light ? 'light' : 'dark';
  store.set('irb-theme', light ? 'light' : 'dark');
  meta() && meta().setAttribute('content', light ? '#F3EFE6' : '#05041a');
  listeners.forEach(f => f(light));
}

export function initTheme({ gsap, sound }) {
  const btn = document.getElementById('themeBtn'); if (!btn) return;
  const label = () => { const l = isLight(); btn.setAttribute('aria-pressed', l); btn.setAttribute('aria-label', l ? 'Cambiar a modo noche' : 'Cambiar a modo día'); btn.title = l ? 'Modo noche' : 'Modo día'; };
  label();
  btn.addEventListener('click', e => {
    const to = !isLight(), r = btn.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    sound && (to ? sound.chord(6) : sound.chord(1));
    gsap.to(S, { light: to ? 1 : 0, duration: REDUCED ? .01 : 1.1, ease: 'power2.inOut' });
    if (!document.startViewTransition || REDUCED) { apply(to); label(); return; }
    root.classList.add('theme-switching');
    const vt = document.startViewTransition(() => { apply(to); label(); });
    vt.ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] }, { duration: 1000, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' });
      const ring = document.createElement('i'); ring.className = 'theme-ring'; document.body.appendChild(ring);
      ring.animate([{ transform: `translate(${x}px,${y}px) scale(0)`, opacity: 1 }, { transform: `translate(${x}px,${y}px) scale(${end / 10})`, opacity: .9, offset: .85 }, { transform: `translate(${x}px,${y}px) scale(${end / 10 * 1.05})`, opacity: 0 }], { duration: 1000, easing: 'cubic-bezier(.76,0,.24,1)' }).onfinish = () => ring.remove();
    }).catch(() => {});
    vt.finished.finally(() => root.classList.remove('theme-switching'));
  });
  // otra pestaña cambió el tema
  addEventListener('storage', e => { if (e.key === 'irb-theme' && e.newValue) { const l = e.newValue === 'light'; if (l !== isLight()) { apply(l); label(); gsap.to(S, { light: l ? 1 : 0, duration: .8 }); } } });
}
