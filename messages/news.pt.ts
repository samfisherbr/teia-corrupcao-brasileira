/**
 * Textos do layout "jornal" (cabeçalho, mapa, índice, dossiê, Como ler) —
 * PORTUGUÊS. Define o formato: news.en.ts e news.es.ts têm as mesmas chaves
 * (tipo NewsMessages). Entra em messages/pt.ts como `news`.
 */
import type { LinkStatus } from '@/types/graph';
import type { EndBasis, StartBasis } from '@/types/graph';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const newsPt = {
  nav: {
    label: 'Seções',
    map: 'O mapa',
    mapShort: 'Mapa',
    dossiers: 'Dossiês',
    howToRead: 'Como ler',
    search: 'Buscar',
  },
  edition: (date: string) => `Edição de ${date}`,
  theme: {
    label: 'Tema',
    auto: 'automático',
    light: 'claro',
    dark: 'escuro',
  },
  mastSub:
    'Um arquivo público dos esquemas de corrupção no Brasil, de 1989 a hoje, com a situação jurídica de cada vínculo.',
  footer: {
    about: 'Sobre e metodologia',
    sources: 'Os dados vêm de decisões judiciais, denúncias, relatórios de CPI e reportagens; cada vínculo cita a sua fonte.',
  },

  map: {
    fig: 'Fig. 1',
    network: 'Rede',
    timeline: 'Linha do tempo',
    zoomIn: 'Aproximar',
    zoomOut: 'Afastar',
    zoomLevel: 'Nível de zoom',
    recenter: 'Recentrar',
    searchLabel: 'Buscar no mapa',
    searchPlaceholder: 'Buscar político, partido, empresa…',
    loading: 'Carregando o mapa…',
    loadFailed: 'Não foi possível carregar o mapa. Recarregue a página em instantes.',
    captionNet:
      'Os círculos em destaque são os esquemas; ao redor estão as pessoas, empresas e partidos documentados em cada um. A forma indica o tipo e a cor da linha, o estágio jurídico do vínculo. Arraste para mover, use a roda (ou a pinça) para aproximar e clique num elemento para ver os vínculos.',
    captionTimeline:
      'Cada barra vai do início documentado do esquema ao primeiro ato oficial público (ou ao fim documentado) e é dividida pela situação jurídica dos vínculos. Ao fundo, os mandatos presidenciais. Clique numa barra para abrir o dossiê.',
    netAria: (n: number, l: number) => `Rede com ${n} entidades e ${l} vínculos`,
    timelineAria: 'Linha do tempo dos esquemas',
    noDates: (n: number) => plural(n, 'esquema sem datas', 'esquemas sem datas'),
    touchHint: 'Arraste, faça pinça ou toque num elemento',
    links: (n: number) => plural(n, 'vínculo', 'vínculos'),
    entities: (n: number) => plural(n, 'entidade', 'entidades'),
    inNumbers: 'Em números',
    wordSchemes: 'esquemas',
    wordEntities: 'entidades',
    wordLinks: 'vínculos',
    statusTitle: 'Situação jurídica dos vínculos',
    filterHint: 'Clique para mostrar ou ocultar no mapa',
    showAll: 'Mostrar todos',
    typesTitle: 'Tipos de entidade',
    readTitle: 'Como ler',
    readShort:
      'Investigação ou denúncia não equivale a condenação, e anulação de condenação não equivale a absolvição. Cada vínculo traz a fonte e a data em que a situação foi conferida.',
    methodLink: 'Método e legenda completa →',
    close: 'Fechar',
    schemeKick: (period: string) => `Esquema · ${period}`,
    wordScheme: (n: number): string => (n === 1 ? 'esquema' : 'esquemas'),
    wordLink: (n: number): string => (n === 1 ? 'vínculo' : 'vínculos'),
    openDossier: 'Ler o dossiê',
    noDossier: 'Dossiê ainda não publicado.',
  },

  home: {
    recent: 'Revisados recentemente',
    recentKick: (period: string, n: number) => `${period} · ${plural(n, 'entidade', 'entidades')}`,
    reviewedOn: (date: string) => `Revisado em ${date}`,
    indexTitle: 'Índice cronológico dos esquemas',
    indexFoot: (k: number, n: number) => `Os ${k} casos mais recentes de ${n}`,
    seeAll: (n: number) => `Ver os ${n} esquemas →`,
  },

  table: {
    period: 'Período',
    scheme: 'Esquema',
    entities: 'Entidades',
    status: 'Situação dos vínculos',
    entitiesUnit: 'entidades',
    noDate: 'sem data',
  },

  index: {
    title: (n: number) => `Os ${n} esquemas`,
    intro: 'Cada dossiê reúne contexto histórico, funcionamento, impacto financeiro, situação jurídica e fontes.',
    filterLabel: 'Filtrar esquemas',
    filterPlaceholder: 'Filtrar por nome ou pessoa…',
    sort: 'Ordenar',
    sortNew: 'Mais recentes',
    sortOld: 'Mais antigos',
    sortEntities: 'Mais entidades',
    sortReviewed: 'Revisados por último',
    none: (q: string) => `Nenhum esquema com “${q}”.`,
  },

  dossier: {
    kicker: (period: string, n: number) => `Dossiê · ${period} · ${plural(n, 'entidade', 'entidades')}`,
    published: (date: string) => `Publicado em ${date}`,
    reviewed: (date: string) => `Revisado em ${date}`,
    researcher: 'Pesquisa:',
    editor: 'Revisão:',
    impact: 'Impacto',
    tocLabel: 'Seções do dossiê',
    toc: {
      impact: 'Impacto',
      context: 'Contexto e origem',
      mechanism: 'Funcionamento',
      who: (n: number) => `Quem aparece (${n})`,
      legal: 'Situação jurídica',
      sources: (n: number) => `Fontes (${n})`,
    },
    seeOnMap: 'Ver na teia ↗',
    share: 'Compartilhar',
    copyLink: 'Copiar link do dossiê',
    copied: 'Link copiado.',
    copyFailed: 'Não foi possível copiar.',
    who: 'Quem aparece no caso',
    whoNote:
      'Cada linha é um fato documentado, com a situação jurídica e a fonte. Investigação ou denúncia não equivale a condenação, e anulação de condenação não equivale a absolvição.',
    whoHead: { year: 'Ano', role: 'Papel no caso', status: 'Situação e fonte' },
    facts: (n: number) => `${n} fatos`,
    amountCited: 'Valor citado:',
    checkedOn: (date: string) => `conferida em ${date}`,
    noSource: 'sem fonte registrada',
    egoCaption: (n: number) => `As ${plural(n, 'entidade', 'entidades')} do caso. A forma indica o tipo.`,
    legendLinks: 'Situação dos vínculos neste caso',
    legendTypes: 'Tipos',
    datesTitle: 'Datas do esquema',
    start: 'Início',
    exposed: 'Exposição',
    end: 'Fim',
    firstAct: 'Primeiro ato oficial',
    relatedTitle: 'Casos com envolvidos em comum',
    relatedNote: 'Outros esquemas em que aparece ao menos uma pessoa, empresa ou partido deste caso.',
    inCommon: (names: string, more: number) => `Em comum: ${names}${more > 0 ? ` e mais ${more}` : ''}`,
    newer: '← Mais recente',
    older: 'Mais antigo →',
    legal: 'Desdobramentos jurídicos e situação atual',
    sources: 'Fontes documentais e reportagens',
  },

  basis: {
    documented_start: 'início documentado',
    first_known_act: 'primeiro ato conhecido',
    enabling_act: 'ato que viabilizou o esquema',
    documented_end: 'fim documentado',
    police_investigation: 'operação ou inquérito público',
    parliamentary_inquiry: 'CPI instalada',
    oversight: 'órgão de controle',
    court_ruling: 'decisão judicial',
  } satisfies Record<StartBasis | EndBasis, string>,

  statusHelp: {
    confirmed: 'fato documental sem juízo criminal: contrato, filiação, cargo, acordo de leniência.',
    under_investigation: 'investigado, indiciado ou denunciado, sem sentença.',
    convicted_appealing: 'condenado em 1ª ou 2ª instância, com recurso pendente.',
    convicted_final: 'condenação transitada em julgado.',
    annulled: 'condenação anulada por decisão superior, o que não equivale a absolvição.',
    acquitted: 'absolvido no mérito ou denúncia rejeitada.',
  } satisfies Record<LinkStatus, string>,

  howTo: {
    metaTitle: 'Como ler a teia',
    metaDescription:
      'Como ler o mapa da Teia da Corrupção: tipos de entidade, a situação jurídica de cada vínculo, as datas dos esquemas e como usar o mapa.',
    title: 'Como ler a teia',
    toc: { what: 'O que é', shapes: 'As formas', lines: 'As linhas', legal: 'Leitura jurídica', dates: 'As datas', use: 'Como usar o mapa' },
    whatTitle: 'O que é este mapa',
    shapesTitle: 'As formas',
    shapesIntro: 'Cada elemento do mapa é uma entidade. A forma e o preenchimento indicam o tipo:',
    linesTitle: 'As linhas',
    legalTitle: 'Leitura jurídica',
    legalBody:
      'Investigação ou denúncia não equivale a condenação, e anulação de condenação não equivale a absolvição. O mapa registra também as absolvições, as anulações e as posições da defesa, e cada vínculo traz a data em que a situação foi conferida.',
    datesTitle: 'As datas de cada esquema',
    datesBody:
      'O início é quando o esquema começou a operar, segundo a documentação. O fim é quando a atividade parou ou, sem essa data, o primeiro ato oficial público: operação, prisão, CPI instalada, decisão judicial ou relatório de órgão de controle. Reportagem sozinha não conta.',
    useTitle: 'Como usar o mapa',
    useBody:
      'Clique (ou toque) num elemento para destacar os vínculos dele e ler, ao lado, o papel de cada envolvido, a situação jurídica e o ano. A legenda de status filtra as linhas; a busca leva direto a uma pessoa, empresa, partido ou esquema; e a aba Linha do tempo mostra os esquemas em ordem cronológica, sobre os mandatos presidenciais.',
    figCaption: 'As formas usadas no mapa e nas figuras dos dossiês.',
    backToMap: '← Voltar ao mapa',
  },

  search: {
    title: 'Buscar',
    intro: 'Esquemas, políticos, partidos, empresas e operadores.',
    placeholder: 'Ex.: Odebrecht, Mensalão, PSDB…',
    suggestions: 'Sugestões:',
    none: (q: string) => `Nada encontrado para “${q}”.`,
    loading: 'Carregando…',
  },

  ad: { placeholder: (slot: string) => `Anúncio · ${slot}` },
};

export type NewsMessages = typeof newsPt;
