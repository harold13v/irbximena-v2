/** IRB® — Next.js en export estático: HTML pre-generado por página (SEO completo, sin
 *  servidor Node en producción: no hay proceso que pueda caerse). Se sirve con Nginx. */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/v2';

export default {
  output: 'export',
  basePath: basePath || undefined,
  trailingSlash: false,          // /v2/tienda → out/tienda.html (las rutas relativas del prototipo siguen funcionando)
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  env: { NEXT_PUBLIC_BASE_PATH: basePath }
};
