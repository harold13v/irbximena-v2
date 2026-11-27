import { asset, type PageData } from '@/lib/site';

/* Una página del sitio. El HTML viene del prototipo (pre-renderizado: lo ve Google tal cual)
   y el motor visual (WebGL, GSAP, Lenis) corre como JS propio después de la hidratación.
   No hay estado de React que vuelva a pintar este contenido: React no "pisa" lo que el motor anima. */
export default function IrbPage({ data, jsonLd = [] }: { data: PageData; jsonLd?: object[] }) {
  // atributos del <body> antes del primer pintado (los estilos dependen de ellos): sin destellos
  const bodyAttrs = `(function(b){b.dataset.page=${JSON.stringify(data.page)};b.dataset.ray=${JSON.stringify(data.ray ? '1' : '0')};${data.bodyClass ? `b.classList.add(${JSON.stringify(data.bodyClass)});` : ''}})(document.body)`;
  const safety = `setTimeout(function(){if(!document.body.classList.contains('is-loading'))return;var l=document.querySelector('.loader');if(l)l.remove();document.body.classList.remove('is-loading')},6000)`;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: bodyAttrs }} />
      <div id="irb" style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: data.body }} />
      {jsonLd.map((o, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(o) }} />)}
      {/* orden garantizado: defer ejecuta en el orden del documento */}
      {data.scripts.map(s => <script key={s} src={asset(s)} defer />)}
      <script dangerouslySetInnerHTML={{ __html: safety }} />
    </>
  );
}
