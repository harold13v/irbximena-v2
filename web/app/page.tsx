import type { Metadata } from 'next';
import IrbPage from './IrbPage';
import { loadPage, pageUrl, ORG, PERSON, asset } from '@/lib/site';

const data = loadPage('home');
export const metadata: Metadata = {
  title: data.title, description: data.description, alternates: { canonical: pageUrl('home') },
  openGraph: { title: data.title, description: data.description, url: pageUrl('home'), images: [{ url: asset('media/ximena-founder.webp') }] }
};
// el lienzo del hero espera Archivo (document.fonts.load): pedirla junto al CSS
// (React 19 sube este <link> al <head>)
export default function Home() {
  return <><link rel="preload" href={asset('fonts/archivo-latin-wdth-normal.woff2')} as="font" type="font/woff2" crossOrigin="" /><IrbPage data={data} jsonLd={[ORG, PERSON]} /></>;
}
