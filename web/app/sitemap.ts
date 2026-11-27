import type { MetadataRoute } from 'next';
import { pageUrl, SLUGS } from '@/lib/site';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['home', ...SLUGS].map(s => ({ url: pageUrl(s), changeFrequency: 'weekly', priority: s === 'home' ? 1 : .7 }));
}
