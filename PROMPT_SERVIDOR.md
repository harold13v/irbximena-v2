# Prompt para el agente del servidor (Codex o Claude) — Publicar IRB® v8

Eres el ingeniero responsable de publicar el nuevo sitio de IRB® (Ximena Duque Valencia) en el servidor de la empresa. En ese servidor ya hay sitios en vivo (WordPress y las landings de `/pg/`). **No puedes romper nada de lo que ya funciona.** Trabaja con backups, prueba cada cambio antes de recargar el servidor web y reporta antes de cada paso irreversible.

Tu contraparte es Harold. Si algo de este documento no coincide con lo que encuentras en el servidor, detente y pregúntale.

---

## 0. Qué recibes y qué NO tienes que hacer

Harold te entrega `irb-final-v8.zip`:

```
irb-final/
├── prototipo/        Fuente de verdad: HTML + CSS + JS propio. Aquí se edita TODO.
│   ├── src/pages/*.html     contenido de cada página
│   ├── build.py             une las páginas con nav, menú, carrito y footer
│   ├── js/                  motor (rayo WebGL, GSAP, Lenis, Three.js), datos (data.js, config.js)
│   ├── css/                 irb.css → v4.css → v5.css → theme.css → v8.css (en ese orden)
│   ├── media/               videos, fotos, logos · media/drive/ = imágenes del Drive (ver su README)
│   ├── fonts/  vendor/
├── web/              App Next.js 16 YA HECHA que publica el prototipo como export estático
├── reports/          Investigación de marketing (no se publica)
└── PROMPT_SERVIDOR.md
```

**Importante — arquitectura cerrada, no la cambies:**
- La app Next.js **ya está construida**. Toma el `<body>` de cada página del prototipo, lo pre-renderiza a HTML estático con SEO completo (title, description, canonical, Open Graph, JSON-LD, sitemap, 404) y carga el motor visual como JS propio después de la hidratación.
- **No portes páginas a componentes React, no reescribas animaciones, no "mejores" el diseño, no cambies textos.** Cualquier versión anterior de estas instrucciones que pida portar a componentes queda anulada.
- En producción **no corre ningún proceso Node**: Nginx/Apache sirve archivos. Nada que se caiga, nada que reiniciar.

---

## 1. Requisitos del servidor (verifícalos y repórtalos ANTES de tocar nada)

| Herramienta | Versión | Para qué | Comando de verificación |
|---|---|---|---|
| Node.js | ≥ 20.9 (recomendado 22 LTS) | compilar | `node -v` |
| npm | ≥ 10 | dependencias | `npm -v` |
| Python 3 | ≥ 3.8 | `prototipo/build.py` | `python3 --version` |
| unzip, rsync | cualquiera | despliegue | `which unzip rsync` |
| Nginx **o** Apache | el que ya exista | servir los archivos | `nginx -v` / `apachectl -v` |

- Si falta Node, instálalo con `nvm` **en el usuario de despliegue**, sin tocar el Node del sistema si otra app lo usa.
- No hace falta PM2, Docker ni base de datos.
- Reporta también: panel (cPanel/Plesk/ninguno), usuario y grupo del servidor web, dónde vive el webroot de WordPress, si hay CDN o Cloudflare delante, y si hay plugins de caché o redirección en WordPress.

---

## 2. Antes de tocar nada

1. Confirma con Harold el **dominio final**: `irbximena.com/v2/` o `ximenaduquevalencia.com/v2/`. Reemplaza `DOMINIO` en todo este documento.
2. Confirma que `/v2` no existe hoy (ni página, ni slug de WordPress, ni redirección, ni carpeta): `curl -sI https://DOMINIO/v2/`.
3. Backup de la configuración del servidor web, con fecha:
   ```bash
   sudo cp -a /etc/nginx /root/backup-nginx-$(date +%F-%H%M)      # o /etc/apache2 / el .htaccess del webroot
   ```
4. **No toques** `/pg/` ni nada de WordPress (temas, plugins, `.htaccess` raíz salvo lo indicado en la sección 5B, `robots.txt`, sitemap).

---

## 3. Subir el proyecto

Harold sube el zip (o te lo deja en el servidor):
```bash
scp irb-final-v8.zip USUARIO@SERVIDOR:/tmp/
```

