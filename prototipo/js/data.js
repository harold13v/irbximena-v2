/* ==========================================================================
   DATOS — extraídos de ximenaduquevalencia.com (noviembre 2026).
   Precios en USD según las páginas de cada categoría (Talleres, Meditaciones,
   Música, Conferencias). ⚠ El catálogo general muestra otros valores para
   algunos productos (p. ej. talleres a $297 y algunas meditaciones a $35):
   validar con el equipo antes de publicar.
   Las "intenciones" (filtros) son una clasificación propuesta a partir del
   nombre y la descripción de cada producto.
   ========================================================================== */
const XDV = 'https://ximenaduquevalencia.com';
const HM = (co, intl) => ({ co, intl });

export const CATEGORIAS = [
  { id: 'talleres', n: 'Talleres online', d: 'Entrenamientos completos para transformar un área de tu vida.', c: '#E2574E' },
  { id: 'meditaciones', n: 'Meditaciones', d: 'Prácticas guiadas para elevar tu frecuencia, cada día.', c: '#7A6CF0' },
  { id: 'musica', n: 'Música IRB®', d: 'Mantras, tonos y álbumes para meditar y limpiar espacios.', c: '#3D8BFF' },
  { id: 'conferencias', n: 'Conferencias', d: 'Charlas de Ximena para activar tu creatividad y tu poder.', c: '#FFD141' },
  { id: 'libro', n: 'Libro', d: 'La información puente entre la vieja energía y la nueva.', c: '#F196CE' },
  { id: 'gratis', n: 'Recursos gratis', d: 'Guías, meditación y mini cursos para empezar hoy.', c: '#8BD336' }
];

export const INTENCIONES = [
  { id: 'miedo', n: 'Transformar el miedo' }, { id: 'riqueza', n: 'Riqueza' }, { id: 'amor', n: 'Amor propio y relaciones' },
  { id: 'conciencia', n: 'Conciencia y espiritualidad' }, { id: 'salud', n: 'Salud y bienestar' }, { id: 'meditar', n: 'Aprender a meditar' }, { id: 'proposito', n: 'Propósito y creación' }
];

