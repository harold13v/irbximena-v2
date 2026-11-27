import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/* Configuración del sitio (variables de entorno en tiempo de build). */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '/v2';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://irbximena.com').replace(/\/$/, '');
/* Mientras viva en /v2 como versión de prueba: noindex. Para publicar como home: NEXT_PUBLIC_INDEXABLE=true */
export const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === 'true';
export const asset = (p: string) => `${BASE}/${p.replace(/^\//, '')}`;
export const pageUrl = (slug: string) => `${SITE_URL}${BASE}${slug === 'home' ? '/' : '/' + slug}`;

export type PageData = { slug: string; file: string; title: string; description: string; page: string; ray: boolean; bodyClass: string; scripts: string[]; body: string };
export const SLUGS = ['que-es-irb', 'escuela', 'tienda', 'sesiones', 'ximena', 'equipo', 'recursos'] as const;
export function loadPage(slug: string): PageData {
  return JSON.parse(readFileSync(join(process.cwd(), 'content', `${slug}.json`), 'utf8'));
}

/* Datos estructurados (JSON-LD) */
export const ORG = {
  '@context': 'https://schema.org', '@type': 'EducationalOrganization', name: 'IRB® Indigo Ray Balancing',
  alternateName: 'IRB® Ximena Duque Valencia', url: `${SITE_URL}${BASE}/`, logo: `${SITE_URL}${BASE}/media/logo-white.png`,
  founder: { '@type': 'Person', name: 'Ximena Duque Valencia' }, parentOrganization: { '@type': 'Organization', name: 'AKXUM SAS' },
  address: { '@type': 'PostalAddress', streetAddress: 'Calle 106 B # 23-17, Int. 203', addressLocality: 'Bogotá', addressCountry: 'CO' },
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'admissions', telephone: '+57 310 428 3751', availableLanguage: ['es'] },
    { '@type': 'ContactPoint', contactType: 'customer support', telephone: '+57 320 883 2967', availableLanguage: ['es'] }],
  sameAs: ['https://www.instagram.com/ximenaduquevalencia/', 'https://www.facebook.com/XimenaDuqueV', 'https://www.youtube.com/channel/UCMvLj7-kvys86EhZ4cZJ0DA', 'https://open.spotify.com/show/2asM4q4OVV6xT19h9BjPSo']
};
export const PERSON = {
  '@context': 'https://schema.org', '@type': 'Person', name: 'Ximena Duque Valencia', jobTitle: 'Fundadora de IRB® Indigo Ray Balancing',
  url: `${SITE_URL}${BASE}/ximena`, image: `${SITE_URL}${BASE}/media/ximena-founder.webp`, worksFor: { '@type': 'EducationalOrganization', name: 'IRB® Indigo Ray Balancing' }
};
