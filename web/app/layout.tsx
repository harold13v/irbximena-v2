import type { Metadata, Viewport } from 'next';
import { asset, INDEXABLE, SITE_URL, BASE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'IRB® Indigo Ray Balancing — Escuela de evolución de la conciencia', template: '%s' },
  description: 'IRB® es una escuela de evolución de la conciencia fundada por Ximena Duque Valencia. Talleres, formación, sesiones y retiros para transformar el miedo en amor.',
  applicationName: 'IRB® Ximena Duque Valencia',
  authors: [{ name: 'Ximena Duque Valencia' }],
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: 'website', locale: 'es_CO', siteName: 'IRB® Ximena Duque Valencia' },
  twitter: { card: 'summary_large_image' },
  icons: { icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='16' fill='%2305041a'/%3E%3Ccircle cx='16' cy='16' r='6' fill='%237A6CF0'/%3E%3C/svg%3E" }
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#05041a' };

const THEME = `try{var t=localStorage.getItem('irb-theme');if(t==='light'){document.documentElement.dataset.theme='light';var m=document.querySelector('meta[name=theme-color]');m&&m.setAttribute('content','#F3EFE6')}}catch(e){}`;
// /v2 sin barra final: las rutas relativas del prototipo necesitan /v2/
const SLASH = BASE ? `if(location.pathname===${JSON.stringify(BASE)})location.replace(${JSON.stringify(BASE + '/')}+location.search+location.hash)` : '';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SLASH + ';' + THEME }} />
        <link rel="dns-prefetch" href="https://cdn.converteai.net" />
        <link rel="preconnect" href="https://cdn.converteai.net" crossOrigin="" />
        {['fonts', 'irb', 'v4', 'v5', 'theme', 'v8'].map(c => <link key={c} rel="stylesheet" href={asset(`css/${c}.css`)} />)}
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
