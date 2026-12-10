/* ==========================================================================
   VideoType v4 — tipografía-ventana con escena viva.
   · Escena "parallax": Ximena recortada (primer plano) + fondo reconstruido,
     movidos a distinta profundidad (cámara que respira y avanza con el scroll),
     con niebla y una luz espectral que barre la imagen.
   · Escena "video": clips reales (cuando se sumen los del video de Ximena).
   · Ambiente: la misma escena, desenfocada (render en lienzo diminuto y
     escalado), ilumina el fondo alrededor de las letras.
   · Máscara: las letras (una línea o apiladas en móvil) con zoom a través de la "I".
   ========================================================================== */
import { S, TOUCH, REDUCED, clamp, smooth } from './state.js';

const SPEC = ['#7A6CF0', '#E2574E', '#FF4A3D', '#FFD141', '#8BD336', '#3D8BFF', '#A35BD9', '#F196CE'];
const loadImg = src => { const i = new Image(); i.decoding = 'async'; i.src = src; return i; };
const ok = i => i && i.complete && i.naturalWidth > 0;
/* HLS: nativo en Safari/iOS; en el resto, hls.js (se carga solo cuando hace falta) */
const loadScript = src => new Promise((res, rej) => { if (window.Hls) return res(); const el = document.createElement('script'); el.src = src; el.onload = res; el.onerror = rej; document.head.appendChild(el); });
function attachHls(v, url, sc) {
  return new Promise((res, rej) => {
    const done = () => { v.removeEventListener('loadeddata', done); clearTimeout(to); res(); };
    const to = setTimeout(() => rej(new Error('timeout')), 15000);
    v.addEventListener('loadeddata', done);
    if (v.canPlayType('application/vnd.apple.mpegurl')) { v.src = url; v.load(); return; }
    loadScript('vendor/hls.light.min.js').then(() => {
      if (!window.Hls || !window.Hls.isSupported()) return rej(new Error('sin MSE'));
      // Calidad: el hero es lo primero que se ve, así que va siempre en la calidad más alta del
      // stream (720p, ~2,4 Mbps, 21 s en loop). Antes arrancaba en un nivel bajo y el ABR podía
      // quedarse ahí: eso era lo "pixelado". Solo con ahorro de datos o red 2G/3G se deja en automático.
      const cn = navigator.connection || {}, slow = cn.saveData || /(^|-)(2g|3g)$/.test(cn.effectiveType || '');
      const h = new window.Hls({ startLevel: -1, capLevelToPlayerSize: false, maxBufferLength: 24, backBufferLength: 30, abrEwmaDefaultEstimate: 5e6 });
      if (sc) sc.hlsObj = h;
      h.on(window.Hls.Events.MANIFEST_PARSED, (e, d) => {
        const lv = d.levels || h.levels || []; let top = 0;
        lv.forEach((l, i) => { if ((l.height || 0) > (lv[top].height || 0)) top = i; });
        if (slow) h.nextLevel = -1; else { h.startLevel = top; h.currentLevel = top; }
      });
      let tries = 0;
      h.on(window.Hls.Events.ERROR, (e, d) => {
        if (!d.fatal) return;
        // recuperación automática (red / decodificación) antes de rendirse
        if (tries++ < 4) { if (d.type === window.Hls.ErrorTypes.MEDIA_ERROR) h.recoverMediaError(); else h.startLoad(); return; }
        clearTimeout(to); rej(d);
      });
      h.loadSource(url); h.attachMedia(v);
    }).catch(rej);
  });
}

const vids = s => [s.live ? s.stream : null, s.live && s.mix >= 1 ? null : s.v].filter(Boolean);