export const PRODUCTOS = [
  // ── Talleres
  { id: 't-empresa', cat: 'talleres', n: 'Transforma tu pasión en una Empresa Consciente', d: 'Metodología de 8 entrenamientos para unir pasión y propósito, y crear o fortalecer tu negocio con mirada de empresario consciente.', p: 197, tags: ['proposito', 'riqueza'], url: `${XDV}/tl-transforma-tu-pasion-en-una-empresa-consciente/` },
  { id: 't-tiempo', cat: 'talleres', n: 'Taller del Tiempo', sub: '¿Sabías que el tiempo siempre es suficiente?', d: 'Equilibra el trabajo con el tiempo para tu pareja y tu familia, y conecta con lo eterno.', p: 197, tags: ['proposito'], url: HM('https://payment.hotmart.com/E10759269E', 'https://pay.hotmart.com/G78819021B') },
  { id: 't-sexualidad', cat: 'talleres', n: 'Taller de Sexualidad', sub: 'El buen sexo es mental en un 90%', d: 'La relación entre la sexualidad, la salud, el bienestar y la responsabilidad personal sobre el placer.', p: 197, tags: ['amor', 'salud'], url: `${XDV}/como-tener-una-vida-sexual-plena-taller-del-buen-sexo/` },
  { id: 't-relaciones', cat: 'talleres', n: 'Taller de Relaciones', sub: '¿Existe la relación perfecta?', d: 'Herramientas para sanar vínculos y construir relaciones desde tu propia identidad.', p: 197, tags: ['amor'], url: `${XDV}/existe-la-relacion-perfecta-tv/` },
  { id: 't-iluminacion', cat: 'talleres', n: 'Taller tu Camino a la Iluminación', sub: '¿Qué hay después de la muerte?', d: 'El miedo a la muerte, cómo vivir con plenitud y cómo prepararte espiritualmente.', p: 197, tags: ['miedo', 'conciencia'], url: `${XDV}/tu-camino-a-la-iluminacion/`, mes: true },
  { id: 't-miedos', cat: 'talleres', n: 'Taller de Miedos', sub: 'El miedo solo está en el mecanismo de la mente', d: 'Identifica dónde se alojan tus miedos en el cuerpo y transfórmalos con la meditación incluida.', p: 197, tags: ['miedo'], url: `${XDV}/tl-una-vida-sin-miedos/` },
  { id: 't-amor', cat: 'talleres', n: 'Taller el Auténtico Amor está en ti', sub: '¿Tienes claro cómo te gustaría que te amen?', d: 'El amor propio como base del respeto hacia ti y hacia los demás.', p: 197, tags: ['amor'], url: `${XDV}/taller-el-autentico-amor-empieza-en-ti-org/` },
  { id: 't-meditacion', cat: 'talleres', n: 'Taller de Meditación', sub: 'La importancia de meditar', d: 'La meditación como acceso a la conciencia plena, más allá de la mente y de la concentración.', p: 197, tags: ['meditar', 'conciencia'], url: HM('https://payment.hotmart.com/A9348529X', 'https://pay.hotmart.com/P78819906L') },
  { id: 't-perdon', cat: 'talleres', n: 'Taller de Perdón vs. Aceptación', sub: 'Sé libre desde tu interior', d: 'Libérate desde adentro reconociendo los aprendizajes de cada experiencia.', p: 197, tags: ['amor', 'miedo'], url: HM('https://payment.hotmart.com/S10759943Q', 'https://pay.hotmart.com/Y78820308P') },
  { id: 't-suenos', cat: 'talleres', n: 'Taller de Sueños', sub: 'Reconoce tus sueños y crea tu realidad', d: 'Completa tus metas y deja de sufrir para alcanzar tus sueños.', p: 197, tags: ['proposito'], url: HM('https://payment.hotmart.com/C10688587T', 'https://pay.hotmart.com/G78820647G') },
  { id: 't-salud', cat: 'talleres', n: 'Taller de la Salud', sub: 'La salud no se alcanza, sucede', d: 'Un camino gradual para reconectar con tu bienestar desde adentro.', p: 197, tags: ['salud'], url: `${XDV}/taller-la-salud-no-se-alcanza-sucede-org/` },
  { id: 't-riqueza', cat: 'talleres', n: 'Taller La Riqueza está en ti', d: 'Sintoniza la Frecuencia de la Riqueza de IRB® y conecta la prosperidad con tu misión, sin separarla de tu evolución espiritual.', p: 297, tags: ['riqueza'], url: `${XDV}/taller-la-riqueza-esta-en-ti-org/` },
  // ── Meditaciones
  { id: 'm-perfeccion', cat: 'meditaciones', n: 'Activa la Perfección que hay en Ti', d: 'Nuevos caminos frente a la enfermedad para crear el bienestar que deseas.', p: 26, tags: ['salud'], url: `${XDV}/proposito-de-vida-meditacion-activa-la-perfeccion-en-ti-org/` },
  { id: 'm-pineal', cat: 'meditaciones', n: 'Activa tu Glándula Pineal', d: 'Para practicar con frecuencia y elevar tu estado de conciencia.', p: 26, tags: ['conciencia'], url: HM('https://pay.hotmart.com/Q10690211P', 'https://pay.hotmart.com/X78709645F') },
  { id: 'm-risa', cat: 'meditaciones', n: 'Meditación de la Risa', d: 'Calma la mente y conecta con tu intuición.', p: 26, tags: ['meditar', 'salud'], url: `${XDV}/meditacion-de-la-risa/`, mes: true },
  { id: 'm-cocreacion', cat: 'meditaciones', n: 'Meditación de Co-Creación', d: 'Sintoniza con la frecuencia de la co-creación para manifestar la vida que sueñas.', p: 26, tags: ['proposito'], url: HM('https://payment.hotmart.com/Q10741314I', 'https://pay.hotmart.com/W78710114O') },
  { id: 'm-dorado', cat: 'meditaciones', n: 'Meditación de Cuerpo Dorado', d: 'Activa tu cuerpo de luz para evolucionar en conciencia, sabiduría y presencia.', p: 26, tags: ['conciencia'], url: HM('https://pay.hotmart.com/W10743144P', 'https://pay.hotmart.com/F78715924E') },
  { id: 'm-cumple', cat: 'meditaciones', n: 'Meditación de Cumpleaños', d: 'Se practica durante 52 días después de tu cumpleaños para activar tu potencial creativo.', p: 26, tags: ['proposito'], url: HM(`${XDV}/meditacion-de-cumpleanos/`, 'https://pay.hotmart.com/O78716713S') },
  { id: 'm-kundalini', cat: 'meditaciones', n: 'Despierta tu Energía Creadora (Kundalini)', d: 'Eleva tu energía creadora hacia los 4 comandos y los 4 pilares.', p: 26, tags: ['conciencia'], url: HM(`${XDV}/meditacion-de-kundalini/`, 'https://pay.hotmart.com/K83217518I') },
  { id: 'm-luz', cat: 'meditaciones', n: 'Enciende tu Luz', d: 'Una práctica de 44 días para sacar a la luz lo que estaba oculto.', p: 26, tags: ['conciencia'], url: HM(`${XDV}/meditacion-enciende-tu-luz/`, 'https://pay.hotmart.com/J78811186L') },
  { id: 'm-equinoccio', cat: 'meditaciones', n: 'Meditación de Equinoccio', d: 'Conecta con el potencial de luz del equinoccio, en cualquier fecha del año.', p: 26, tags: ['conciencia'], url: HM(`${XDV}/meditacion-de-equinoccio/`, 'https://pay.hotmart.com/C78718306L') },
  { id: 'm-merkana', cat: 'meditaciones', n: 'Meditación Merkana', d: 'Activa el Merkana, vehículo solar de la conciencia cristalina.', p: 26, tags: ['conciencia'], url: HM(`${XDV}/meditacion-merkana/`, 'https://pay.hotmart.com/D78818261K') },
  { id: 'm-sharanagati', cat: 'meditaciones', n: 'Meditación Sharanagati', d: 'La entrega: soltar el control y crear desde el campo cuántico.', p: 26, tags: ['miedo', 'conciencia'], url: HM(`${XDV}/meditacion-sharanagati/`, 'https://pay.hotmart.com/M78816096K') },
  { id: 'm-miedo', cat: 'meditaciones', n: 'Transforma el Miedo en tu Mejor Amigo', d: 'Rechazar el miedo es sintonizar con su misma frecuencia: aprende a transformarlo.', p: 26, tags: ['miedo'], url: `${XDV}/meditacion-transforma-el-miedo-en-tu-mejor-amigo/` },
  { id: 'm-cotidiana', cat: 'meditaciones', n: 'Meditación para la Vida Cotidiana', d: 'Calma una mente ocupada y un cuerpo inquieto en pocos minutos al día.', p: 8, tags: ['meditar'], url: HM('https://payment.hotmart.com/J10744037H', 'https://pay.hotmart.com/K78815983T') },
  { id: 'm-compasion', cat: 'meditaciones', n: 'Meditación de la Gran Compasión', d: 'Vinimos a experimentar el miedo para reconocer nuestra naturaleza amorosa y divina.', p: 26, tags: ['amor', 'miedo'], url: `${XDV}/meditacion-de-la-gran-compasion/` },
  { id: 'm-riqueza', cat: 'meditaciones', n: 'Meditación de la Riqueza', d: 'El dinero como símbolo de tu riqueza interior.', p: 26, tags: ['riqueza'], url: `${XDV}/meditacion-activa-la-riqueza-en-ti-org/` },
  { id: 'm-amorpropio', cat: 'meditaciones', n: 'Meditación de Amor Propio', d: 'Activa tu capacidad de amarte a ti mismo.', p: 26, tags: ['amor'], url: `${XDV}/meditacion-de-amor-propio-desde-irb-org/` },
  { id: 'm-gratitud', cat: 'meditaciones', n: 'Meditación de la Gratitud', d: 'El antídoto para aceptar la perfección de tu historia y de tu presente.', p: 8, tags: ['amor', 'meditar'], url: HM('https://pay.hotmart.com/M51737803O', 'https://pay.hotmart.com/O78816462G') },
  // ── Música
  { id: 'a-padre', cat: 'musica', n: 'Álbum del Padre Nuestro', d: 'Basado en la oración del Padre Nuestro, para activar tus recursos internos. Para escuchar y cantar sin límites.', p: 44, tags: ['conciencia'], url: `${XDV}/album-el-padre-nuestro-desde-irb/` },
  { id: 'a-madre', cat: 'musica', n: 'Álbum Madre Divina Cósmica', d: 'Activa la energía femenina: creatividad, receptividad y abundancia.', p: 44, tags: ['amor', 'riqueza'], url: `${XDV}/album-madre-divina-cosmica/` },
  { id: 'a-13capas', cat: 'musica', n: 'Álbum 13 Capas de ADN', sub: 'Mantras · 12 pistas', d: 'Cantado por Ximena y acompañado de tonos, para acceder a la información de cada capa de tu ADN.', p: 26, tags: ['conciencia'], url: `${XDV}/album-de-las-13-capas-de-adn/`, mes: true },
  { id: 'a-indigo', cat: 'musica', n: 'Álbum de Activación Divina Índigo', d: 'Dos partes: la "Danza Hindi", compuesta con las notas de las capas de ADN, y 13 mantras sagrados de IRB®.', p: 53, tags: ['conciencia', 'meditar'], url: HM('https://payment.hotmart.com/N26402029A', 'https://pay.hotmart.com/P78707727B') },
  { id: 'a-reevolucion', cat: 'musica', n: 'Álbum de Meditaciones Re-evolucionarias', d: 'Dos meditaciones: una para iniciados de IRB® y otra para activar tu niño interior y crear desde un estado superior.', p: 53, tags: ['meditar', 'conciencia'], url: HM('https://payment.hotmart.com/Y26530904A', 'https://pay.hotmart.com/K78708523P') },
  { id: 'a-conexion', cat: 'musica', n: 'Álbum Momentos de Conexión', d: 'Música para estados elevados de conexión con la fuente.', p: 26, tags: ['meditar'], url: HM('https://payment.hotmart.com/L26531429J', 'https://pay.hotmart.com/G83218232M') },
  // ── Conferencias
  { id: 'c-riqueza', cat: 'conferencias', n: 'Activa la Riqueza en tu ADN', d: 'Detecta los patrones repetidos que bloquean tu prosperidad y activa nueva información para manifestar y crear.', p: 49, tags: ['riqueza'], url: `${XDV}/conferencia-activa-la-riqueza-en-tu-adn/` },
  { id: 'c-estres', cat: 'conferencias', n: 'Libera el Estrés desde el Amor', d: 'Suelta la creencia de que tu vida solo vale si te sobreesfuerzas, y disfruta cada momento.', p: 76, tags: ['salud', 'amor'], url: `${XDV}/conferencia-libera-el-estres-desde-el-amor-org/` },
  { id: 'c-mujer', cat: 'conferencias', n: 'No te subestimes, eres Mujer', d: 'Reconecta con tu esencia natural y abierta. Y para los hombres: el sentido profundo de la mujer en sus vidas.', p: 76, tags: ['amor'], url: HM('https://pay.hotmart.com/X10806617B', 'https://pay.hotmart.com/V78698461Q') },
  { id: 'c-lider', cat: 'conferencias', n: 'Empoderar al líder que existe en el otro', d: 'Reconoce tu naturaleza divina, actúa desde ella como creador y créelo.', p: 76, tags: ['proposito'], url: HM('https://pay.hotmart.com/W10806767K', 'https://pay.hotmart.com/H78080760B') },
  { id: 'c-servir', cat: 'conferencias', n: 'Ámate para servir', d: 'Por qué el amor propio va primero: el diezmo, la diferencia entre dar y compartir, y servir desde el amor.', p: 76, tags: ['amor', 'proposito'], url: `${XDV}/conferencia-amate-para-servir-org/` },
  { id: 'c-red', cat: 'conferencias', n: 'Interconexión y Frecuencia', d: 'El poder de las redes y la idea de que todo en el universo está conectado.', p: 76, tags: ['conciencia'], url: HM('https://pay.hotmart.com/K10806821C', 'https://pay.hotmart.com/N78091303I') },
  // ── Libro
  { id: 'l-irb', cat: 'libro', n: 'IRB®: Transforma el miedo en Amor', sub: '#1 Best Seller', d: 'La guía sobre el fin de lo viejo y la información "puente" hacia una nueva etapa. De este libro nacieron las meditaciones, los talleres y la Escuela.', p: null, tags: ['miedo', 'conciencia'], url: 'https://payment.hotmart.com/P16586397N?off=ext69kqs&checkoutMode=10&bid=1595785209753', cover: 'media/libro.webp' },
  // ── Gratis
  { id: 'g-adn', cat: 'gratis', n: 'Activa el poder oculto de tu ADN', sub: 'Meditación', d: 'La meditación de preparación de IRB®: tu primer contacto con la frecuencia.', p: 0, tags: ['meditar', 'conciencia'], url: 'https://lanz.ximenaduquevalencia.com/activa-el-poder-oculto-en-tu-adn/' },
  { id: 'g-dinero', cat: 'gratis', n: 'Descubre tu Personalidad con el Dinero', sub: 'Mini curso', d: 'Identifica tu personalidad frente al dinero y trabaja tu relación con él.', p: 0, tags: ['riqueza'], url: 'https://lanz.ximenaduquevalencia.com/descubre-tu-personalidad-con-el-dinero-org-2/' },
  { id: 'g-organos', cat: 'gratis', n: 'Los órganos del cuerpo y las emociones', sub: 'Guía descargable', d: 'El significado emocional asociado a cada órgano según la mirada de IRB®.', p: 0, tags: ['salud'], url: 'https://lanz.ximenaduquevalencia.com/los-organos-del-cuerpo-y-las-emociones-org/' },
  { id: 'g-13miedo', cat: 'gratis', n: 'Los 13 efectos del miedo', sub: 'Curso intensivo · 13 videos', d: 'Unos 120 minutos para entender cómo el miedo afecta las distintas áreas de tu vida.', p: 0, tags: ['miedo'], url: 'https://lanz.ximenaduquevalencia.com/los-13-efectos-del-miedo-org/' },
  { id: 'g-13errores', cat: 'gratis', n: 'Los 13 errores que bloquean tu meditación', sub: 'Guía rápida', d: 'Los errores más frecuentes que dificultan meditar, y cómo evitarlos.', p: 0, tags: ['meditar'], url: 'https://lanz.ximenaduquevalencia.com/los-13-errores-que-bloquean-tu-meditacion-org/' },
  { id: 'g-8secretos', cat: 'gratis', n: 'Los 8 secretos para mantenerte feliz', sub: 'Tips ilustrados', d: 'Ocho claves para empezar a fortalecer tu amor propio.', p: 0, tags: ['amor'], url: 'https://lanz.ximenaduquevalencia.com/los-8-secretos-para-mantenerte-feliz-org/' }
];