En el servidor, **fuera del webroot**:
```bash
sudo mkdir -p /var/www/irb-v2/{src,releases}
sudo chown -R $USER: /var/www/irb-v2
cd /var/www/irb-v2/src
unzip -q /tmp/irb-final-v8.zip            # crea /var/www/irb-v2/src/irb-final
```

---

## 4. Compilar

```bash
cd /var/www/irb-v2/src/irb-final/web
npm ci                                     # usa package-lock.json (si falla por versión de npm: npm install)
NEXT_PUBLIC_SITE_URL=https://DOMINIO \
NEXT_PUBLIC_BASE_PATH=/v2 \
NEXT_PUBLIC_INDEXABLE=false \
NEXT_TELEMETRY_DISABLED=1 \
npm run build
npm run check                              # debe marcar ✓ en las 8 páginas
```

`npm run build` hace solo tres cosas: (1) regenera el prototipo (`python3 build.py` + bundles con esbuild), (2) copia `css js media vendor fonts` del prototipo a `web/public/`, (3) exporta a `web/out/`.

Prueba local antes de publicar (imita la config de Nginx):
```bash
PORT=4321 npm run serve &                  # http://127.0.0.1:4321/v2/
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:4321/v2/tienda    # 200
kill %1
```

Variables de entorno:
| Variable | Valor ahora | Para qué |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://DOMINIO` | canonical, Open Graph, sitemap, JSON-LD |
| `NEXT_PUBLIC_BASE_PATH` | `/v2` | subcarpeta (vacío si algún día pasa a la raíz) |
| `NEXT_PUBLIC_INDEXABLE` | `false` | `noindex` mientras sea versión de prueba; `true` solo cuando Harold lo apruebe como home |

### Despliegue atómico (con vuelta atrás en un segundo)
```bash
R=/var/www/irb-v2/releases/$(date +%Y%m%d-%H%M)
cp -a /var/www/irb-v2/src/irb-final/web/out "$R"
ln -sfn "$R" /var/www/irb-v2/current       # el servidor web siempre apunta a "current"
sudo chown -R www-data: "$R"               # ajusta al usuario real del servidor web
```
**Vuelta atrás:** `ln -sfn /var/www/irb-v2/releases/<release-anterior> /var/www/irb-v2/current`. Conserva las últimas 5 releases.

---

## 5. Servir /v2 junto a lo que ya existe

### 5A. Nginx (dentro del `server {}` de DOMINIO, ANTES de las reglas de WordPress)
```nginx
# --- IRB v2 (export estático Next.js) ---
location = /v2 { return 301 /v2/; }
location = /v2/index.html { return 301 /v2/; }
# el JS genera algunos enlaces *.html: se redirigen a la ruta limpia (sin URLs duplicadas para SEO)
location ~ ^/v2/(que-es-irb|escuela|tienda|sesiones|ximena|equipo|recursos)\.html$ { return 301 /v2/$1$is_args$args; }
location ^~ /v2/ {
    alias /var/www/irb-v2/current/;
    # OJO: $uri.html va ANTES que $uri/ (Next crea carpetas con el mismo nombre que algunas páginas)
    try_files $uri $uri.html $uri/index.html =404;
    error_page 404 /v2/404.html;
    location ~* \.(?:js|css|woff2|mp4|webm|webp|png|jpg|jpeg|svg|ico)$ {
        expires 1y; add_header Cache-Control "public, immutable"; access_log off;
    }
    location ~* \.html$ { add_header Cache-Control "public, max-age=300"; }
}
```
```bash
sudo nginx -t && sudo systemctl reload nginx
```
Activa `gzip`/`brotli` para `text/html text/css application/javascript image/svg+xml` si no lo están.

### 5B. Apache / hosting compartido
Sube el contenido de `web/out/` a una carpeta física `/v2/` del webroot (WordPress no la reescribe si existe como directorio). En `/v2/.htaccess`:
```apache
DirectoryIndex index.html
Options -Indexes
RewriteEngine On
RewriteBase /v2/
RewriteRule ^index\.html$ /v2/ [R=301,L]
RewriteRule ^(que-es-irb|escuela|tienda|sesiones|ximena|equipo|recursos)\.html$ /v2/$1 [R=301,L,QSA]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME}.html -f
RewriteRule ^(.+?)/?$ $1.html [L]
ErrorDocument 404 /v2/404.html
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 5 minutes"
  ExpiresDefault "access plus 1 year"
</IfModule>
```

