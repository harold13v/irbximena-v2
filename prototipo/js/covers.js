/* ==========================================================================
   Portadas generativas — cada producto tiene su propio arte, único y estable
   (semilla = id del producto), con un motivo por categoría:
   · Talleres: anillos concéntricos (un proceso que se expande)
   · Meditaciones: orbe de luz con rayos (frecuencia que se eleva)
   · Música: surcos de vinilo + onda (vibración)
   · Conferencias: haz de luz sobre escenario (voz que ilumina)
   · Gratis: semillas que brotan · Libro: portada real
   Se dibujan una vez (no consumen recursos al hacer scroll).
   ========================================================================== */
const SPEC = ['#7A6CF0', '#E2574E', '#FF4A3D', '#FFD141', '#8BD336', '#3D8BFF', '#A35BD9', '#F196CE'];
const BASE = { talleres: '#E2574E', meditaciones: '#7A6CF0', musica: '#3D8BFF', conferencias: '#FFD141', libro: '#F196CE', gratis: '#8BD336' };
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

/* color de cada intención (el mismo del buscador de la tienda) */
const ICOL = { miedo: '#7A6CF0', riqueza: '#FFD141', amor: '#F196CE', conciencia: '#A35BD9', salud: '#8BD336', meditar: '#3D8BFF', proposito: '#E2574E' };

/* MOTIVOS por intención: cada producto lleva el símbolo de lo que transforma */
const MOTIF = {
  // miedo → un círculo que se agrieta y deja salir la luz
  miedo(c, x, y, R, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.18, rgba(col, .7)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 6.283); c.fill();
    c.strokeStyle = rgba('#ffffff', .85); c.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) { let a = r() * 6.283, px = x, py = y; c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 5; k++) { a += (r() - .5) * .9; const l = R * (.12 + r() * .16); px += Math.cos(a) * l; py += Math.sin(a) * l; c.lineTo(px, py); } c.stroke(); }
    c.strokeStyle = rgba(col, .6); c.lineWidth = 2; c.setLineDash([R * .35, R * .12]); c.beginPath(); c.arc(x, y, R * .82, r() * 6, r() * 6 + 5.6); c.stroke(); c.setLineDash([]);
  },
  // riqueza → flor de la vida dorada que irradia
  riqueza(c, x, y, R, r, col) {
    for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; c.strokeStyle = rgba(col, .12 + (i % 4 === 0) * .25); c.lineWidth = 1; c.beginPath(); c.moveTo(x + Math.cos(a) * R * .5, y + Math.sin(a) * R * .5); c.lineTo(x + Math.cos(a) * R * 1.25, y + Math.sin(a) * R * 1.25); c.stroke(); }
    const rr = R * .3; c.strokeStyle = rgba(col, .9); c.lineWidth = 1.3;
    const pts = [[0, 0]]; for (let i = 0; i < 6; i++) pts.push([Math.cos(i * 1.0472) * rr, Math.sin(i * 1.0472) * rr]);
    for (let i = 0; i < 6; i++) pts.push([Math.cos(i * 1.0472 + .5236) * rr * 1.732, Math.sin(i * 1.0472 + .5236) * rr * 1.732]);
    pts.forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + dy, rr, 0, 6.283); c.stroke(); });
    c.strokeStyle = rgba(col, .5); c.beginPath(); c.arc(x, y, rr * 2.05, 0, 6.283); c.stroke();
    const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, 6.283); c.fill();
  },
  // amor → dos círculos que se encuentran (vesica piscis) y el corazón de luz en su centro
  amor(c, x, y, R, r, col) {
    const d = R * (.28 + r() * .06);
    for (const s of [-1, 1]) { const g = c.createRadialGradient(x + s * d, y, 0, x + s * d, y, R * .62); g.addColorStop(0, rgba(col, .25)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x + s * d, y, R * .62, 0, 6.283); c.fill();
      c.strokeStyle = rgba(s < 0 ? col : '#ffffff', .8); c.lineWidth = 1.4; c.beginPath(); c.arc(x + s * d, y, R * .62, 0, 6.283); c.stroke(); }
    const hs = R * .2; c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(x, y + hs * .9);
    c.bezierCurveTo(x - hs * 1.6, y - hs * .2, x - hs * .6, y - hs * 1.3, x, y - hs * .45); c.bezierCurveTo(x + hs * .6, y - hs * 1.3, x + hs * 1.6, y - hs * .2, x, y + hs * .9); c.fill();
  },
  // conciencia → el ojo: almendra, iris de anillos y la pineal encendida
  conciencia(c, x, y, R, r, col) {
    const w = R * 1.05, h = R * .55; c.strokeStyle = rgba('#ffffff', .85); c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - h * 1.6, x + w, y); c.quadraticCurveTo(x, y + h * 1.6, x - w, y); c.stroke();
    for (let i = 0; i < 9; i++) { c.strokeStyle = rgba(i % 2 ? col : '#ffffff', .25 + i * .06); c.beginPath(); c.arc(x, y, h * (.15 + i * .1), 0, 6.283); c.stroke(); }
    const g = c.createRadialGradient(x, y, 0, x, y, h * .5); g.addColorStop(0, '#fff'); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, h * .5, 0, 6.283); c.fill();
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; c.strokeStyle = rgba(col, .25); c.beginPath(); c.moveTo(x + Math.cos(a) * w * 1.08, y + Math.sin(a) * w * 1.08); c.lineTo(x + Math.cos(a) * w * 1.2, y + Math.sin(a) * w * 1.2); c.stroke(); }
  },
  // salud → una flor que se abre (pétalos de luz)
  salud(c, x, y, R, r, col) {
    const n = 8 + Math.floor(r() * 5), rot = r() * 6;
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
      const a = rot + i / n * 6.283 + k * Math.PI / n, L = R * (k ? .62 : .9);
      c.save(); c.translate(x, y); c.rotate(a);
      const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, rgba(col, k ? .5 : .25));
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .5, -L * .22, L, 0); c.quadraticCurveTo(L * .5, L * .22, 0, 0); c.fill(); c.restore();
    }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, R * .06, 0, 6.283); c.fill();
  },
  // meditar → ondas en el agua y una gota de luz
  meditar(c, x, y, R, r, col) {
    for (let i = 0; i < 9; i++) { c.strokeStyle = rgba(i % 3 ? col : '#ffffff', .75 - i * .07); c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, y + R * .35, R * (.15 + i * .13), R * (.05 + i * .042), 0, 0, 6.283); c.stroke(); }
    const g = c.createRadialGradient(x, y - R * .25, 0, x, y - R * .25, R * .3); g.addColorStop(0, '#fff'); g.addColorStop(.4, rgba(col, .7)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, y - R * .25, R * .3, 0, 6.283); c.fill();
  },
  // propósito → la espiral áurea que asciende
  proposito(c, x, y, R, r, col) {
    c.strokeStyle = rgba('#ffffff', .9); c.lineWidth = 1.6; c.beginPath();
    const turns = 3.2, rot = r() * 6;
    for (let t = 0; t <= 1; t += .004) { const a = rot + t * turns * 6.283, rr = R * .04 * Math.exp(t * 3.2); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; t ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
    for (let i = 1; i < 6; i++) { c.strokeStyle = rgba(col, .2 + i * .08); c.lineWidth = 1; c.beginPath(); c.arc(x, y, R * .04 * Math.exp(i * .64), 0, 6.283); c.stroke(); }
    const g = c.createRadialGradient(x, y, 0, x, y, R * .18); g.addColorStop(0, '#fff'); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * .18, 0, 6.283); c.fill();
  }
};

