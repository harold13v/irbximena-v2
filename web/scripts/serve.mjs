/* Servidor local para probar el export (imita la config de Nginx: /v2 → /v2/, /ruta → ruta.html). */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '/v2', OUT = join(process.cwd(), 'out'), PORT = +(process.env.PORT || 4321);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (BASE && p === BASE) { res.writeHead(301, { Location: BASE + '/' }); return res.end(); }
  // como Nginx: los enlaces *.html del prototipo (generados por JS) redirigen a la ruta limpia
  const m = p.match(/^(.*\/)(index|que-es-irb|escuela|tienda|sesiones|ximena|equipo|recursos)\.html$/);
  if (m) { const q = new URL(req.url, 'http://x').search; res.writeHead(301, { Location: m[1] + (m[2] === 'index' ? '' : m[2]) + q }); return res.end(); }
  if (BASE) { if (!p.startsWith(BASE + '/')) { res.writeHead(404); return res.end('fuera de ' + BASE); } p = p.slice(BASE.length); }
  let f = normalize(join(OUT, p)); if (!f.startsWith(OUT)) { res.writeHead(403); return res.end(); }
  for (const c of [f, f + '.html', join(f, 'index.html')]) if (existsSync(c) && statSync(c).isFile()) { f = c; break; }
  if (!existsSync(f) || !statSync(f).isFile()) { f = join(OUT, '404.html'); res.statusCode = 404; }
  res.setHeader('Content-Type', TYPES[extname(f)] || 'application/octet-stream');
  createReadStream(f).pipe(res);
}).listen(PORT, () => console.log(`IRB® → http://127.0.0.1:${PORT}${BASE}/`));
