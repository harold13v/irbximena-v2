/* ==========================================================================
   Sonido IRB® — apagado por defecto.
   · Fondo: la pista LAKSHMI de Ximena (solo música) en loop; sigue donde iba al cambiar de página.
   · Interfaz: notas pentatónicas muy suaves encima de la música.
   · Se conecta con la página: el slider miedo→amor abre el filtro, la
     respiración guiada sube y baja con el aire, los testimonios bajan el ambiente.
   ========================================================================== */
import { store } from './state.js';

const TRACK = 'media/lakshmi.mp3';
const PENTA = [220, 247.5, 277.2, 330, 370, 440, 495, 554.4, 660, 740, 880];

class Sound {
  constructor() { this.on = false; this.base = .55; this.listeners = []; }

  _init() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    const c = this.ctx = new C();
    this.master = c.createGain(); this.master.gain.value = 0;
    this.ui = c.createGain(); this.ui.gain.value = 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    const dl = c.createDelay(2), fb = c.createGain(); dl.delayTime.value = .47; fb.gain.value = .3;
    dl.connect(fb); fb.connect(dl); dl.connect(comp);
    // música de fondo: LAKSHMI (Ximena Duque, versión solo música) en loop.
    // Pasa por un filtro suave: el slider miedo→amor y la respiración lo abren y cierran.
    const lp = this.lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; lp.Q.value = .5;
    const a = this.track = new Audio(TRACK); a.loop = true; a.preload = 'auto'; a.crossOrigin = 'anonymous';
    try { const t = +sessionStorage.getItem('irb-track-t'); if (t > 0) a.addEventListener('loadedmetadata', () => { a.currentTime = t % (a.duration || 239); }, { once: true }); } catch { /* */ }
    addEventListener('pagehide', () => { try { sessionStorage.setItem('irb-track-t', a.currentTime); } catch { /* */ } });
    c.createMediaElementSource(a).connect(lp); lp.connect(this.master);
    this.master.connect(comp); this.ui.connect(dl); this.ui.connect(comp); comp.connect(c.destination);
    return true;
  }

  set(want) {
    if (want && !this.ctx && !this._init()) return false;
    if (!this.ctx) return false;
    const t = this.ctx.currentTime;
    if (want) { this.ctx.resume(); this.track.play().catch(() => {}); this.master.gain.setTargetAtTime(this.base, t, 1.2); this.ui.gain.setTargetAtTime(.22, t, .3); }
    else {
      this.master.gain.setTargetAtTime(0, t, .4); this.ui.gain.setTargetAtTime(0, t, .2);
      clearTimeout(this._stop); this._stop = setTimeout(() => { if (!this.on) this.track.pause(); }, 1600);
    }
    this.on = want; store.set('irb-sonido', want ? '1' : '0');
    this.listeners.forEach(f => f(want));
    return want;
  }

  /* nota suave de interfaz: idx = altura en la escala pentatónica */
  note(idx = 5, vel = .12, len = 1.6) {
    if (!this.on) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = PENTA[Math.max(0, Math.min(PENTA.length - 1, idx))];
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(this.ui); o.start(t); o.stop(t + len + .05);
  }
  chord(base = 3) { [0, 2, 4].forEach((k, i) => setTimeout(() => this.note(base + k, .08, 2.4), i * 90)); }

  /* el slider miedo→amor abre el filtro: lo cerrado se vuelve luminoso */
  love(v) { if (this.on) this.lp.frequency.setTargetAtTime(900 + v * v * 17000, this.ctx.currentTime, .25); }
  breath(inhale, dur) {
    if (!this.on) return; const t = this.ctx.currentTime;
    this.lp.frequency.setTargetAtTime(inhale ? 18000 : 1400, t, dur / 3);
    this.master.gain.setTargetAtTime(inhale ? .7 : .4, t, dur / 3);
  }
  duck(d) { if (this.on) this.master.gain.setTargetAtTime(d ? .03 : this.base, this.ctx.currentTime, .35); }
}

export const sound = new Sound();