export function drawCover(cv, p, { w, h, dpr = Math.min(devicePixelRatio || 1, 2), mini = false } = {}) {
  w = w || cv.clientWidth || 300; h = h || cv.clientHeight || 360;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  // portada real del diseñador: se recorta para llenar el lienzo (object-fit: cover)
  if (p.cover) {
    const im = new Image(); im.decoding = 'async'; im.src = p.cover;
    const put = () => { const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k; c.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh); };
    if (im.complete && im.naturalWidth) put(); else im.onload = put;
    return;
  }
  const r = rng(hash(p.id)), base = BASE[p.cat], tag = p.tags[0], col = ICOL[tag] || base;
  // fondo: noche índigo con la luz de la intención
  const g = c.createLinearGradient(0, 0, w * .4, h);
  g.addColorStop(0, '#15104a'); g.addColorStop(1, '#06051c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const gx = w * (.25 + r() * .5), gy = h * (.25 + r() * .3);
  const glow = c.createRadialGradient(gx, gy, 0, w * .5, h * .45, Math.max(w, h) * .85);
  glow.addColorStop(0, rgba(col, .5)); glow.addColorStop(.45, rgba(base, .16)); glow.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = glow; c.fillRect(0, 0, w, h);
  const cx = w * .5, cy = h * (p.cat === 'conferencias' ? .46 : .4), R = Math.min(w, h) * .3;
  c.globalCompositeOperation = 'lighter';
  // tratamiento por formato (el "objeto")
  if (p.cat === 'musica') { for (let i = 0; i < 30; i++) { c.strokeStyle = rgba(i % 6 ? '#ffffff' : base, i % 6 ? .05 : .32); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R * (.9 + i * .03), 0, 6.283); c.stroke(); } }
  if (p.cat === 'conferencias') {
    const bg = c.createLinearGradient(cx, 0, cx, h * .82); bg.addColorStop(0, rgba('#ffffff', .5)); bg.addColorStop(.35, rgba(base, .25)); bg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = bg; c.beginPath(); c.moveTo(cx - 6, 0); c.lineTo(cx + 6, 0); c.lineTo(cx + R * 1.5, h * .8); c.lineTo(cx - R * 1.5, h * .8); c.closePath(); c.fill();
    c.strokeStyle = rgba(base, .6); c.lineWidth = 1.2; c.beginPath(); c.ellipse(cx, h * .8, R * 1.5, R * .2, 0, 0, 6.283); c.stroke();
  }
  if (p.cat === 'meditaciones') { const hg = c.createRadialGradient(cx, cy, R * .4, cx, cy, R * 1.6); hg.addColorStop(0, rgba(col, .18)); hg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = hg; c.beginPath(); c.arc(cx, cy, R * 1.6, 0, 6.283); c.fill(); }
  if (p.cat === 'gratis') { for (let i = 0; i < 60; i++) { c.fillStyle = rgba(SPEC[i % 8], .2 + r() * .4); c.beginPath(); c.arc(r() * w, h * (.62 + r() * .3), .8 + r() * 1.6, 0, 6.283); c.fill(); } }
  (MOTIF[tag] || MOTIF.conciencia)(c, cx, cy, R, r, col);
  // segundo símbolo, tenue, si el producto toca dos áreas
  if (p.tags[1] && MOTIF[p.tags[1]] && !mini) { c.globalAlpha = .28; MOTIF[p.tags[1]](c, cx + R * 1.05, cy - R * .9, R * .32, r, ICOL[p.tags[1]]); c.globalAlpha = 1; }
  c.globalCompositeOperation = 'source-over';
  if (!mini) {
    // talleres: marco de "programa" con líneas guía; todos: N° y sello IRB®
    if (p.cat === 'talleres') { c.strokeStyle = rgba('#ffffff', .14); c.lineWidth = 1; c.strokeRect(10.5, 10.5, w - 21, h - 21); c.beginPath(); c.moveTo(10, h * .74); c.lineTo(w - 10, h * .74); c.stroke(); }
    c.fillStyle = rgba('#ffffff', .55); c.font = '500 10px "Geist Mono", monospace'; c.textAlign = 'right';
    c.save(); c.translate(w - 16, h * .42); c.rotate(-Math.PI / 2); c.textAlign = 'center';
    c.fillText(`IRB® · N° ${String(p._n || 1).padStart(2, '0')}`, 0, 0); c.restore(); c.textAlign = 'left';
  }
  // grano fino
  for (let i = 0; i < w * h / 80; i++) { c.fillStyle = `rgba(255,255,255,${r() * .05})`; c.fillRect(r() * w, r() * h, 1, 1); }
}

