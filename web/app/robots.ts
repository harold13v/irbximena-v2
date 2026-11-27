import type { MetadataRoute } from 'next';
import { INDEXABLE, SITE_URL, BASE } from '@/lib/site';
export const dynamic = 'force-static';
/* Nota: con basePath (/v2) este archivo queda en /v2/robots.txt (Google solo lee el de la raíz).
   Mientras sea versión de prueba, el noindex real va en el <meta robots> de cada página. */
export default function robots(): MetadataRoute.Robots {
  return INDEXABLE ? { rules: { userAgent: '*', allow: '/' }, sitemap: `${SITE_URL}${BASE}/sitemap.xml` } : { rules: { userAgent: '*', disallow: '/' } };
}
