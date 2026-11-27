import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import IrbPage from '../IrbPage';
import { loadPage, pageUrl, SLUGS, PERSON, asset } from '@/lib/site';

export const dynamicParams = false;
export function generateStaticParams() { return SLUGS.map(slug => ({ slug })); }

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params; const d = loadPage(slug);
  return { title: d.title, description: d.description, alternates: { canonical: pageUrl(slug) },
    openGraph: { title: d.title, description: d.description, url: pageUrl(slug), images: [{ url: asset('media/ximena-founder.webp') }] } };
}
export default async function Page({ params }: P) {
  const { slug } = await params;
  if (!(SLUGS as readonly string[]).includes(slug)) notFound();
  return <IrbPage data={loadPage(slug)} jsonLd={slug === 'ximena' ? [PERSON] : []} />;
}
