# IRB® · web (Next.js 16)

Export estático de `../prototipo` con metadatos SEO por página, JSON-LD, sitemap y 404.

```bash
npm install
npm run build      # sincroniza el prototipo y exporta a out/
npm run serve      # http://127.0.0.1:4321/v2/
```
- `app/IrbPage.tsx`: pinta el HTML pre-renderizado de cada página y carga el motor visual (defer, en orden).
- `app/layout.tsx`: `<head>` común (tema sin destellos, CSS, preconnect a VTurb), `robots` según `NEXT_PUBLIC_INDEXABLE`.
- `lib/site.ts`: URL, base path, JSON-LD.
- `scripts/sync-from-prototype.mjs`: regenera el prototipo y copia contenido/recursos. **No edites `public/` ni `content/`.**

Variables: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_BASE_PATH` (por defecto `/v2`), `NEXT_PUBLIC_INDEXABLE`.