export const SESIONES = [
  { n: 'Armonía con tu vida', f: 'Nancy Beltrán', mod: ['Online', 'Presencial'], dur: null, d: 'Una revisión general de tu salud, tu riqueza, tus relaciones y otros ámbitos, para liberar creencias limitantes.', c: '#7A6CF0', url: 'https://api.whatsapp.com/send?phone=573213042822&text=Hola,%20quiero%20agendar%20Armon%C3%ADa%20con%20tu%20vida' },
  { n: 'Laboratorio de sueños', f: 'Nancy Beltrán', mod: ['Presencial'], dur: null, d: 'Arte, color, luces, sonidos, aromas y sabores para transformar bloqueos.', c: '#F196CE', url: `${XDV}/laboratorio-de-suenos/` },
  { n: 'Reparentación Origen', f: 'Ximena Duque Valencia', mod: ['Presencial'], dur: null, d: 'Libérate de ataduras de origen y activa tus dones. Una sesión guiada por Ximena.', c: '#E2574E', url: `${XDV}/reparentacion-origen-irb/`, star: true },
  { n: 'Numerología', f: 'Nancy Beltrán', mod: ['Online'], dur: null, d: 'Identifica tus códigos numéricos personales y alinéalos con tu propósito.', c: '#FFD141', url: `${XDV}/numerologia/` },
  { n: 'Desintoxicación Áurica', f: 'Nancy Beltrán', mod: ['Presencial'], dur: null, d: 'Una sesión de limpieza de tu campo energético.', c: '#8BD336', url: `${XDV}/sesion-de-desintoxicacion-aurica/` },
  { n: 'Activación de Riqueza', f: 'Nancy Beltrán', mod: ['Online'], dur: '3 horas', d: 'Activa tu riqueza personal y multiplica los frutos de tus proyectos en 13 áreas de tu vida.', c: '#FFD141', url: `${XDV}/sesion-activacion-de-riqueza/` },
  { n: 'Sesión de Cumpleaños', f: 'Nancy Beltrán', mod: ['Online'], dur: '2 horas', d: 'Potencia tus dones y manifestaciones alrededor de tu cumpleaños, o regálala a un ser querido.', c: '#F196CE', url: `${XDV}/sesion-de-cumpleanos/` },
  { n: 'Activación de ADN', f: 'Terapeutas certificados IRB®', mod: ['Online', 'A distancia'], dur: null, d: 'Equilibrio y claridad de vida. Se realiza en personas y también en animales.', c: '#3D8BFF', url: `${XDV}/sesion-activacion-de-adn/` },
  { n: 'Sincronización Cuántica', f: 'Terapeutas certificados IRB®', mod: ['Online'], dur: null, d: 'Desbloquea historias que frenan a empresas, familias o equipos, para mejorar la cooperación y la productividad.', c: '#A35BD9', url: `${XDV}/sesion-de-sincronizacion-cuantica/`, empresa: true }
];

