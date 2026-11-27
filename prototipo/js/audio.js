/* ==========================================================================
   Sonido IRB® — todo generado en vivo (sin archivos), apagado por defecto.
   · Ambiente: un acorde abierto en La que respira (filtro + eco).
   · Interfaz: notas pentatónicas del mismo acorde (todo suena en armonía).
   · Se conecta con la página: el slider miedo→amor abre el filtro, la
     respiración guiada sube y baja con el aire, los testimonios bajan el ambiente.
   ========================================================================== */
import { store } from './state.js';

const PENTA = [220, 247.5, 277.2, 330, 370, 440, 495, 554.4, 660, 740, 880];

class Sound {
  constructor() { this.on = false; this.base = .16; this.listeners = []; }

  _init() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    const c = this.ctx = new C();
    this.master = c.createGain(); this.master.gain.value = 0;
    this.ui = c.createGain(); this.ui.gain.value = 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    const lp = this.lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650; lp.Q.value = .7;
    const dl = c.createDelay(2), fb = c.createGain(); dl.delayTime.value = .47; fb.gain.value = .38;
    dl.connect(fb); fb.connect(dl);
    lp.connect(this.master); lp.connect(dl); dl.connect(this.master);
    this.master.connect(comp); this.ui.connect(dl); this.ui.connect(comp); comp.connect(c.destination);
    [[110, .3, 'sine'], [164.81, .11, 'triangle'], [220.5, .15, 'sine'], [329.63, .045, 'triangle'], [55, .22, 'sine'], [277.18, .03, 'sine']].forEach(([f, g0, type], i) => {
      const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.type = type; o.frequency.value = f; o.detune.value = (i - 2) * 3; g.gain.value = g0;
      l.frequency.value = .04 + i * .025; lg.gain.value = g0 * .55; l.connect(lg); lg.connect(g.gain);
      o.connect(g); g.connect(lp); o.start(); l.start();
    });
    const fl = c.createOscillator(), fg = c.createGain(); fl.frequency.value = .025; fg.gain.value = 260; fl.connect(fg); fg.connect(lp.frequency); fl.start();
    return true;
  }

  set(want) {
    if (want && !this.ctx && !this._init()) return false;
    if (!this.ctx) return false;
    const t = this.ctx.currentTime;
    if (want) { this.ctx.resume(); this.master.gain.setTargetAtTime(this.base, t, 1.4); this.ui.gain.setTargetAtTime(.5, t, .3); }
    else { this.master.gain.setTargetAtTime(0, t, .4); this.ui.gain.setTargetAtTime(0, t, .2); }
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
  love(v) { if (this.on) this.lp.frequency.setTargetAtTime(500 + v * 1700, this.ctx.currentTime, .25); }
  breath(inhale, dur) {
    if (!this.on) return; const t = this.ctx.currentTime;
    this.lp.frequency.setTargetAtTime(inhale ? 1700 : 600, t, dur / 3);
    this.master.gain.setTargetAtTime(inhale ? .25 : this.base, t, dur / 3);
  }
  duck(d) { if (this.on) this.master.gain.setTargetAtTime(d ? .015 : this.base, this.ctx.currentTime, .35); }
}

export const sound = new Sound();
