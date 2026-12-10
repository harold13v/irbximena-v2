/* ==========================================================================
   CONFIG — todo el contenido editable vive aquí.
   Validar textos, enlaces y países con el equipo antes de publicar.
   ========================================================================== */
export const CONFIG = {
  whatsapp: '573104283751',

  /* Ocho puertas = ocho colores del logo (de la I a la B). badge: etiqueta destacada opcional. */
  puertas: [
    { t: 'Meditación gratuita', tag: 'Empieza hoy', badge: 'Gratis', d: 'Tu primer contacto con IRB®: una meditación guiada para detenerte, respirar y empezar a activar la información que habita en tu ADN. Llega gratis a tu correo y puedes volver a ella cuantas veces quieras.', cta: 'Recibirla gratis', href: '#regalo' },
    { t: 'Libro IRB®', tag: '#1 Best Seller', badge: 'Best Seller', d: '«Transforma el miedo en amor», de Ximena Duque Valencia: la información puente para dejar atrás la vieja energía y comprender, a tu ritmo y desde casa, los fundamentos de IRB®.', cta: 'Conocer el libro', href: 'tienda.html#libro' },
    { t: 'Talleres online', tag: 'A tu ritmo', d: 'Experiencias en línea para trabajar un área concreta de tu vida —abundancia, propósito, relaciones— con herramientas prácticas que aplicas desde el primer día, estés donde estés.', cta: 'Ver talleres', href: 'tienda.html#talleres' },
    { t: 'Seminario de Iniciación', tag: 'La puerta del método', d: 'La entrada formal al método. Vives tu iniciación en IRB® en comunidad, acompañada por tutores formados, y recibes las bases para seguir avanzando por el camino.', cta: 'Iniciarme', href: 'escuela.html#seminario' },
    { t: 'Escuela IRB®', tag: 'Profundiza', d: 'Programas continuos para llevar el método a todas las áreas de tu vida, con acompañamiento y una comunidad que camina contigo.', cta: 'Explorar la Escuela', href: 'escuela.html' },
    { t: 'Gran Maestría IRB®', tag: '13 capas', d: 'El trabajo profundo con las 13 capas del ADN, sus comandos y la conexión con el Campo Punto Cero.', cta: 'Conocer la Maestría', href: 'escuela.html#maestria' },
    { t: 'Certificaciones IRB®', tag: 'Acompaña a otros', d: 'Fórmate para acompañar a otras personas desde la conciencia y súmate a la red de maestros certificados en IRB®.', cta: 'Ver certificaciones', href: 'escuela.html#certificaciones' },
    { t: 'Retiros y viajes', tag: 'En presencia', d: 'Encuentros presenciales y viajes por el mundo con la comunidad —como Pioneros del Cambio— para vivir la transformación en presencia.', cta: 'Próximos encuentros', href: 'escuela.html#retiro' }
  ],

  /* 13 capas del ADN. ⚠ PENDIENTE: el equipo debe entregar el nombre y la descripción oficial de cada capa.
     Hoy solo se conocen: capa 1 (árbol de la vida), grupo 3 (tetraedro dorado), grupo 4 (Gran Maestría) y capa 13 (Campo Punto Cero).
     Mientras tanto, cada capa muestra la información de su grupo (no se inventan contenidos del método). */
  grupos: [
    { n: 'Grupo 01', d: 'Las primeras capas trabajan tu historia y la de tu linaje: transformar lo que sucedió antes de ti y liberar a quienes vienen después.' },
    { n: 'Grupo 02', d: 'Cada grupo se orquesta en comunidad, con meditaciones y comandos que se revelan dentro de la Escuela.' },
    { n: 'Grupo 03', d: 'El trabajo con el tetraedro dorado y la geometría que ordena la energía vital.' },
    { n: 'Grupo 04', d: 'Se trabajan en profundidad dentro de la Gran Maestría IRB®, con su material y meditaciones propias.' },
    { n: 'Capa 13', d: 'La conexión con el Campo Punto Cero: la energía del universo que lo contiene todo y une las doce capas anteriores.' }
  ],
  capas: [
    { g: 0, t: 'El árbol de la vida', d: 'Transformar lo que sucedió antes de ti y liberar a quienes vienen después.' },
    { g: 0, t: null }, { g: 0, t: null },
    { g: 1, t: null }, { g: 1, t: null }, { g: 1, t: null },
    { g: 2, t: null }, { g: 2, t: null }, { g: 2, t: null },
    { g: 3, t: null }, { g: 3, t: null }, { g: 3, t: null },
    { g: 4, t: 'Campo Punto Cero' }
  ],

  /* Países: SOLO los confirmados. Agregar aquí los 18 (lat, lon) y aparecen solos en el globo y en la lista. */
  paises: [
    { n: 'Bogotá · Colombia', lat: 4.71, lon: -74.07, hub: true },
    { n: 'Estados Unidos', lat: 26.14, lon: -81.79 },
    { n: 'Nueva Zelanda · Pioneros del Cambio', lat: -36.85, lon: 174.76 }
  ],

  prensa: ['tedx', 'el-tiempo', 'rcn', 'caracol-radio', 'w-radio', 'el-espectador', 'vogue', 'cope', 'la-razon', 'latinpyme', 'mujer-emprendedora', 'moove', 'control-parental', 'bestseller'],

  /* Hero: escenas dentro de las letras IRB.
     Hoy: Ximena en 2.5D (silueta + fondo con profundidad). Cuando haya clips del video de Ximena,
     agregar { type: 'video', src: 'media/ximena-01.mp4', poster: '...', fx: .5, fy: .4, z: 1.1 } y se alternan solos. */
  /* true = el video se ve dentro de las letras IRB; false = video a pantalla completa */
  heroLetters: false,
  /* video del hero a pantalla completa (21 s en loop, sin audio) */
  heroVideo: { hd: 'media/hero-1080.mp4', sd: 'media/hero-720.mp4' },
  heroScenes: [
    // Video de las letras (VTurb vid-6af96382316ca0a2a4f72883, streaming HLS), siempre en loop y mudo.
    // Mientras carga —o si la red falla— se ve el respaldo local (galaxia) y el video entra en fundido.
    { type: 'video', hls: 'https://cdn.converteai.net/642b6263-14fd-4a98-8a8d-aaad23494ac4/6af9637bf5f35a3e0ae70e6a/main.m3u8', src: 'media/galaxia.mp4', sz: 1, sfx: .52, sfy: .3, z: 1, fx: .5, fy: .5 }
  ],

  /* Diagnóstico: cada opción suma a una puerta (índice de CONFIG.puertas). */
  quiz: [
    { q: '¿Qué te trae hoy?', o: [['Quiero calma y un espacio para mí', 0], ['Quiero entender quién soy y por qué repito patrones', 3], ['Quiero transformar mi relación con la abundancia', 2], ['Quiero formarme para acompañar a otros', 6]] },
    { q: '¿Cuál es tu relación con IRB®?', w: 2, o: [['Es la primera vez que llego', 0], ['Sigo a Ximena o leí su libro', 2], ['Ya hice el Seminario o un taller', 4], ['Soy estudiante de la Escuela IRB®', 5]] },
    { q: '¿Cuánto tiempo quieres darte?', o: [['Diez minutos al día', 0], ['Un fin de semana', 2], ['Unas semanas de proceso', 3], ['Un camino de meses', 4]] },
    { q: '¿Cómo prefieres vivirlo?', o: [['A mi ritmo, online', 2], ['En vivo, con comunidad', 3], ['Viajando, en presencia', 7], ['Profundizando como guía', 6]] }
  ]
};

export const SPECTRUM = ['#7A6CF0', '#E2574E', '#FF4A3D', '#FFD141', '#8BD336', '#3D8BFF', '#A35BD9', '#F196CE'];