export const SEMINARIO = {
  semanas: 8, modulos: [
    { n: 'Propósito', d: 'Descubre tu propósito y los obstáculos que te impiden alcanzarlo.' },
    { n: 'Miedo y amor', d: 'Reconoce el miedo, suelta cargas emocionales y une mente y corazón.' },
    { n: 'Cuatro Pilares', d: 'Amor, Sabiduría, Presencia y Compasión: crear desde el amor.' },
    { n: 'Comando Corazón', d: 'Las primeras 12 capas de ADN y tus rutas de creación cotidiana.' },
    { n: 'Comando Garganta', d: 'Habla sin miedo al juicio con los 5 lenguajes sagrados.' },
    { n: 'Tercer Ojo', d: 'Crea en tu vida, activa la glándula pineal y practica la Meditación de Infinitos.' },
    { n: 'Comando Corona', d: 'Servir a otros, Meditación del Campo Punto Cero y romper paradigmas.' },
    { n: 'Capa 13 de ADN', d: 'La activación de la capa 13 y la preparación para la acción.' }
  ],
  incluye: ['8 módulos grabados en la plataforma Índigo 24/7, a tu ritmo', '8 encuentros en vivo con tutores (quedan grabados)', 'Sonidos sagrados: 12 pistas con las 13 capas de ADN, con la voz de Ximena', '2 meditaciones especiales con música descargable', 'Certificado de Iniciación en la frecuencia IRB®', 'Grupo privado de acompañamiento durante dos meses', 'Acceso al grupo de iniciados y a eventos de la comunidad'],
  si: ['Ya estudiaste otros métodos y sientes que tus creencias te frenan', 'Sientes un llamado espiritual pero no actúas', 'Eres líder, terapeuta, médico holístico o coach y quieres potenciar tus dones'],
  no: ['Crees que el dinero nunca te alcanza y no quieres cambiar esa creencia', 'Culpas a otros de tu situación', 'Buscas fórmulas mágicas sin hacer nada', 'La espiritualidad es solo un pasatiempo para ti'],
  areas: ['Física', 'Mental', 'Emocional', 'Financiera', 'Diversión', 'Profesional', 'Pareja', 'Relaciones', 'Familiar', 'Estilo de vida', 'Creatividad', 'Contribución', 'Espiritual'],
  cta: 'https://wa.link/s43fm8', url: `${XDV}/seminario-de-iniciacion/`
};

