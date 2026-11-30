/**
 * Dados institucionais usados nas páginas Sobre, Privacidade e Termos.
 * Altere aqui uma vez e as três páginas se atualizam.
 */

/** Nome do projeto como aparece nos textos. É a marca: não é traduzido nos outros idiomas. */
export const SITE_NAME = 'Teia da Corrupção';

/**
 * Domínio público (sem https://). Defina NEXT_PUBLIC_SITE_DOMAIN no Cloudflare
 * Pages ou troque o valor padrão abaixo pelo domínio real.
 */
export const SITE_DOMAIN = process.env.NEXT_PUBLIC_SITE_DOMAIN || 'teiadacorrupcao.io';

/**
 * Responsável editorial pelo conteúdo do site. Aparece na página Sobre, na
 * linha "Edição" de cada dossiê e nos dados estruturados (author) dos dossiês
 * e da página Sobre.
 */
export const EDITOR = {
  name: 'Paulo Henrique de Oliveira Neto',
  givenName: 'Paulo Henrique',
  familyName: 'de Oliveira Neto',
} as const;

/** E-mail para dúvidas, correções e pedidos relativos à LGPD. */
export const CONTACT_EMAIL = 'teiadacorrupcao@gmail.com';

/**
 * Data (AAAA-MM-DD) da última revisão dos textos legais — atualize ao mudá-los.
 * As páginas escrevem a data por extenso no idioma de cada uma.
 */
export const LEGAL_LAST_UPDATED = '2026-11-19';

/**
 * id da seção de texto da página inicial, logo abaixo do grafo (views/home.tsx).
 * Alvo do botão "Como ler o mapa" (GraphApp) e do item do menu do grafo.
 */
export const HOME_TEXT_ID = 'sobre-o-mapa';

/** id do grafo na página inicial; alvo do link "Voltar ao mapa" no texto abaixo dele. */
export const HOME_MAP_ID = 'mapa';

/**
 * ID de editor do Google AdSense (público: aparece no HTML de toda página).
 * Usado no script (components/AdSenseLoader.tsx), na meta tag de verificação (views/layout.tsx) e nos blocos
 * de anúncio. NEXT_PUBLIC_ADSENSE_CLIENT, se definida, tem prioridade.
 * Ao trocar de ID, atualize também public/ads.txt (arquivo de texto fixo).
 */
export const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || 'ca-pub-5667235064220150';

/**
 * IDs dos blocos de anúncio criados no AdSense (Anúncios → Por bloco).
 *  - inArticle: anúncio no artigo (fluido) dos dossiês, em
 *    components/InArticleAd.tsx.
 * A página do grafo NÃO tem anúncio: é um <canvas>, quase sem texto legível,
 * e a política do AdSense veta anúncio em tela sem conteúdo do editor
 * ("Inventory value"). O bloco "Network graph" (2182726962) do AdSense
 * ficou sem uso.
 */
export const ADSENSE_SLOTS = {
  inArticle: '1991155274',
  /**
   * Vertical fixo 160×600 (Wide Skyscraper), lateral direita de Infográficos,
   * Glossário e dossiês (components/SideRailAd.tsx). Vazio = sem anúncio.
   * Crie o bloco no AdSense e coloque o ID em NEXT_PUBLIC_ADSENSE_SLOT_SIDE_RAIL
   * (ou aqui).
   */
  sideRail: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDE_RAIL?.trim() || '',
} as const;
