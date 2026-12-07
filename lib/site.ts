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
 * linha "Revisão" de cada dossiê e nos dados estruturados (author) dos dossiês
 * e da página Sobre.
 */
export const EDITOR = {
  name: 'Paulo Neto',
  givenName: 'Paulo',
  familyName: 'Neto',
} as const;

/** E-mail para dúvidas, correções e pedidos relativos à LGPD. */
export const CONTACT_EMAIL = 'teiadacorrupcao@gmail.com';

/**
 * Data (AAAA-MM-DD) da última revisão dos textos legais — atualize ao mudá-los.
 * As páginas escrevem a data por extenso no idioma de cada uma.
 */
export const LEGAL_LAST_UPDATED = '2026-12-01';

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
 * A página inicial (mapa) NÃO tem anúncio: o mapa é um desenho, e a política
 * do AdSense veta anúncio em tela sem conteúdo do editor ("Inventory value").
 */
export const ADSENSE_SLOTS = {
  inArticle: '1991155274',
  /**
   * Bloco de display na coluna esquerda dos dossiês, abaixo de "Copiar link
   * do dossiê" (components/site/AdUnit.tsx). Crie no AdSense um bloco de
   * DISPLAY RESPONSIVO e ponha o ID em NEXT_PUBLIC_ADSENSE_SLOT_DOSSIER_RAIL
   * (variável de build). Vazio = sem anúncio.
   */
  dossierRail: process.env.NEXT_PUBLIC_ADSENSE_SLOT_DOSSIER_RAIL?.trim() || '',
  /**
   * Bloco de display da página Como ler: na coluna esquerda (telas largas) ou
   * depois da primeira seção (celular). Também DISPLAY RESPONSIVO, em
   * NEXT_PUBLIC_ADSENSE_SLOT_HOW_TO_READ. Vazio = sem anúncio.
   */
  howToRead: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOW_TO_READ?.trim() || '',
  /**
   * Bloco de display da página Infográficos: coluna esquerda (telas largas) ou
   * depois da primeira figura (celular). DISPLAY RESPONSIVO, em
   * NEXT_PUBLIC_ADSENSE_SLOT_INFOGRAPHICS. Vazio = sem anúncio.
   */
  infographics: process.env.NEXT_PUBLIC_ADSENSE_SLOT_INFOGRAPHICS?.trim() || '',
} as const;

/** Chave do localStorage com o tema escolhido ("light" | "dark"; ausente = automático). */
export const THEME_KEY = 'teia-theme';