export const MAESTRIA = {
  inicio: '2 de abril de 2026', precio: 'USD 13.040',
  bloques: ['Pilares del Gran Maestro', 'Capas de ADN avanzadas', 'Comandos Nucleares', 'Esencias Dimensionales', 'Campo Energético', 'Existencia y conciencia', 'Promesas limitantes de los dogmas', 'Roles y arquetipos de personalidad', 'POAK', 'Singularidad de la conciencia', 'Trascender límites', 'Negocio consciente'],
  meditaciones: ['Del Gran Maestro IRB®', 'Cuerpo Dorado IRB®', 'Elevación de la energía sexual', 'Merkana'],
  certificaciones: [
    { k: 'AD', n: 'Activación de ADN', d: 'Las 12 primeras capas de ADN, los 4 pilares y los 4 comandos, para acompañar a personas, animales y plantas.', c: '#3D8BFF' },
    { k: 'SC', n: 'Sincronización Cuántica', d: 'Desbloquear historias personales o colectivas que frenan resultados en familias, empresas y equipos.', c: '#A35BD9' },
    { k: 'E', n: 'Ergonética', d: 'La nueva certificación (en fase experimental): movimientos con las manos, sonidos y puntos energéticos. Se aprende en 4 a 5 días.', c: '#8BD336', precio: '1.700 (para quienes no tienen certificaciones previas)' }
  ],
  cta: 'https://wa.link/d4msga', url: `${XDV}/gran-maestria-irb/`
};

