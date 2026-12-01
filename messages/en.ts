/**
 * TEXTOS DA INTERFACE — INGLÊS (REINO UNIDO).
 * Mesmas chaves de messages/pt.ts (o TypeScript reprova o build se faltar
 * alguma). Grafia britânica; rótulos em "sentence case".
 */
import type { Messages } from './pt';
import { newsEn } from './news.en';

export const en: Messages = {
  site: {
    tagline: 'interactive map of corruption schemes in Brazil',
    description:
      'Interactive map of corruption schemes in Brazil since 1989: politicians, parties, companies and operators, with the legal status and the source of every link.',
    defaultDescription: 'Mapping the networks behind corruption investigations in Brazil',
    ogAlt: 'Teia da Corrupção: interactive map of corruption schemes in Brazil',
    ogEyebrow: 'Interactive map',
    ogTitle: 'Corruption schemes in Brazil, from 1989 to today',
    ogFooter: 'The legal status and the source of every link',
    ogDossier: 'Dossier',
  },

  news: newsEn,

  common: {
    backToPanel: 'Back to the map',
    close: 'Close',
    clearSearch: 'Clear search',
    advertising: 'Advertisement',
    tryAgain: 'Try again',
    notAvailable: 'N/A',
    correctionsAndUpdates: 'Corrections and updates',
    termsOfUse: 'Terms of use',
    privacyPolicy: 'Privacy policy',
    consentSettings: 'Privacy and cookie settings',
  },

  language: {
    label: 'Language',
  },

  nodeType: {
    scheme: { label: 'Corruption scheme', plural: 'Corruption schemes' },
    party: { label: 'Party', plural: 'Parties' },
    company: { label: 'Company', plural: 'Companies' },
    politician: { label: 'Politician', plural: 'Politicians' },
    operator: { label: 'Operator', plural: 'Operators' },
  },

  status: {
    confirmed: 'Documented facts',
    under_investigation: 'Under investigation',
    convicted_appealing: 'Convicted (subject to appeal)',
    convicted_final: 'Convicted (final judgment)',
    annulled: 'Convictions annulled',
    acquitted: 'Acquitted',
  },


  schemesIndex: {
    metaTitle: 'Corruption schemes',
    metaDescription:
      'Dossiers on the corruption schemes mapped: historical background, how each worked, financial impact, legal developments and sources.',
    title: 'Corruption schemes',
    intro: (n) =>
      `${n} schemes documented, with historical background, how each worked, financial impact, legal status and sources — from the most recent case to the oldest.`,
    searchLabel: 'Search the dossiers',
    badge: 'Dossier',
  },

  dossier: {
    notFoundTitle: 'Scheme not found',
    fallbackDescription: (title) => `Dossier on the ${title} scheme.`,
    breadcrumbSchemes: 'Schemes',
    allSchemes: 'All schemes',
    reviewedOn: 'Reviewed on',
    editedBy: 'Reviewed by',
    impact: 'Impact:',
    context: 'Historical background and origin',
    mechanism: 'How the scheme worked',
    who: 'Who appears in the case: role, legal status and source',
    whoNote:
      'Each item is a person, company or party linked to the scheme. When more than one fact is documented, they are listed in chronological order, each with its own legal status and source. An investigation or a charge is not a conviction, and the annulment of a conviction is not an acquittal.',
    /** Quantos fatos (vínculos) a entidade tem no esquema; só aparece com 2 ou mais. */
    factsCount: (n: number) => `${n} facts`,
    amountCited: 'Amount cited:',
    source: 'Source:',
    statusCheckedOn: 'Status checked on',
    legal: 'Legal developments and current status',
    sources: 'Documentary sources and press reports',
    explore: 'Explore the connections on the web',
    translationPending:
      'This dossier has been updated in Portuguese and the English translation is being revised. The original text is shown in the meantime.',
    sourcesInPortuguese: 'The sources cited are in Portuguese.',
    share: {
      label: 'Share this dossier',
      whatsapp: 'WhatsApp',
      telegram: 'Telegram',
      x: 'X',
      copy: 'Copy link',
      copied: 'Link copied',
      copyFailed: 'Could not copy',
    },
  },

  corrections: {
    metaDescription: (site) =>
      `Public record of the corrections and updates made to the ${site} dossiers: what changed, when and why.`,
    intro:
      'Every change of content in the dossiers — an error corrected, a new court ruling, a source replaced or a statement added at the request of a person named — is recorded here, with the date and the reason.',
    empty: 'No corrections recorded so far.',
    kind: {
      correcao: 'Correction',
      atualizacao: 'Update',
      direito_de_resposta: 'Right of reply',
    },
    footerBefore: 'Found an error or a more recent ruling? Write to',
    footerMiddle: ', indicating the link and the source. See also the',
    footerTerms: 'Terms of Use',
    footerAfter: '(corrections and right of reply).',
  },

  home: {
    h1: (site) => `${site}: interactive map of corruption schemes in Brazil`,
    legalNote:
      'Every link on the map shows the legal stage the matter has reached. An investigation or a charge is not a conviction, and the annulment of a conviction is not an acquittal. The map is drawn as an interactive image; the same content is available as text in the dossiers below.',
    dossiersNav: 'Scheme dossiers',
    allSchemes: 'All schemes, from the most recent to the oldest',
    aboutNav: 'About the site',
    aboutLink: 'About and methodology',
    scrollCue: 'How to read the map',
    backToMap: 'Back to the map',
    aboutMapTitle: 'What this map is',
    aboutMapBody:
      'Teia da Corrupção brings together, on a single map, the major corruption schemes investigated in Brazil since 1989 and the people, companies and parties linked to each one. Every link records the role attributed to that entity, the legal stage the matter has reached and the public source that supports it: court rulings, charges brought by prosecutors, congressional inquiry reports and reporting by established news outlets. The aim is to show how the cases intersect over time without presuming guilt: the map also records acquittals, annulled convictions and the positions of the defence.',
    howToReadTitle: 'How to read the map',
    circlesIntro: 'Each circle is an entity, and its colour shows the type:',
    nodeTypeHelp: {
      scheme: 'the case investigated or tried, at the centre of each cluster;',
      party: 'parties linked to the case as an institution or through members who were named;',
      company: 'private companies, state-owned companies and banks involved;',
      politician: 'people who hold or held elected or political office;',
      operator: 'money changers, lobbyists, aides and other intermediaries.',
    },
    linesIntro:
      'Each line links an entity to a scheme, and its colour shows the legal stage of that specific link; the same person may have been convicted in one case and acquitted in another:',
    howToUse:
      'Tap or click a circle to highlight its links and use “Show details” to read each person’s role, the legal status and the source. On a computer, the sidebar filters by name, year, type and status; the Infographics and Glossary buttons show the same data as charts and as text.',
    recentTitle: 'Recently reviewed dossiers',
    reviewedOn: 'Reviewed on',
    correctionsTitle: 'Latest corrections and updates',
    seeAllCorrections: 'See the full corrections log',
  },

  notFound: {
    metaTitle: 'Page not found',
    code: 'Error 404',
    title: 'Page not found',
    body: 'The address may have changed or the dossier may have been renamed.',
    openGraph: 'Open the web',
    seeSchemes: 'See all schemes',
  },

  error: {
    title: 'Something went wrong',
    body: 'An unexpected error occurred while building this page. Try again; if it persists, reload the site.',
    seeSchemes: 'See the schemes as text',
  },

  legal: {
    lastUpdated: 'Last updated:',
    aboutMetaTitle: 'About',
    aboutMetaDescription: (site) =>
      `About ${site}, a viewer of the networks of relationships in political corruption cases in Brazil.`,
    aboutTitle: (site) => `About ${site}`,
    aboutSubtitle: 'A viewer of political corruption networks in Brazil',
    termsTitle: 'Terms of Use',
    termsMetaDescription: (site) => `Terms and conditions of use of ${site}.`,
    privacyTitle: 'Privacy Policy',
    privacyMetaDescription: (site) => `Privacy and cookie policy of ${site}.`,
  },
};
