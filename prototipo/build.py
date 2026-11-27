#!/usr/bin/env python3
"""IRB® v5 — genera las páginas HTML a partir de piezas comunes (src/pages/*.html).
Uso: python3 build.py   (y luego regenerar los bundles JS, ver README)."""
import os, html
ROOT = os.path.dirname(os.path.abspath(__file__))

PAGES = [
  dict(file='index.html', page='home', script='home', title='IRB® Indigo Ray Balancing — Escuela de evolución de la conciencia',
       desc='IRB® es una escuela de evolución de la conciencia fundada por Ximena Duque Valencia. Talleres, formación, sesiones y retiros para transformar el miedo en amor.'),
  dict(file='que-es-irb.html', page='que-es', title='¿Qué es IRB®? — Indigo Ray Balancing',
       desc='IRB® (Indigo Ray Balancing): 13 capas del ADN, 4 comandos, 4 pilares y una frecuencia para transformar el miedo en amor.'),
  dict(file='escuela.html', page='escuela', title='Escuela IRB® — Seminario, Gran Maestría y certificaciones',
       desc='Seminario de Iniciación online de 8 semanas, Gran Maestría IRB®, certificaciones en Activación de ADN, Sincronización Cuántica y Ergonética, y retiros.'),
  dict(file='tienda.html', page='tienda', title='Productos para tu evolución — Tienda IRB®',
       desc='Talleres online, meditaciones guiadas, música, conferencias, el libro IRB® y recursos gratuitos de Ximena Duque Valencia.'),
  dict(file='sesiones.html', page='sesiones', title='Sesiones personalizadas IRB® — online y presenciales',
       desc='Sesiones personalizadas IRB® online y presenciales en Bogotá: Armonía con tu vida, Activación de ADN, Sincronización Cuántica, Riqueza y más.'),
  dict(file='ximena.html', page='ximena', title='Ximena Duque Valencia — Fundadora de IRB®',
       desc='La historia de Ximena Duque Valencia: de ejecutiva en Pereira y Bogotá a canalizadora de Indigo Ray Balancing®, autora y conferencista TEDx.'),
  dict(file='equipo.html', page='equipo', title='Equipo y maestros certificados IRB®',
       desc='Nancy Beltrán, el equipo de facilitadores y el directorio de maestros certificados en IRB® en Colombia, México, Estados Unidos, Canadá, Perú, España, Francia y Argentina.'),
  dict(file='recursos.html', page='recursos', title='Recursos gratis, blog y podcast — IRB®',
       desc='Recursos gratuitos para tu evolución, artículos del blog de Ximena Duque Valencia y el podcast Frecuencia Índigo.'),
]

# El rayo índigo vive solo en estas páginas (narrativas). El resto: fondo estático, más limpio y ligero.
RAY_PAGES = {'home', 'que-es', 'ximena'}

NAV = [('home', 'index.html', 'Inicio'), ('que-es', 'que-es-irb.html', 'Qué es IRB®'), ('escuela', 'escuela.html', 'Escuela'),
       ('tienda', 'tienda.html', 'Tienda'), ('sesiones', 'sesiones.html', 'Sesiones'), ('ximena', 'ximena.html', 'Ximena'), ('equipo', 'equipo.html', 'Equipo')]
SPEC = ['#7A6CF0', '#E2574E', '#FF4A3D', '#FFD141', '#8BD336', '#3D8BFF', '#A35BD9', '#F196CE']

