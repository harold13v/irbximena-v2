# IRB® v7 — sitio de 8 páginas, tema Noche/Día

Prototipo del nuevo sitio de IRB® (Ximena Duque Valencia), construido sobre el diseño v4 con todo el contenido de ximenaduquevalencia.com.

## Abrir
- Doble clic en `index.html` (funciona como archivo local), o
- `python3 -m http.server 8765` en esta carpeta y abrir http://127.0.0.1:8765

## Páginas
| Archivo | Qué es | Visual propio (y por qué) |
|---|---|---|
| `index.html` | Home v4 + estante de productos | — |
| `que-es-irb.html` | Qué es IRB® | Mandala de 13 anillos (las capas). "Cajita de los tesoros": se limpia el polvo de las creencias con el cursor o con el scroll |
| `escuela.html` | Seminario, Gran Maestría, certificaciones, retiro | 5 órbitas = 5 etapas de la ruta. Módulos que avanzan solos. Las 13 áreas se encienden en onda. Brasas en el retiro |
| `tienda.html` | Catálogo completo | Cielo que toma el color de la intención elegida. Ruta sugerida (entender → practicar → acompañar), búsqueda, filtros, orden, vista rápida, carrito |
| `sesiones.html` | 9 sesiones personalizadas | Pulso que se expande desde un centro (el uno a uno) |
| `ximena.html` | Biografía | Línea de vida horizontal fijada al scroll; la frase se ilumina mientras se lee |
| `equipo.html` | Nancy, facilitadores, directorio de maestros | Constelación: un punto por maestro, todos unidos al centro. Globo con los países |
| `recursos.html` | Gratis, podcast, blog | Ondas (lo que se escucha y se lee) |

## Estructura
- `src/pages/*.html`: contenido de cada página. `build.py` las une con nav, menú, carrito y footer comunes y genera los `.html` de la raíz.
- `js/data.js`: **todo el contenido editable** (productos, precios, enlaces de pago, sesiones, seminario, maestría, equipo, maestros, países, blog, líneas).
- `js/core.js`: núcleo común (rayo, scroll, cursor, menú, sonido, transiciones, carrito, videos VTurb).
- `js/ray.js`: el rayo índigo (solo en home, Qué es IRB® y Ximena: `RAY_PAGES` en `build.py`).
- `js/home.js` / `js/page.js`: lógica por página. `js/shop.js` + `js/covers.js`: tarjetas y portadas generativas (cada producto tiene un arte único y estable por categoría).
- `css/irb.css` + `css/v4.css` + `css/v5.css`.

## Regenerar después de editar
```
python3 build.py
esbuild js/home.js --bundle --format=iife --target=es2020 --minify --outfile=js/home.bundle.js
esbuild js/page.js --bundle --format=iife --target=es2020 --minify --outfile=js/page.bundle.js
```

## Carrito
Es una selección guardada en el navegador. Cada producto se paga en su enlace (Hotmart o página oficial), según la región elegida (Colombia / otros países). No hay checkout multiproducto.

## Publicación
La app Next.js está en `../web` y las instrucciones de servidor en `../PROMPT_SERVIDOR.md` (incluye los pendientes de contenido).

## Novedades v6
- Botón de tema (sol/luna) en la barra: modo Día "papel" en todas las páginas, con revelación circular y rayo que pasa de luz a acuarela. Se recuerda en el navegador.
- Hero: video de Ximena (VTurb) dentro de las letras IRB®, accesos directos a todo el sitio arriba y, al atravesar la "I", invitación a ver el video completo con sonido.
- Globo: rayos de luz continuos desde Bogotá. 8 puertas: recorrido más largo con un nodo de luz por puerta. Foto de la fundadora sin recortes.
- Tienda, Escuela y Sesiones rediseñadas con la investigación de conversión (`reports/Ventas digitales y tema claro.md`).

## Novedades v7
- Barra superior siempre visible; se quitó la fila de botones de colores del hero.
- Video VTurb en loop permanente dentro de las letras IRB, con fondo ~70 % más difuso en alta calidad.
- El rayo del primer borrador: fino e iridiscente; al bajar se parte en los 8 colores y lo ilumina todo; se apaga al llegar al video de Ximena.
- Vimeo eliminado: "Quién es Ximena" es el reproductor VTurb.
- El rayo de fondo solo en 3 páginas; el resto con fondo estático.
- Tienda, Escuela y Sesiones reescritas con la investigación de `../reports/`.
