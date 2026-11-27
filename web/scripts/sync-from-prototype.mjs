/* ==========================================================================
   Sincroniza el prototipo (fuente de verdad visual) con la app Next.js.
   1. Regenera el prototipo: python3 build.py + bundles con esbuild.
   2. Copia los recursos (css, js, media, vendor, fonts) a public/.
   3. Extrae de cada página su <body> (atributos + contenido) a content/*.json.
   Uso: npm run sync   (lo ejecutan solos `npm run dev` y `npm run build`).
   Variable opcional: IRB_PROTOTYPE=/ruta/al/prototipo
   ========================================================================== */
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PROTO = resolve(process.env.IRB_PROTOTYPE || join(ROOT, '..', 'prototipo'));
const fail = m => { console.error('✗ sync:', m); process.exit(1); };
if (!existsSync(join(PROTO, 'build.py'))) fail(`no encuentro el prototipo en ${PROTO}`);

// 1 · regenerar el prototipo
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
try { run('python3 build.py', PROTO); } catch { fail('python3 build.py falló (¿está instalado Python 3?)'); }
const esbuild = join(ROOT, 'node_modules', '.bin', 'esbuild');
for (const b of ['home', 'page']) run(`"${esbuild}" js/${b}.js --bundle --format=iife --target=es2020 --minify --log-level=warning --outfile=js/${b}.bundle.js`, PROTO);

// 2 · recursos estáticos
const PUB = join(ROOT, 'public');
for (const d of ['css', 'js', 'media', 'vendor', 'fonts']) {
  rmSync(join(PUB, d), { recursive: true, force: true });
  cpSync(join(PROTO, d), join(PUB, d), { recursive: true });
}

// 3 · páginas → JSON
const PAGES = { home: 'index.html', 'que-es-irb': 'que-es-irb.html', escuela: 'escuela.html', tienda: 'tienda.html', sesiones: 'sesiones.html', ximena: 'ximena.html', equipo: 'equipo.html', recursos: 'recursos.html' };
mkdirSync(join(ROOT, 'content'), { recursive: true });
const attr = (tag, name) => (tag.match(new RegExp(`${name}="([^"]*)"`)) || [])[1] || '';
const decode = s => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
for (const [slug, file] of Object.entries(PAGES)) {
  const html = readFileSync(join(PROTO, file), 'utf8');
  const bodyTag = html.match(/<body[^>]*>/)[0];
  let body = html.slice(html.indexOf(bodyTag) + bodyTag.length, html.lastIndexOf('</body>'));
  // los <script> del final se emiten desde React (orden garantizado); el resto del cuerpo, tal cual
  const scripts = [...body.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  body = body.replace(/<script src="[^"]+"><\/script>\s*/g, '').replace(/<script>\s*\/\* Seguro:[\s\S]*?<\/script>\s*/, '');
  if (/<script/.test(body)) fail(`${file}: quedó un <script> inesperado en el cuerpo`);
  // enlaces internos a rutas limpias: "tienda.html#x" → "tienda#x", "index.html#x" → "./#x"
  body = body.replace(/href="(index|que-es-irb|escuela|tienda|sesiones|ximena|equipo|recursos)\.html(#[^"]*)?"/g, (_, f, h = '') => `href="${f === 'index' ? './' : f}${h}"`);
  const data = {
    slug, file,
    title: decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || 'IRB®'),
    description: decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ''),
    page: attr(bodyTag, 'data-page'), ray: attr(bodyTag, 'data-ray') === '1', bodyClass: attr(bodyTag, 'class'),
    scripts, body: body.trim()
  };
  writeFileSync(join(ROOT, 'content', `${slug}.json`), JSON.stringify(data));
  console.log(`✓ ${slug.padEnd(11)} ${(data.body.length / 1024).toFixed(1)} kB · ${scripts.length} scripts`);
}