export const EQUIPO = [
  { n: 'Tatiana Beleño', r: 'Maestra certificada · guía de talleres', d: 'Arquitecta durante 18 años en Bogotá; conoció IRB® en 2018 y hoy se dedica a esta práctica.' },
  { n: 'Vanina Cavallini', r: 'Tutora en Indigo Academy · terapeuta', d: 'Más de 10 años en el mundo editorial antes de su camino en IRB®. Buenos Aires.' },
  { n: 'Diana Patricia Cardozo', r: 'Tutora del Seminario de Iniciación', d: 'Canalizadora de la sesión "Recolectando tus Tesoros".' },
  { n: 'Gina María Zanella Adarme', r: 'Maestra certificada', d: 'Historiadora; inició su carrera en IRB® hace tres años.' },
  { n: 'Mariela Jannette Rengel', r: 'Tutora oficial del Seminario', d: 'Maestra de Reiki desde 2010, se integró a IRB® en 2017.' },
  { n: 'Sharen Albarrán', r: 'Facilitadora del Seminario', d: '34 años de búsqueda personal.' },
  { n: 'Quina Quintero', r: 'Facilitadora', d: 'Maestra certificada en Los Ángeles.' },
  { n: 'Beatriz Elena', r: 'Maestra en Conciencia Plena', d: '20 años de camino espiritual, 4 en IRB®. Sincronizadora cuántica.' },
  { n: 'Javier Alejandro Jiménez', r: 'Maestro en Conciencia Plena', d: 'Certificado en IRB®; acompaña en español, inglés y francés.' },
  { n: 'Edna Lucía Domínguez', r: 'Guía y acompañante', d: 'Maestra certificada en Cali.' }
];

