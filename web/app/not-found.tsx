import { asset } from '@/lib/site';
export default function NotFound() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24, background: '#05041a', color: '#f3efe6', fontFamily: 'system-ui, sans-serif' }}>
      <div><p style={{ letterSpacing: '.2em', fontSize: 12, opacity: .6 }}>404</p>
        <h1 style={{ fontSize: 'clamp(32px,6vw,72px)', margin: '12px 0 24px' }}>Esta página no existe.</h1>
        <a href={asset('')} style={{ color: '#b9b1ff' }}>Volver al inicio →</a></div>
    </main>
  );
}