### 5C. Cachés y seguridad
- Excluye `/v2/*` de los plugins de caché y redirección de WordPress y, si hay Cloudflare, purga `/v2/*` tras cada despliegue.
- Si hay **Content-Security-Policy**, permite VTurb (videos): `scripts.converteai.net`, `cdn.converteai.net`, `images.converteai.net`, `license.vturb.com` en `script-src`, `connect-src`, `media-src`, `img-src`, y `blob:` en `media-src` y `worker-src` (streaming HLS). Además permite `pay.hotmart.com`, `payment.hotmart.com`, `wa.me` y `api.whatsapp.com` como destinos de enlaces (no requieren CSP, solo que nada los bloquee).

---

## 6. Verificación obligatoria (no entregues sin esto)

```bash
for u in "" tienda escuela sesiones ximena equipo recursos que-es-irb; do
  printf "%-12s " "/v2/$u"; curl -s -o /dev/null -w "%{http_code}\n" "https://DOMINIO/v2/$u"; done   # todas 200
curl -sI https://DOMINIO/v2            | grep -i location   # → /v2/
curl -sI https://DOMINIO/v2/tienda.html| grep -i location   # → /v2/tienda
curl -s  -o /dev/null -w "%{http_code}\n" https://DOMINIO/v2/no-existe     # 404
curl -s https://DOMINIO/v2/tienda | grep -o '<meta name="robots"[^>]*>'     # noindex, nofollow
curl -sI https://DOMINIO/                                                   # WordPress sigue igual
curl -sI https://DOMINIO/pg/                                                # las landings siguen igual
```

Prueba en navegador (escritorio 1440×900 y móvil 390×844), página por página, comparando con el prototipo abierto en local (`cd prototipo && python3 -m http.server`): deben ser idénticas.

Checklist funcional:
- [ ] **Home:** las letras IRB muestran el video en loop (mudo, sin pausarse); el rayo de fondo es el original; al bajar se atraviesa la "I" y llega la sección del video de Ximena; ▶ abre el reproductor VTurb con sonido.
- [ ] **Barra superior:** visible al cargar, se oculta al bajar, reaparece al subir; nunca queda oculta con el menú o el carrito abiertos.
- [ ] El rayo de fondo solo aparece en Inicio, Qué es IRB® y Ximena; las demás páginas tienen fondo estático.
- [ ] **Tienda:** filtros, búsqueda, orden, intenciones (ruta sugerida), vista rápida (`/v2/tienda#t-tiempo`), carrito guardado al recargar, región Colombia/otro país cambia los enlaces de pago.
- [ ] **Escuela:** subnavegación por anclas, módulos del Seminario, barra fija "Seminario de Iniciación".
- [ ] **Sesiones:** buscador de 3 preguntas deja el mensaje de WhatsApp escrito.
- [ ] Imágenes del Drive (`/v2/media/drive/*.webp`) cargan en todas las páginas.
- [ ] Modo Día/Noche: el botón sol/luna cambia el tema, se recuerda al recargar y todo se lee bien en ambos.
- [ ] Teclado: Escape cierra menú, carrito, modal y vista rápida. `prefers-reduced-motion` desactiva animaciones.
- [ ] **Cero errores en consola** en todas las páginas.
- [ ] Lighthouse móvil por página: LCP ≤ 2,5 s, CLS ≤ 0,1. Reporta los números (móvil y escritorio).
- [ ] Prueba real en iPhone Safari (también en bajo consumo), Android Chrome, y Chrome/Safari/Firefox de escritorio.

---

## 7. Integraciones (pregunta a Harold antes de cada una)

