# IRB Ximena — sitio v2

Código fuente de la página publicada en [irbximena.com/v2](https://irbximena.com/v2).

- `prototipo/`: fuente visual (HTML/CSS/JS, contenido y medios públicos). Edita `prototipo/src/pages/`, CSS y JS; `python3 build.py` regenera las páginas HTML.
- `web/`: aplicación Next.js 16 que sincroniza el prototipo y exporta el sitio estático bajo `/v2`.

## Desarrollo

Requisitos: Node.js >=20.9 y Python 3.

```bash
cd web
npm ci
npm run dev
```

## Exportar

```bash
cd web
npm ci
npm run build
npm run check
```

El resultado generado queda en `web/out/` (no se versiona). `npm run build` ejecuta antes la sincronización desde `../prototipo`.

Los archivos privados de despliegue, credenciales, análisis internos y copias de respaldo del servidor no forman parte de este repositorio.

En servidores Linux con `glibc` antigua donde Next.js no carga SWC nativo, usa `npm run build -- --webpack`.