/* Directorio público de maestros certificados (sin teléfonos personales: el contacto va por los canales oficiales). */
export const MAESTROS = [
  ['A. Leticia Avilez', 'AD SC', 'Guadalajara – CDMX', 'México'], ['Alba Lucía Narváez Ordóñez', 'AD SC', 'Cali', 'Colombia'], ['Alba Milena Silva López', 'AD SC', 'Bogotá', 'Colombia'],
  ['Alis Esperanza Ruge Sánchez', 'AD SC', 'Bogotá', 'Colombia'], ['Ana Margarita Arboleda Vergara', 'E SC', 'Bogotá', 'Colombia'], ['Angélica Hernández', 'SC AD', 'Orlando, Florida', 'Estados Unidos'],
  ['Anier Cruz Revilla', 'SC AD E', 'Miami', 'Estados Unidos'], ['Beatriz Alcántara Malagón', 'E AD SC', 'Córdoba, Veracruz', 'México'], ['Beatriz Elena Navia Madriñán', 'AD SC E', 'Cali', 'Colombia'],
  ['Claudia Mesa Güechá', 'E', 'Québec', 'Canadá'], ['Claudia Yamile Hernández Beltrán', 'AD', 'Bogotá', 'Colombia'], ['Cristina Quintero "Quina"', 'AD SC', 'Los Ángeles', 'Estados Unidos'],
  ['Cynthya Milagros Huaranca Ramírez', 'E AD SC', 'Lima', 'Perú'], ['Daniela Castaño Barrientos', 'E SC', 'Medellín', 'Colombia'], ['Diana Caro G.', 'SC', 'Bogotá', 'Colombia'],
  ['Diana Isabel de Antonio', 'AD', 'Madrid', 'España'], ['Diana Milena Cortés', 'AD SC', 'Bogotá', 'Colombia'], ['Diana Patricia Cardozo Vásquez', 'AD SC', 'Bogotá', 'Colombia'],
  ['Dra. Paola Contreras G.', 'SC AD E', 'Bogotá · virtual', 'Colombia'], ['Edica Stella Valencia Rojas', 'E', 'Bogotá', 'Colombia'], ['Edna Lucía Domínguez', 'AD SC', 'Cali', 'Colombia'],
  ['Gina María Zanella Adarme', 'AD SC', 'Bogotá', 'Colombia'], ['Gina Vega', 'AD SC', 'Medellín', 'Colombia'], ['Javier Jiménez', 'AD SC E', 'Bogotá / Francia', 'Francia'],
  ['Karen Bernuy', 'SC AD', 'New Jersey', 'Estados Unidos'], ['Karen Vivas Sarkar', 'AD SC', 'Bogotá', 'Colombia'], ['Karina Pamela Escoto', 'E', 'Pachuca – CDMX', 'México'],
  ['Katia Isabel San Martín C.', 'E SC', 'Lima', 'Perú'], ['Lina Marcela Restrepo Quiceno', 'AD SC', 'Bogotá', 'Colombia'], ['María del Carmen Cerro Gutiérrez', 'AD SC', 'CDMX', 'México'],
  ['María Luisa Melendro', 'AD SC', 'Ibagué', 'Colombia'], ['Mariela Pardo Jaimes', 'AD SC', 'Bogotá', 'Colombia'], ['Mirtha Salas', 'SC', 'Lima', 'Perú'],
  ['Paola Andrea Fonseca', 'SC AD', 'New Jersey', 'Estados Unidos'], ['Paula Giraldo G.', 'AD SC E', 'Cali', 'Colombia'], ['Piedad Franco', 'SC', 'Montreal', 'Canadá'],
  ['Sandra Castro', 'E', 'Florida', 'Estados Unidos'], ['Sonia Imelda Puerto Vanegas', 'AD SC E', 'Bogotá', 'Colombia'], ['Vanina Cavallini', 'AD SC E', 'Buenos Aires', 'Argentina'],
  ['Wendy Lorena Calderón', 'AD SC', 'Bogotá', 'Colombia'], ['Yesua Eleazar Quintero Avilez', 'E SC', 'CDMX', 'México'], ['Yoli Washington', 'SC', 'Houston', 'Estados Unidos']
].map(([n, c, ciudad, pais]) => ({ n, certs: c.split(' '), ciudad, pais }));

/* Países con presencia confirmada (maestros certificados, testimonios y Pioneros del Cambio). */
export const PAISES = [
  { n: 'Bogotá · Colombia', lat: 4.71, lon: -74.07, hub: true },
  { n: 'Ciudad de México', lat: 19.43, lon: -99.13 }, { n: 'Los Ángeles', lat: 34.05, lon: -118.24 }, { n: 'Miami', lat: 25.76, lon: -80.19 },
  { n: 'Nueva Jersey', lat: 40.06, lon: -74.4 }, { n: 'Houston', lat: 29.76, lon: -95.37 }, { n: 'Montreal', lat: 45.5, lon: -73.57 },
  { n: 'Lima', lat: -12.05, lon: -77.04 }, { n: 'Buenos Aires', lat: -34.6, lon: -58.38 }, { n: 'Madrid', lat: 40.42, lon: -3.7 },
  { n: 'Francia', lat: 48.86, lon: 2.35 }, { n: 'Nueva Zelanda · Pioneros del Cambio', lat: -36.85, lon: 174.76 }
];

