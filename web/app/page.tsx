import type { Metadata } from 'next';
import IrbPage from './IrbPage';
import { loadPage, pageUrl, ORG, PERSON, asset } from '@/lib/site';

const data = loadPage('home');
export const metadata: Metadata = {
  title: data.title, description: data.description, alternates: { canonical: pageUrl('home') },
  openGraph: { title: data.title, description: data.description, url: pageUrl('home'), images: [{ url: asset('media/ximena-founder.webp') }] }
};
export default function Home() { return <IrbPage data={data} jsonLd={[ORG, PERSON]} />; }
