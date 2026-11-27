/* Verificación rápida del export: 8 páginas con título, descripción, canonical y scripts del motor. */
import { existsSync, readFileSync } from 'node:fs';
const pages = ['index', 'que-es-irb', 'escuela', 'tienda', 'sesiones', 'ximena', 'equipo', 'recursos'];
let bad = 0;
for (const p of pages) {
  const f = `out/${p}.html`; if (!existsSync(f)) { console.error('✗ falta', f); bad++; continue; }
  const h = readFileSync(f, 'utf8');
  const checks = { title: /<title>[^<]{10,}<\/title>/, description: /<meta name="description"/, canonical: /rel="canonical"/, motor: /bundle\.js" defer/, nav: /id="nav"/ };
  const miss = Object.entries(checks).filter(([, r]) => !r.test(h)).map(([k]) => k);
  console.log(miss.length ? `✗ ${p}: falta ${miss.join(', ')}` : `✓ ${p}`); bad += miss.length;
}
for (const f of ['out/sitemap.xml', 'out/robots.txt', 'out/404.html', 'out/media/galaxia.mp4', 'out/vendor/hls.light.min.js']) if (!existsSync(f)) { console.error('✗ falta', f); bad++; }
process.exit(bad ? 1 : 0);