/* tarjeta de producto (HTML) reutilizable en tienda, home y recursos.
   Lo que la investigación pide en cada tarjeta: precio siempre visible, formato,
   área de transformación, duración cuando existe, y un camino directo a comprar. */
const ICON = {
  talleres: '<path d="M4 6h16v10H4z"/><path d="M8 20h8M12 16v4"/>',
  meditaciones: '<circle cx="12" cy="7" r="3"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/><path d="M3 15c2 1 4 1 6 0M15 15c2 1 4 1 6 0"/>',
  musica: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>',
  conferencias: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  libro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  gratis: '<path d="M20 12v8H4v-8M2 8h20v4H2zM12 22V8M12 8S10 3 7.5 4 9 8 12 8zm0 0s2-5 4.5-4S15 8 12 8z"/>'
};
export const icon = cat => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[cat] || ''}</svg>`;
export const cardHTML = (p, { catName, money, inCart, url, formato, meta, intent }) => `
  <article class="pcard spot" data-id="${p.id}" style="--c:${BASE[p.cat]}">
    <div class="pcard__art" role="button" tabindex="0" aria-label="Ver detalles de ${p.n}">${p.cover ? `<img src="${p.cover}" alt="" loading="lazy">` : `<canvas data-cover="${p.id}"></canvas>`}
      <span class="pcard__cat">${icon(p.cat)}${formato}</span>${p.mes ? '<span class="pcard__mes">★ Del mes</span>' : ''}
      <span class="pcard__title">${p.n}</span><span class="pcard__peek">Ver detalles</span></div>
    <div class="pcard__body">${p.sub ? `<span class="pcard__sub">${p.sub}</span>` : ''}<p>${p.d}</p>
      <div class="pcard__chips"><span>${intent}</span>${meta ? `<span>${meta}</span>` : ''}</div></div>
    <div class="pcard__foot">
      <div class="pcard__price"><b>${money(p.p)}</b><small>Acceso inmediato</small></div>
      <div class="pcard__acts">
        <button class="pcard__add${inCart ? ' is-in' : ''}" data-add="${p.id}" aria-label="Guardar ${p.n} en tu selección" title="Guardar en tu selección">${inCart ? '✓' : '+'}</button>
        <a class="pcard__buy" data-buy="${p.id}" href="${url}" target="_blank" rel="noopener">${p.p === 0 ? 'Recibir' : 'Comprar'} <span>↗</span></a>
      </div></div>
  </article>`;
