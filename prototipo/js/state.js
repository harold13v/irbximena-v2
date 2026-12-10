/* Estado compartido entre módulos (shader, audio, secciones) */
export const S = { mx: .5, my: .5, tmx: .5, tmy: .5, scroll: 0, love: 0, slider: 0, beam: 1, flash: 0, heroP: 0, flood: 0, ax: .5, rayOff: false, prism: 0 };
export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TOUCH = matchMedia('(hover: none), (pointer: coarse)').matches;
export const isMobile = () => innerWidth <= 900;
export const $ = (s, c = document) => c.querySelector(s);
export const $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } }
};
/* háptica ligera (Android; iOS la ignora) */
export const haptic = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch { /* sin vibración */ } };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
