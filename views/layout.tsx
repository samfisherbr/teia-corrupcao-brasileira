/**
 * Layout raiz do Next.js (envolve todas as páginas de um idioma). Usado pelos
 * três layouts de rota — app/(pt)/layout.tsx, app/en/layout.tsx e
 * app/es/layout.tsx —, cada um passando o seu `locale` (lib/i18n.ts).
 *  - metadata: título/descrição da aba e de compartilhamento, e o ícone.
 *    metadataBase faz URLs canônicas e do sitemap usarem o domínio real.
 *  - <html lang="…" className="dark">: idioma da página (leitores de tela,
 *    tradutor do navegador, busca) e tema escuro do Tailwind.
 *  - I18nProvider: entrega o idioma aos componentes do navegador (useI18n).
 *  - Google AdSense: toda página leva a meta tag de verificação
 *    `google-adsense-account` e o script do AdSense, com o ID de editor de
 *    lib/site.ts (ADSENSE_CLIENT). O script é inserido por
 *    components/AdSenseLoader.tsx depois que a página carrega; no EEE, Reino
 *    Unido e Suíça os anúncios ficam pausados até o consentimento. Isso basta para o Google verificar
 *    o site e para os Anúncios automáticos. O bloco de anúncio dos dossiês
 *    (InArticleAd) usa o ID de ADSENSE_SLOTS, no mesmo arquivo. A página do
 *    grafo não tem anúncio (ver ADSENSE_SLOTS).
 */
import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Fraunces, IBM_Plex_Mono, Newsreader } from 'next/font/google';
import '@/app/globals.css';
import { LOCALE_INFO, type Locale } from '@/lib/i18n';
import { getMessages } from '@/messages';
import { I18nProvider } from '@/components/I18nProvider';
import AdSenseLoader from '@/components/AdSenseLoader';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import TabBar from '@/components/site/TabBar';
import SvgDefs from '@/components/site/SvgDefs';
import { ADSENSE_CLIENT, SITE_DOMAIN, SITE_NAME, THEME_KEY } from '@/lib/site';

/**
 * Fontes servidas pelo próprio site (next/font baixa os arquivos no build):
 *   Fraunces ......... títulos e números (--font-display)
 *   Newsreader ....... texto corrido (--font-body)
 *   IBM Plex Mono .... rótulos, datas e dados (--font-plex-mono)
 * Os nomes de variável são lidos em app/globals.css e app/site.css.
 */
const display = Fraunces({ subsets: ['latin'], display: 'swap', axes: ['opsz'], variable: '--font-display' });
const body = Newsreader({ subsets: ['latin'], display: 'swap', axes: ['opsz'], style: ['normal', 'italic'], variable: '--font-body' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], display: 'swap', weight: ['400', '500', '600'], variable: '--font-plex-mono' });

/**
 * Aplica o tema escolhido (claro/escuro) ANTES da primeira pintura, para a
 * página não piscar no tema errado. Sem escolha, vale o tema do sistema
 * (prefers-color-scheme, tratado no CSS). Ver components/site/ThemeToggle.tsx.
 */
const THEME_SCRIPT = `(function(){try{var v=localStorage.getItem('${THEME_KEY}');if(v==='light'||v==='dark')document.documentElement.setAttribute('data-theme',v)}catch(e){}})()`;

export const layoutViewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4efe6' },
    { media: '(prefers-color-scheme: dark)', color: '#111214' },
  ],
};

export function layoutMetadata(locale: Locale): Metadata {
  const t = getMessages(locale);
  return {
    metadataBase: new URL(`https://${SITE_DOMAIN}`),
    title: SITE_NAME,
    description: t.site.defaultDescription,
    icons: {
      icon: '/icon.svg',
      shortcut: '/icon.svg',
      apple: '/apple-touch-icon.png',
    },
    // Padrão de compartilhamento (WhatsApp, X…) para todas as páginas; cada
    // página pode sobrescrever. A imagem vem de views/og-image.tsx.
    openGraph: { siteName: SITE_NAME, locale: LOCALE_INFO[locale].og, type: 'website' },
    twitter: { card: 'summary_large_image' },
    // Libera prévia grande de imagem e trecho sem limite nos resultados do
    // Google: sem `max-image-preview:large` o Discover não mostra o cartão com
    // imagem grande.
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    },
    other: { 'google-adsense-account': ADSENSE_CLIENT },
  };
}

export default function LocaleLayout({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: o script de tema muda data-theme antes do React hidratar.
    <html lang={LOCALE_INFO[locale].tag} className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- App Router: <head> no layout raiz é o lugar certo do script de tema. */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <I18nProvider locale={locale}>
          <SvgDefs />
          <SiteHeader />
          <main className="wrap">{children}</main>
          <SiteFooter locale={locale} />
          <TabBar />
        </I18nProvider>
        {/* Script do AdSense: depois da página e, no EEE/Reino Unido/Suíça, anúncios só após consentimento. */}
        <AdSenseLoader />
      </body>
    </html>
  );
}