def head(p):
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#05041a">
<script>/* tema guardado antes del primer pintado (sin destellos) */try{{var t=localStorage.getItem('irb-theme');if(t==='light'){{document.documentElement.dataset.theme='light';document.querySelector('meta[name=theme-color]').setAttribute('content','#F3EFE6')}}}}catch(e){{}}</script>
<title>{html.escape(p['title'])}</title>
<meta name="description" content="{html.escape(p['desc'])}">
<meta property="og:title" content="{html.escape(p['title'])}"><meta property="og:description" content="{html.escape(p['desc'])}"><meta property="og:locale" content="es_CO">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%2305041a%27/%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%276%27 fill=%27%237A6CF0%27/%3E%3C/svg%3E">
<link rel="dns-prefetch" href="https://cdn.converteai.net"><link rel="preconnect" href="https://cdn.converteai.net" crossorigin>
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/irb.css">
<link rel="stylesheet" href="css/v4.css">
<link rel="stylesheet" href="css/v5.css">
<link rel="stylesheet" href="css/theme.css">
<link rel="stylesheet" href="css/v8.css">
</head>
<body class="{'is-loading' if p['page']=='home' else ''}" data-page="{p['page']}" data-ray="{1 if p['page'] in RAY_PAGES else 0}">
<a class="skip" href="#main">Saltar al contenido</a>
{'<canvas id="ray" aria-hidden="true"></canvas>' if p['page'] in RAY_PAGES else '<div class="bgfield" aria-hidden="true"></div>'}
<div class="grain" aria-hidden="true"></div>
<div class="progress" aria-hidden="true"></div>
<div class="cursor" aria-hidden="true"><span>Ver</span></div>
<div class="cursor-dot" aria-hidden="true"></div>
<div class="pt" id="pt" aria-hidden="true">{''.join(f'<i style="background:{c}"></i>' for c in SPEC)}</div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="specGrad" x1="0" y1="0" x2="1" y2="1">{''.join(f'<stop offset="{i/7:.3f}" stop-color="{c}"/>' for i,c in enumerate(SPEC))}</linearGradient>
</defs></svg>
'''

LOADER = '''<div class="loader" aria-hidden="true">
  <div class="loader__beam"></div><div class="loader__fan"></div>
  <div class="loader__word">La luz blanca contiene todos los colores.</div>
  <div class="loader__count">000</div>
</div>
'''

def nav(p):
    links = ''.join(f'<a href="{f}" data-nav="{k}">{t}</a>' for k, f, t in NAV[1:])
    return f'''<header class="nav" id="nav">
  <a class="nav__logo" href="index.html" aria-label="IRB® Ximena Duque Valencia — inicio"><img src="media/logo-white.png" alt="IRB® Ximena Duque Valencia" width="150" height="26"></a>
  <nav class="nav__links" aria-label="Principal">{links}</nav>
  <div class="nav__right">
    <button class="sound" id="soundBtn" aria-pressed="false" aria-label="Activar sonido ambiente"><span class="sound__bars"><i></i><i></i><i></i><i></i></span><span class="sound__txt">Sonido</span></button>
    <button class="themebtn" id="themeBtn" aria-pressed="false" aria-label="Cambiar a modo día"><svg viewBox="0 0 24 24" aria-hidden="true"><mask id="moonMask"><rect x="-10" y="-10" width="44" height="44" fill="#fff"/><circle class="bite" cx="17" cy="7" r="7" fill="#000"/></mask><g class="rays"><line x1="12" y1="1.5" x2="12" y2="3.8" transform="rotate(0 12 12)"/><line x1="12" y1="1.5" x2="12" y2="3.8" transform="rotate(45 12 12)"/><line x1="12" y1="1.5" x2="12" y2="3.8" transform="rotate(90 12 12)"/><line x1="12" y1="1.5" x2="12" y2="3.8" transform="rotate(135 12 12)"/><line x1="12" y1="1.5" x2="12" y2="3.8" transform="rotate(180 12 12)"/><line x1="12" y1="1.5" x2="12" y2="3.8" transform="rotate(225 12 12)"/><line x1="12" y1="1.5" x2="12" y2="3.8" transform="rotate(270 12 12)"/><line x1="12" y1="1.5" x2="12" y2="3.8" transform="rotate(315 12 12)"/></g><circle class="orb" cx="12" cy="12" r="6.2" mask="url(#moonMask)"/></svg></button>
    <button class="cartbtn" id="cartBtn" aria-label="Abrir tu selección"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 7h14l-1.2 12.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg><b data-cart-count>0</b></button>
    <a class="btn btn--solid nav__cta magnetic" href="index.html#regalo"><span class="btn-inner">Meditación gratuita</span></a>
    <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="menu" aria-label="Abrir menú"><i></i><i></i></button>
  </div>