export class VideoType {
  constructor(canvas, o) {
    this.cv = canvas; this.o = o;
    this.ctx = canvas.getContext('2d');
    this.dpr = Math.min(devicePixelRatio || 1, TOUCH ? 1.75 : 2);
    this.t = 0; this.st = 0; this.idx = 0; this.on = false; this.ready = false; this.paused = false;
    this.clipDur = o.clipDur || 6;
    this.scenes = o.scenes.map(s => {
      if (s.type === 'parallax') return { ...s, plateImg: loadImg(s.plate), cutImg: loadImg(s.cut) };
      const mk = src => {
        const v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
        v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.setAttribute('disablepictureinpicture', ''); v.preload = 'auto';
        // respaldo del loop (algunos navegadores con HLS no reinician solos)
        v.addEventListener('ended', () => { try { v.currentTime = 0; } catch { /* */ } v.play().catch(() => {}); });
        if (src) v.src = src; return v;
      };
      if (s.hls) {
        // video real por streaming (HLS de VTurb); mientras llega, el respaldo local
        const sc = { ...s, v: mk(s.src), stream: mk(null), mix: 0 };
        sc.stream.crossOrigin = 'anonymous';
        attachHls(sc.stream, s.hls, sc).then(() => { sc.live = true; if (this.on && !this.paused) sc.stream.play().catch(() => {}); }).catch(e => console.warn('[IRB] video del hero sin streaming, uso el respaldo', e));
        return sc;
      }
      return { ...s, v: mk(s.src), img: s.poster ? loadImg(s.poster) : null };
    });
    this.layer = document.createElement('canvas'); this.lctx = this.layer.getContext('2d');
    // fondo desenfocado: lienzo diminuto (56 px de ancho ≈ 70 % más difuso que antes) y un
    // escalado en dos pasos (diminuto → medio con blur fino → pantalla) para que el
    // degradado salga liso, sin bloques ni bandas: se ve "HD" aunque esté muy difuso.
    this.tiny = document.createElement('canvas'); this.tiny.width = 56; this.tiny.height = 32; this.tctx = this.tiny.getContext('2d');
    this.mid = document.createElement('canvas'); this.mid.width = 224; this.mid.height = 128; this.midx = this.mid.getContext('2d');
    this.hasFilter = 'filter' in this.midx;
    this.mask = document.createElement('canvas'); this.mctx = this.mask.getContext('2d');
    this.resize(); addEventListener('resize', () => this.resize());
  }

  async init() { try { await document.fonts.load(this.o.font(100)); } catch { /* respaldo */ } this.layout(); this.ready = true; this.keepAlive(); }

  setActive(on) {
    if (on === this.on) return; this.on = on;
    this.scenes.forEach((s, i) => vids(s).forEach(v => { if (on && !this.paused && i === this.idx) v.play().catch(() => {}); else v.pause(); }));
  }
  setPaused(p) { this.paused = p; vids(this.scenes[this.idx]).forEach(v => p ? v.pause() : (this.on && v.play().catch(() => {}))); }

  resize() {
    const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight;
    this.W = w; this.H = h;
    for (const c of [this.cv, this.layer, this.mask]) { c.width = Math.round(w * this.dpr); c.height = Math.round(h * this.dpr); }
    this.tiny.height = Math.max(8, Math.round(56 * h / w)) || 32; this.mid.height = this.tiny.height * 4;
    this.maskKey = null;
    if (this.ready) this.layout();
  }

  applyFont(c) {
    c.font = this.o.font(this.fs); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    if ('fontStretch' in c && this.o.stretch) c.fontStretch = this.o.stretch;
    if ('letterSpacing' in c) c.letterSpacing = this.lines.length > 1 ? '0px' : (this.o.tracking || '0px');
  }