### 7.1 Formularios → ActiveCampaign
Hoy son demostración y no envían nada: diagnóstico (`#descubre`) y meditación gratuita (`#giftForm`). El de WhatsApp ya funciona.
- Como el sitio es estático, envía a un **endpoint del mismo dominio**: una ruta REST mínima de WordPress (`register_rest_route`, con nonce y honeypot) o un PHP aislado fuera de WordPress, que reenvíe a ActiveCampaign con la API key **guardada en el servidor, nunca en el JS**.
- Datos: nombre, email, puerta recomendada, respuestas del quiz, UTMs de la URL. Pide a Harold la lista y las etiquetas de ActiveCampaign a usar.
- Casilla de consentimiento **separada y obligatoria**, con enlace a la política de tratamiento de datos (Ley 1581 de 2012).
- Reemplaza los mensajes de demostración por confirmaciones reales y estados de error. Rate limit por IP.
- El JS de los formularios está en `prototipo/js/home.js` (busca `giftForm` y `descubre`). Edita ahí y recompila.

### 7.2 Analítica
- Reutiliza el GTM/GA4 de WordPress (mismo contenedor). Agrégalo en `web/app/layout.tsx` con carga diferida (después de la interacción o `requestIdleCallback`).
- Eventos: `cta_click` (id), `quiz_complete` (puerta), `lead_submit`, `video_play` (vturb), `add_to_cart`, `begin_checkout` (clic hacia Hotmart), `sound_on`, `theme_toggle`.
- UTMs en los enlaces de pago: `utm_source=web-v2&utm_medium=<pagina>&utm_content=<id-producto>` (centraliza en `productUrl()` de `prototipo/js/core.js`).

### 7.3 Imagen para compartir
Genera una imagen Open Graph 1200×630 (fotograma del hero con el logo), guárdala como `prototipo/media/og.jpg` y cámbiala en `web/app/page.tsx` y `web/app/[slug]/page.tsx` (hoy usan `media/ximena-founder.webp`).

---

## 8. Cómo se actualiza el sitio en el futuro (déjalo documentado para Harold)

1. Editar en `prototipo/`:
   - Precios, productos, enlaces de pago, sesiones, maestros → `js/data.js` (las portadas reales se asignan en el objeto `COVERS` al final del archivo).
   - Textos de cada página → `src/pages/<pagina>.html`.
   - Menú, footer, carrito → `build.py`.
   - Estilos → `css/v8.css` (es la última capa: manda sobre todo).
   - Imágenes nuevas → WebP, calidad 80, en `media/drive/`.
2. `cd web && npm run build && npm run check`.
3. Desplegar con el bloque de la sección 4 (nueva release + symlink).

**Nunca edites `web/public/`, `web/content/` ni `web/out/`**: se regeneran en cada build.

---

## 9. Contenido pendiente — NO lo inventes, pregunta a Harold
- **Autorización de uso de imagen** de las personas en las fotos de retiros y viajes (`media/drive/`). Si alguna no está autorizada, quita esa foto de `src/pages/*.html` antes de publicar.
- **Precios definitivos**, idealmente en pesos colombianos con USD de referencia, y los ~9 productos que faltan del catálogo.
- **38 portadas de productos** que aún usan arte generativo: el diseñador debe entregarlas en 600×600 px.
- Validar los **compromisos publicados** en Escuela (`#compromiso`): información por escrito antes de pagar, fechas reales, admisión sin presión, certificación propia (no título oficial ni aval del Ministerio). Si alguno no se cumple hoy, se cambia el texto.
- Política de reembolso del Seminario y la Gran Maestría, y de reprogramación de Sesiones.
- "18 países" (home) vs. 8 países en el directorio de maestros: una sola cifra en todo el sitio.
- Nombres oficiales de las 13 capas, firma SVG de Ximena, fotos del equipo y de Nancy Beltrán, licencia de `galaxia.mp4`.
- Validación legal del aviso "no sustituye atención médica o psicológica" y del derecho de retracto en productos digitales.

---

## 10. Entregable
Reporta a Harold:
1. `https://DOMINIO/v2/` funcionando con sus 8 rutas.
2. Requisitos encontrados en el servidor (sección 1) y lo que instalaste.
3. Configuración aplicada con **diff** (Nginx/Apache) y ruta del backup.
4. Resultado de la verificación (sección 6): códigos HTTP, checklist, Lighthouse móvil y escritorio por página, capturas comparativas prototipo vs. producción.
5. Cómo volver atrás (release anterior) y cómo actualizar (sección 8).
6. Pendientes de contenido que siguen abiertos.