</header>
'''

MENU = '''<nav class="menu" id="menu" aria-hidden="true" aria-label="Menú completo">
  <div class="menu__big">
    <a href="index.html" style="--c:#7A6CF0"><small>01</small>Inicio</a>
    <a href="que-es-irb.html" style="--c:#E2574E"><small>02</small>Qué es IRB®</a>
    <a href="escuela.html" style="--c:#FF4A3D"><small>03</small>Escuela</a>
    <a href="tienda.html" style="--c:#FFD141"><small>04</small>Tienda</a>
    <a href="sesiones.html" style="--c:#8BD336"><small>05</small>Sesiones</a>
    <a href="ximena.html" style="--c:#3D8BFF"><small>06</small>Ximena</a>
    <a href="equipo.html" style="--c:#A35BD9"><small>07</small>Equipo</a>
    <a href="recursos.html" style="--c:#F196CE"><small>08</small>Recursos</a>
  </div>
  <div class="menu__small">
    <div><h4>Escuela</h4><a href="escuela.html#seminario">Seminario de Iniciación</a><a href="escuela.html#maestria">Gran Maestría IRB®</a><a href="escuela.html#certificaciones">Certificaciones</a><a href="escuela.html#ergonetica">Ergonética</a><a href="escuela.html#retiro">Retiro IRB®</a></div>
    <div><h4>Tienda</h4><a href="tienda.html#talleres">Talleres online</a><a href="tienda.html#meditaciones">Meditaciones</a><a href="tienda.html#musica">Música</a><a href="tienda.html#conferencias">Conferencias</a><a href="tienda.html#libro">Libro IRB®</a><a href="tienda.html#gratis">Recursos gratis</a></div>
    <div><h4>Comunidad</h4><a href="equipo.html#maestros">Maestros certificados</a><a href="equipo.html#nancy">Nancy Beltrán</a><a href="https://pionerosdelcambio.com/" target="_blank" rel="noopener">Pioneros del Cambio ↗</a><a href="recursos.html#blog">Blog</a><a href="recursos.html#podcast">Podcast Frecuencia Índigo</a></div>
    <div><h4>Contacto</h4><a href="https://wa.me/573104283751" target="_blank" rel="noopener">Admisiones +57 310 428 3751</a><a href="https://wa.me/573208832967" target="_blank" rel="noopener">Soporte +57 320 883 2967</a><a href="https://www.instagram.com/ximenaduquevalencia/" target="_blank" rel="noopener">Instagram</a><a href="https://www.youtube.com/channel/UCMvLj7-kvys86EhZ4cZJ0DA" target="_blank" rel="noopener">YouTube</a></div>
  </div>
</nav>
'''

CART = '''<div class="cart" id="cart" aria-hidden="true" role="dialog" aria-label="Tu selección" data-lenis-prevent>
  <div class="cart__scrim" id="cartScrim"></div>
  <aside class="cart__panel">
    <div class="cart__top"><span class="eyebrow">Tu selección</span><button class="cart__close" id="cartClose" aria-label="Cerrar tu selección">×</button></div>
    <h3 class="cart__title">Tu selección</h3>
    <div class="cart__region"><span>Pago desde</span><button data-region="co">Colombia</button><button data-region="intl">Otro país</button></div>
    <ul class="cart__list" id="cartList"></ul>
    <div class="cart__foot"><div class="cart__total"><span>Total estimado</span><b id="cartTotal">—</b></div>
      <p class="cart__note">Cada producto se paga en su página segura (Hotmart o el sitio de IRB®). Tu selección se guarda solo en este navegador.</p>
      <a class="btn btn--solid" href="tienda.html"><span class="btn-inner">Seguir explorando <span class="arr">↗</span></span></a></div>
  </aside>
