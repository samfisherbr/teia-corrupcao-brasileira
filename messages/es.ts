/**
 * TEXTOS DA INTERFACE — ESPANHOL (ESPANHA).
 * Mesmas chaves de messages/pt.ts (o TypeScript reprova o build se faltar
 * alguma). "Esquema" (de corrupção) = "trama" no uso da Espanha.
 */
import type { Messages } from './pt';
import { newsEs } from './news.es';

export const es: Messages = {
  site: {
    tagline: 'mapa interactivo de las tramas de corrupción en Brasil',
    description:
      'Mapa interactivo de las tramas de corrupción en Brasil desde 1989: políticos, partidos, empresas y operadores, con la situación judicial y la fuente de cada vínculo.',
    defaultDescription: 'Mapa de las redes de relaciones en las investigaciones de corrupción en Brasil',
    ogAlt: 'Teia da Corrupção: mapa interactivo de las tramas de corrupción en Brasil',
    ogEyebrow: 'Mapa interactivo',
    ogTitle: 'Tramas de corrupción en Brasil, de 1989 a hoy',
    ogFooter: 'La situación judicial y la fuente de cada vínculo',
    ogDossier: 'Dosier',
  },

  news: newsEs,

  common: {
    backToPanel: 'Volver al mapa',
    close: 'Cerrar',
    clearSearch: 'Borrar búsqueda',
    advertising: 'Publicidad',
    tryAgain: 'Reintentar',
    notAvailable: 'N/D',
    correctionsAndUpdates: 'Correcciones y actualizaciones',
    termsOfUse: 'Términos de uso',
    privacyPolicy: 'Política de privacidad',
    consentSettings: 'Privacidad y cookies',
  },

  language: {
    label: 'Idioma',
  },

  nodeType: {
    scheme: { label: 'Trama de corrupción', plural: 'Tramas de corrupción' },
    party: { label: 'Partido', plural: 'Partidos' },
    company: { label: 'Empresa', plural: 'Empresas' },
    politician: { label: 'Político', plural: 'Políticos' },
    operator: { label: 'Operador', plural: 'Operadores' },
  },

  status: {
    confirmed: 'Hechos documentados',
    under_investigation: 'En investigación',
    convicted_appealing: 'Condenados (cabe recurso)',
    convicted_final: 'Condenados (sentencia firme)',
    annulled: 'Condenas anuladas',
    acquitted: 'Absueltos',
  },


  schemesIndex: {
    metaTitle: 'Tramas de corrupción',
    metaDescription:
      'Dosieres de las tramas de corrupción registradas: contexto histórico, funcionamiento, impacto financiero, evolución judicial y fuentes.',
    title: 'Tramas de corrupción',
    intro: (n) =>
      `${n} tramas documentadas, con contexto histórico, funcionamiento, impacto financiero, situación judicial y fuentes, del caso más reciente al más antiguo.`,
    searchLabel: 'Buscar en los dosieres',
    badge: 'Dosier',
  },

  dossier: {
    notFoundTitle: 'Trama no encontrada',
    fallbackDescription: (title) => `Dosier de la trama ${title}.`,
    breadcrumbSchemes: 'Tramas',
    allSchemes: 'Todas las tramas',
    reviewedOn: 'Revisado el',
    editedBy: 'Revisión:',
    impact: 'Impacto:',
    context: 'Contexto histórico y origen',
    mechanism: 'Funcionamiento de la trama',
    who: 'Quién aparece en el caso: papel, situación judicial y fuente',
    whoNote:
      'Cada elemento es una persona, empresa o partido vinculado a la trama. Cuando hay más de un hecho documentado, aparecen en orden cronológico, cada uno con su propia situación judicial y su fuente. Una investigación o una acusación no equivale a una condena, y la anulación de una condena no equivale a una absolución.',
    /** Quantos fatos (vínculos) a entidade tem no esquema; só aparece com 2 ou mais. */
    factsCount: (n: number) => `${n} hechos`,
    amountCited: 'Importe citado:',
    source: 'Fuente:',
    statusCheckedOn: 'Situación comprobada el',
    legal: 'Evolución judicial y situación actual',
    sources: 'Fuentes documentales y reportajes',
    explore: 'Explorar las conexiones en la red',
    translationPending:
      'Este dosier se ha actualizado en portugués y la traducción al español está en revisión. Mientras tanto se muestra el texto original.',
    sourcesInPortuguese: 'Las fuentes citadas están en portugués.',
    share: {
      label: 'Compartir este dosier',
      whatsapp: 'WhatsApp',
      telegram: 'Telegram',
      x: 'X',
      copy: 'Copiar enlace',
      copied: 'Enlace copiado',
      copyFailed: 'No se pudo copiar',
    },
  },

  corrections: {
    metaDescription: (site) =>
      `Registro público de las correcciones y actualizaciones realizadas en los dosieres de ${site}: qué ha cambiado, cuándo y por qué.`,
    intro:
      'Todo cambio de contenido en los dosieres —un error corregido, una nueva resolución judicial, una fuente sustituida o una declaración incluida a petición de una persona citada— queda registrado aquí, con la fecha y el motivo.',
    empty: 'Hasta el momento no se ha registrado ninguna corrección.',
    kind: {
      correcao: 'Corrección',
      atualizacao: 'Actualización',
      direito_de_resposta: 'Derecho de réplica',
    },
    footerBefore: '¿Ha encontrado un error o una resolución más reciente? Escriba a',
    footerMiddle: ', indicando el vínculo y la fuente. Consulte también los',
    footerTerms: 'Términos de uso',
    footerAfter: '(correcciones y derecho de réplica).',
  },

  home: {
    h1: (site) => `${site}: mapa interactivo de las tramas de corrupción en Brasil`,
    legalNote:
      'Cada vínculo del mapa indica la fase judicial en la que se encuentra el hecho. Una investigación o una acusación no equivale a una condena, y la anulación de una condena no equivale a una absolución. El mapa se dibuja como imagen interactiva; el mismo contenido está disponible en texto en los dosieres que siguen.',
    dossiersNav: 'Dosieres de las tramas',
    allSchemes: 'Todas las tramas, de la más reciente a la más antigua',
    aboutNav: 'Sobre el sitio',
    aboutLink: 'Quiénes somos y metodología',
    scrollCue: 'Cómo leer el mapa',
    backToMap: 'Volver al mapa',
    aboutMapTitle: 'Qué es este mapa',
    aboutMapBody:
      'Teia da Corrupção reúne en un solo mapa las grandes tramas de corrupción investigadas en Brasil desde 1989 y las personas, empresas y partidos vinculados a cada una. Cada vínculo indica el papel atribuido a esa entidad, la fase judicial en la que se encuentra el hecho y la fuente pública que lo respalda: resoluciones judiciales, acusaciones de la Fiscalía, informes de comisiones parlamentarias de investigación y reportajes de la prensa de referencia. El objetivo es mostrar cómo se cruzan los casos a lo largo del tiempo sin dar por sentada la culpa: el mapa también registra las absoluciones, las anulaciones y las posiciones de la defensa.',
    howToReadTitle: 'Cómo leer el mapa',
    circlesIntro: 'Cada círculo es una entidad, y el color indica el tipo:',
    nodeTypeHelp: {
      scheme: 'el caso investigado o juzgado, en el centro de cada grupo;',
      party: 'partidos vinculados al caso como institución o a través de afiliados citados;',
      company: 'empresas privadas, empresas estatales y bancos implicados;',
      politician: 'personas que ejercen o ejercieron un mandato o cargo político;',
      operator: 'cambistas, lobistas, asesores y otros intermediarios.',
    },
    linesIntro:
      'Cada línea une una entidad a una trama, y el color muestra la fase judicial de ese vínculo concreto; una misma persona puede haber sido condenada en un caso y absuelta en otro:',
    howToUse:
      'Toque o haga clic en un círculo para resaltar sus vínculos y use «Ver detalles» para leer el papel de cada implicado, la situación judicial y la fuente. En el ordenador, la barra lateral filtra por nombre, año, tipo y estado; los botones Infografías y Glosario muestran los mismos datos en gráficos y en texto.',
    recentTitle: 'Dosieres revisados recientemente',
    reviewedOn: 'Revisado el',
    correctionsTitle: 'Últimas correcciones y actualizaciones',
    seeAllCorrections: 'Ver el registro completo de correcciones',
  },

  notFound: {
    metaTitle: 'Página no encontrada',
    code: 'Error 404',
    title: 'Página no encontrada',
    body: 'Puede que la dirección haya cambiado o que el dosier haya cambiado de nombre.',
    openGraph: 'Abrir la red',
    seeSchemes: 'Ver todas las tramas',
  },

  error: {
    title: 'Algo ha fallado',
    body: 'Se ha producido un error inesperado al montar esta página. Inténtelo de nuevo; si continúa, recargue el sitio.',
    seeSchemes: 'Ver las tramas en texto',
  },

  legal: {
    lastUpdated: 'Última actualización:',
    aboutMetaTitle: 'Quiénes somos',
    aboutMetaDescription: (site) =>
      `Conozca ${site}, un visualizador de las redes de relaciones en los casos de corrupción política en Brasil.`,
    aboutTitle: (site) => `Sobre ${site}`,
    aboutSubtitle: 'Visualizador de redes de corrupción política en Brasil',
    termsTitle: 'Términos de uso',
    termsMetaDescription: (site) => `Términos y condiciones de uso de ${site}.`,
    privacyTitle: 'Política de privacidad',
    privacyMetaDescription: (site) => `Política de privacidad y uso de cookies de ${site}.`,
  },
};