  layout() {
    const c = this.ctx, { W, H } = this, o = this.o;
    const stack = o.stack && W / H < .8;
    const letters = stack ? o.text.split('') : [o.text];
    this.lines = letters.map(t => ({ text: t }));
    this.fs = 100; this.applyFont(c);
    const widths = letters.map(l => c.measureText(l).width / 100);
    const capA = (c.measureText(o.text[0]).actualBoundingBoxAscent || 72) / 100;
    const fs = stack ? Math.min(H * (o.stackH || .2), W * .66 / Math.max(...widths)) : Math.min(W * (o.wFrac || .86) / widths[0], H * (o.hFrac || .56) / capA);
    const lineH = capA * fs * 1.12, blockH = lineH * (letters.length - 1) + capA * fs;
    const cy = H * (stack ? (o.stackCy || .36) : (o.cy || .42)), top = cy - blockH / 2;
    this.lines.forEach((l, i) => { l.x = W / 2; l.y = top + capA * fs + i * lineH; });
    this.fs = fs; this.capA = capA; this.stack = stack; this.applyFont(c);
    const first = this.lines[0], fullW = c.measureText(first.text).width, iW = c.measureText(o.text[0]).width;
    this.focus = { x: first.x - fullW / 2 + iW / 2, y: first.y - capA * fs / 2 };
    this.box = { top, bottom: top + blockH };
    this.maxScale = Math.max(W * 1.25 / (iW * .62), H * 1.25 / (capA * fs), 4);
    this.maskKey = null;
  }

  /* escena viva en el lienzo de capa (resolución completa) */
  drawScene(c, p) {
    const { W, H } = this, s = this.scenes[this.idx], t = this.st;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.fillStyle = '#0b0930'; c.fillRect(0, 0, W, H);
    const mx = S.mx - .5, my = S.my - .5;
    if (s.type === 'parallax') {
      if (ok(s.plateImg)) {
        const k = Math.max(W / s.plateImg.naturalWidth, H / s.plateImg.naturalHeight) * (1.16 + p * .05 + Math.sin(t * .07) * .015);
        const dw = s.plateImg.naturalWidth * k, dh = s.plateImg.naturalHeight * k;
        c.drawImage(s.plateImg, (W - dw) / 2 - mx * 18 + Math.sin(t * .05) * 10, (H - dh) / 2 + my * 10, dw, dh);
      }
      // velo índigo sobre el fondo: Ximena queda como protagonista
      c.fillStyle = 'rgba(34,24,120,.42)'; c.fillRect(0, 0, W, H);
      // niebla lejana
      this.fog(c, t, .18);
      if (ok(s.cutImg)) {
        const ih = s.cutImg.naturalHeight, iw = s.cutImg.naturalWidth;
        const hgt = H * (this.stack ? (s.hM || 1.02) : (s.hD || 1.12)) * (1 + p * .1 + Math.sin(t * .11) * .012);
        const wid = hgt * iw / ih;
        const cx = W * (this.stack ? (s.xM ?? .5) : (s.xD ?? .56)) - mx * 46 + Math.sin(t * .09) * 6;
        const top = H * (this.stack ? (s.yM ?? .02) : (s.yD ?? -.02)) - my * 18 + Math.sin(t * .13) * 4;
        c.drawImage(s.cutImg, cx - wid * (s.anchor ?? .55), top, wid, hgt);
      }
      // niebla cercana + barrido de luz espectral (la luz que la atraviesa)
      this.fog(c, t + 40, .12);
      const sweep = ((t * .06) % 1.6) - .3;
      const g = c.createLinearGradient(W * (sweep - .25), 0, W * (sweep + .25), H);
      g.addColorStop(0, 'rgba(0,0,0,0)'); SPEC.forEach((col, i) => g.addColorStop(.3 + i * .05, col + '33')); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    } else {
      const frame = (v, img) => v && v.readyState >= 2 && v.videoWidth ? { el: v, w: v.videoWidth, h: v.videoHeight } : ok(img) ? { el: img, w: img.naturalWidth, h: img.naturalHeight } : null;
      const put = (f, z, fx, fy, a) => {
        if (!f) return;
        const k = Math.max(W / f.w, H / f.h) * z * (1.04 + Math.min(t, 60) * .0008), dw = f.w * k, dh = f.h * k;
        const ox = Math.min(0, Math.max(W - dw, W / 2 - dw * fx)), oy = Math.min(0, Math.max(H - dh, H / 2 - dh * fy));
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.globalAlpha = a; c.drawImage(f.el, ox - mx * 14, oy + my * 10, dw, dh); c.globalAlpha = 1;
      };
      const live = s.live && s.stream.readyState >= 2;
      if (live && s.mix < 1) s.mix = Math.min(1, s.mix + .02);
      if (!live || s.mix < 1) { c.fillStyle = '#05041a'; c.fillRect(0, 0, W, H); put(frame(s.v, s.img), s.z || 1, s.fx ?? .5, s.fy ?? .5, 1); }
      if (live) put(frame(s.stream), s.sz || 1, s.sfx ?? .5, s.sfy ?? .5, s.mix);
      if (live && s.mix >= 1 && !s.v.paused) s.v.pause();
    }
  }