</div>
'''

FOOTER = '''<footer class="footer">
  <div class="footer__cols">
    <div class="footer__brand"><img src="media/logo-white.png" alt="IRB® Ximena Duque Valencia"><p>Escuela de evolución de la conciencia IRB® Indigo Ray Balancing. Eres un ser único y grandioso.</p>
      <div class="footer__social"><a href="https://www.instagram.com/ximenaduquevalencia/" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/XimenaDuqueV" target="_blank" rel="noopener">Facebook</a><a href="https://www.youtube.com/channel/UCMvLj7-kvys86EhZ4cZJ0DA" target="_blank" rel="noopener">YouTube</a><a href="https://open.spotify.com/show/2asM4q4OVV6xT19h9BjPSo" target="_blank" rel="noopener">Spotify</a></div></div>
    <div><h4>Escuela</h4><a href="escuela.html#seminario">Seminario de Iniciación</a><a href="escuela.html#maestria">Gran Maestría</a><a href="escuela.html#certificaciones">Certificaciones</a><a href="https://irbximena.com/pg/retiro/acceder/" target="_blank" rel="noopener">Retiro IRB® ↗</a></div>
    <div><h4>Tienda</h4><a href="tienda.html#talleres">Talleres online</a><a href="tienda.html#meditaciones">Meditaciones</a><a href="tienda.html#musica">Música</a><a href="tienda.html#conferencias">Conferencias</a><a href="tienda.html#libro">Libro IRB®</a></div>
    <div><h4>IRB®</h4><a href="que-es-irb.html">¿Qué es IRB®?</a><a href="ximena.html">Ximena Duque Valencia</a><a href="equipo.html">Equipo y maestros</a><a href="sesiones.html">Sesiones personalizadas</a><a href="recursos.html">Recursos y blog</a></div>
    <div><h4>Líneas oficiales</h4><a href="https://wa.me/573104283751" target="_blank" rel="noopener">Admisiones · +57 310 428 3751</a><a href="https://wa.me/573208832967" target="_blank" rel="noopener">Soporte · +57 320 883 2967</a><a href="https://wa.me/573202056007" target="_blank" rel="noopener">Facturación · +57 320 205 6007</a></div>
  </div>
  <div class="footer__legal"><span>Sede AKXUM: Calle 106 B # 23-17, Int. 203, Bogotá, Colombia</span>
    <span><a href="https://ximenaduquevalencia.com/politica-de-privacidad/" target="_blank" rel="noopener">Privacidad</a> · <a href="https://ximenaduquevalencia.com/politica-de-terminos-de-uso/" target="_blank" rel="noopener">Términos</a> · <a href="https://ximenaduquevalencia.com/politica-tratamiento-informacion/" target="_blank" rel="noopener">Tratamiento de datos</a> · <a href="https://ximenaduquevalencia.com/politica-de-cookies/" target="_blank" rel="noopener">Cookies</a></span>
    <span>© IRB® Ximena Duque Valencia · KORADI · Indigo Ray Balancing® es una metodología registrada</span></div>
</footer>
'''

def tail(p):
    dock = '<div class="dock" id="dock"><a href="index.html#regalo">Meditación gratis</a><a href="tienda.html">Tienda</a></div>' if p['page'] != 'home' else '<div class="dock" id="dock"><a href="#regalo">Meditación gratis</a><a href="#descubre">¿Por dónde empiezo?</a></div>'
    toast = '<div class="sound-toast" id="soundToast" role="dialog" aria-label="Sonido"><span>¿Vives la experiencia con sonido?</span><button class="yes" id="toastYes">Sí, activar</button><button id="toastNo">Ahora no</button></div>' if p['page'] == 'home' else ''
    return f'''{dock}
{toast}
<div class="modal" id="modal" role="dialog" aria-modal="true" aria-label="Video" data-lenis-prevent><div class="modal__box" id="modalBox"></div><button class="modal__close" id="modalClose" aria-label="Cerrar">×</button></div>
<script src="vendor/gsap.min.js"></script>
<script src="vendor/ScrollTrigger.min.js"></script>
<script src="vendor/lenis.min.js"></script>
<script src="js/{p.get('script','page')}.bundle.js"></script>
<script>
  /* Seguro: si algo impide arrancar, el loader nunca deja la página bloqueada */
  setTimeout(function () {{ if (!document.body.classList.contains('is-loading')) return; var l = document.querySelector('.loader'); if (l) l.remove(); document.body.classList.remove('is-loading'); }}, 6000);
</script>
</body>
</html>
'''

for p in PAGES:
    body = open(os.path.join(ROOT, 'src/pages', p['page'] + '.html'), encoding='utf-8').read()
    body = body.replace('<!--REELS-->', open(os.path.join(ROOT, 'src/partials_reels.html'), encoding='utf-8').read())
    if p['page'] != 'home': body = f'<main id="main">\n{body}\n</main>'
    out = head(p) + (LOADER if p['page'] == 'home' else '') + nav(p) + MENU + CART + body + '\n' + FOOTER + tail(p)
    open(os.path.join(ROOT, p['file']), 'w', encoding='utf-8').write(out)
    print('✓', p['file'])