export const BLOG = [
  ['Cómo la Inteligencia Artificial impacta en la salud al analizar por qué nos enfermamos', '3 ene 2024', 'como-la-inteligencia-artificial-impacta-en-la-salud-al-analizar-por-que-nos-enfermamos'],
  ['Claves para una maternidad divertida desde la Frecuencia del Amor', '3 ene 2024', 'claves-para-una-maternidad-divertida-desde-la-frecuencia-del-amor-y-los-retos-de-una-mama-profesional'],
  ['La cara oculta del Tarot que revela cómo ayudar a la Humanidad', '3 ene 2024', 'la-cara-oculta-del-tarot-que-revela-como-ayudar-a-la-humanidad'],
  ['El poder de los fuegos desde IRB® para tus rituales de sanación, limpieza y manifestación', '29 dic 2023', 'el-poder-de-los-fuegos-desde-irb-para-experimentar-tus-rituales-de-sanacion-limpieza-y-manifestacion'],
  ['Sintoniza tu armonía para iniciar tu transformación existencial', '20 dic 2023', 'sintoniza-tu-armonia-para-iniciar-tu-transformacion-existencial-a-traves-de-la-sesion-personalizada-de-irb'],
  ['La revolución de la Ergonética: la nueva certificación de IRB®', '13 dic 2023', 'la-revolucion-de-la-ergonetica-certificacion-de-irb-que-impulsa-la-sanacion-energetica'],
  ['Sumérgete en el mundo del Tarot y descifra cómo ayudar a la Humanidad', '7 dic 2023', 'sumergete-en-el-mundo-del-tarot-y-descifra-como-ayudar-a-la-humanidad'],
  ['¿Cómo impulsar el cierre e inicio del año desde la Frecuencia del Amor?', '2 nov 2023', 'como-impulsar-el-cierre-e-inicio-del-ano-desde-la-frecuencia-del-amor'],
  ['¿Cómo tener amor propio para disfrutar una vida plena?', '2 nov 2023', 'como-tener-amor-propio-para-disfrutar-una-vida-plena'],
  ['Haz tus sueños realidad a través de la sesión personalizada de IRB®', '2 nov 2023', 'haz-tus-suenos-realidad-a-traves-de-la-sesion-personalizada-de-irb'],
  ['El misterio que nunca deja de intrigar: qué hay después de la muerte', '25 oct 2023', 'el-misterio-que-nunca-deja-de-intrigar-que-hay-despues-de-la-muerte'],
  ['Comprueba el poder de las meditaciones guiadas', '18 oct 2023', 'comprueba-el-poder-de-las-meditaciones-guiadas'],
  ['Cómo tener un estilo de vida de alto rendimiento', '18 oct 2023', 'como-tener-un-estilo-de-vida-de-alto-rendimiento'],
  ['Descifrando qué es el miedo a través de curiosidades interesantes', '15 oct 2023', 'descifrando-que-es-el-miedo-a-traves-de-curiosidades-interesantes']
].map(([t, f, s]) => ({ t, f, url: `${XDV}/${s}/` }));

export const LINEAS = [
  { n: 'Admisiones', tel: '+57 310 428 3751', wa: '573104283751' },
  { n: 'Soporte', tel: '+57 320 883 2967', wa: '573208832967' },
  { n: 'Agendar sesiones', tel: '+57 321 304 2822', wa: '573213042822' },
  { n: 'Facturación', tel: '+57 320 205 6007', wa: '573202056007' }
];

export const REDES = {
  instagram: 'https://www.instagram.com/ximenaduquevalencia/', facebook: 'https://www.facebook.com/XimenaDuqueV',
  youtube: 'https://www.youtube.com/channel/UCMvLj7-kvys86EhZ4cZJ0DA', spotify: 'https://open.spotify.com/show/2asM4q4OVV6xT19h9BjPSo',
  pioneros: 'https://pionerosdelcambio.com/', retiro: 'https://irbximena.com/pg/retiro/acceder/', testimonios: 'https://lanz.ximenaduquevalencia.com/codigos-sagrados-de-manifestacion-testimonios-g40/'
};

/* Datos de formato para las tarjetas (solo lo que dice cada producto en el sitio original). */
export const FORMATO = { talleres: 'Taller online', meditaciones: 'Meditación guiada', musica: 'Álbum', conferencias: 'Conferencia', libro: 'Libro', gratis: 'Gratis' };
export const META = {
  't-empresa': '8 entrenamientos', 't-miedos': 'Incluye meditación', 'm-cumple': '52 días de práctica', 'm-luz': '44 días de práctica',
  'a-13capas': '12 pistas', 'a-indigo': 'Danza Hindi + 13 mantras', 'a-reevolucion': '2 meditaciones', 'g-13miedo': '13 videos · 120 min'
};

/* Portadas reales (Drive de diseño, optimizadas en media/drive). Las demás usan la portada generativa. */
const COVERS = {
  't-riqueza': 'p-riqueza-taller', 'm-riqueza': 'p-riqueza-med', 't-empresa': 'p-empresa', 't-salud': 'p-salud', 'c-estres': 'p-estres',
  'm-kundalini': 'p-kundalini', 't-amor': 'p-amor', 't-relaciones': 'p-relaciones', 'c-red': 'p-interconexion', 'm-cumple': 'p-cumple'
};
PRODUCTOS.forEach(p => { if (COVERS[p.id]) p.cover = `media/drive/${COVERS[p.id]}.webp`; });

/* número de cada producto dentro de su categoría (aparece en la portada: N° 01, N° 02…) */
{ const k = {}; PRODUCTOS.forEach(p => { k[p.cat] = (k[p.cat] || 0) + 1; p._n = k[p.cat]; }); }