  /* el video de las letras siempre en loop: si el navegador lo pausa, termina o se
     atasca (red), se recupera solo */
  keepAlive() {
    if (this._ka) return;
    this._ka = setInterval(() => {
      if (!this.on || this.paused || document.hidden) return;
      const s = this.scenes[this.idx]; if (!s) return;
      vids(s).forEach(v => {
        if (v.ended) { try { v.currentTime = 0; } catch { /* */ } }
        if (v.paused) v.play().catch(() => {});
        const ct = v.currentTime;
        if (v === s.stream && !v.paused) {
          if (ct === v._lastT) { v._stuck = (v._stuck || 0) + 1; if (v._stuck > 3 && s.hlsObj) { v._stuck = 0; try { s.hlsObj.recoverMediaError(); v.currentTime = Math.max(0, ct + .05); v.play().catch(() => {}); } catch { /* */ } } }
          else v._stuck = 0;
          v._lastT = ct;
        }
      });
    }, 1500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.on && !this.paused) vids(this.scenes[this.idx]).forEach(v => v.play().catch(() => {})); });
  }

  fog(c, t, a) {
    const { W, H } = this;
    for (let i = 0; i < 3; i++) {
      const x = W * (.2 + .3 * i + .1 * Math.sin(t * .05 + i * 2)), y = H * (.75 + .1 * Math.cos(t * .04 + i)), r = Math.max(W, H) * (.45 + .1 * i);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(185,177,255,${a})`); g.addColorStop(1, 'rgba(185,177,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
  }

  draw(dt, p) {
    if (!this.on || !this.ready) return;
    const { ctx, W, H, o } = this, n = this.scenes.length;
    if (!this.paused && !REDUCED) { this.t += dt; this.st += dt; }
    if (n > 1 && this.t > this.clipDur) { this.t = 0; const prev = this.scenes[this.idx]; vids(prev).forEach(v => v.pause()); this.idx = (this.idx + 1) % n; const nx = this.scenes[this.idx]; if (!this.paused) vids(nx).forEach(v => v.play().catch(() => {})); }
    const zoomT = o.zoom ? smooth(o.zoomFrom ?? .04, o.zoomTo ?? .78, p) : 0;
    const L = this.lctx;
    this.drawScene(L, p);
    // grado de color: índigo al inicio → color real al atravesar la letra
    const grade = o.grade === 'none' ? 0 : (1 - smooth(.2, .7, p)) * (o.gradeAmt ?? .45);
    if (grade > .01) { L.globalCompositeOperation = 'color'; L.fillStyle = `rgba(92,76,240,${grade})`; L.fillRect(0, 0, W, H); L.globalCompositeOperation = 'source-over'; }

    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.cv.width, this.cv.height);
    // ambiente: la escena desenfocada ilumina alrededor de las letras
    if (o.ambient) {
      const T = this.tctx; T.globalCompositeOperation = 'source-over'; T.drawImage(this.layer, 0, 0, this.tiny.width, this.tiny.height);
      const M = this.midx; M.imageSmoothingEnabled = true; M.imageSmoothingQuality = 'high';
      M.globalCompositeOperation = 'source-over'; M.clearRect(0, 0, this.mid.width, this.mid.height);
      if (this.hasFilter) M.filter = 'blur(3px)';
      M.drawImage(this.tiny, -8, -8, this.mid.width + 16, this.mid.height + 16);
      if (this.hasFilter) M.filter = 'none';
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.globalAlpha = (o.ambient ?? .5) * (1 - zoomT * .3);
      ctx.drawImage(this.mid, -this.cv.width * .06, -this.cv.height * .06, this.cv.width * 1.12, this.cv.height * 1.12); // sobrebarrido: sin bordes suaves visibles
      ctx.globalAlpha = 1;
      const g = ctx.createRadialGradient(this.cv.width / 2, this.cv.height * .45, 0, this.cv.width / 2, this.cv.height / 2, Math.max(this.cv.width, this.cv.height) * .7);
      const L = S.light || 0, bg = [5 + 238 * L, 4 + 235 * L, 26 + 204 * L].map(Math.round).join(',');
      g.addColorStop(0, `rgba(${bg},${(o.veil ?? .25) + L * .5})`); g.addColorStop(1, `rgba(${bg},${(o.veilEdge ?? .85) + L * .13})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, this.cv.width, this.cv.height);
    }
    // sin letras (letters: false): el video ocupa todo el hero, sin la máscara "IRB"
    if (o.letters === false) {
      ctx.drawImage(this.layer, 0, 0);
      const cw = this.cv.width, ch = this.cv.height, L = S.light || 0;
      const bg = [5 + 238 * L, 4 + 235 * L, 26 + 204 * L].map(Math.round).join(',');
      // velo para que el titular y los botones se lean sobre el video (más denso abajo, donde va el texto)
      const v = ctx.createLinearGradient(0, 0, 0, ch), k = 1 - smooth(.3, .7, p) * .7;
      v.addColorStop(0, `rgba(${bg},${(.45 + L * .2) * k})`); v.addColorStop(.35, `rgba(${bg},${(.12 + L * .2) * k})`);
      v.addColorStop(.62, `rgba(${bg},${(.35 + L * .25) * k})`); v.addColorStop(1, `rgba(${bg},${(.88 + L * .1) * k})`);
      ctx.fillStyle = v; ctx.fillRect(0, 0, cw, ch);
      return;
    }
    const scale = o.zoom ? Math.exp(Math.log(this.maxScale) * Math.pow(zoomT, 2.1)) : (o.scaleAt ? o.scaleAt(p) : 1);
    const masked = !(o.zoom && zoomT >= .999), F = this.focus;
    if (masked) {
      const key = scale.toFixed(4) + '|' + this.cv.width;
      if (key !== this.maskKey) {
        this.maskKey = key; const m = this.mctx;
        m.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); m.clearRect(0, 0, W, H);
        m.translate(F.x, F.y); m.scale(scale, scale); m.translate(-F.x, -F.y);
        this.applyFont(m); m.fillStyle = '#000'; this.lines.forEach(l => m.fillText(l.text, l.x, l.y));
      }
      L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'destination-in'; L.drawImage(this.mask, 0, 0); L.globalCompositeOperation = 'source-over';
    }
    ctx.drawImage(this.layer, 0, 0);
    // borde de luz espectral que sigue al cursor
    const edge = (1 - zoomT) * (o.edge ?? 1);
    if (masked && edge > .02) {
      ctx.save(); ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.translate(F.x, F.y); ctx.scale(scale, scale); ctx.translate(-F.x, -F.y); this.applyFont(ctx);
      const mx = S.mx * W, my = (1 - S.my) * H, rg = ctx.createRadialGradient(mx, my, 0, mx, my, Math.max(W, H) * .6);
      SPEC.forEach((c, i) => rg.addColorStop(i / 8, c)); rg.addColorStop(1, 'rgba(243,239,230,.4)');
      ctx.strokeStyle = rg; ctx.lineWidth = 1.6 / scale; ctx.globalAlpha = edge;
      this.lines.forEach(l => ctx.strokeText(l.text, l.x, l.y));
      ctx.restore();
    }
  }
}
