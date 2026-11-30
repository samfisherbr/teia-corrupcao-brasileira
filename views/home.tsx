/**
 * ============================================================================
 * PÁGINA INICIAL (/, /en, /es) — parte do SERVIDOR
 * (rotas: app/(pt)/page.tsx, app/en/page.tsx, app/es/page.tsx)
 * ============================================================================
 * Renderizada no servidor a cada visita (force-dynamic, nas rotas), porque os
 * textos vêm do D1. Os dados ficam no cache de borda (lib/edgeCache.ts). Duas camadas:
 *
 *  1. <GraphApp />: a aplicação interativa (components/GraphApp.tsx), que
 *     roda no navegador e ocupa a primeira tela inteira.
 *  2. Texto em HTML, VISÍVEL, logo abaixo do grafo (rolando a página, pelo
 *     botão "Como ler o mapa" na base do grafo em telas ≥ 1024px, ou pelo
 *     item de mesmo nome no menu "Termos & Privacidade"): o que é o mapa, como lê-lo,
 *     os dossiês revisados por último, as últimas correções e a lista de
 *     todos os dossiês. O grafo é um <canvas> — busca, leitores de tela e o
 *     AdSense não leem nada dele; este texto é o conteúdo legível da página.
 *     Esta página não tem anúncio (ver ADSENSE_SLOTS em lib/site.ts).
 *
 * Rolagem: o contêiner externo tem overflow-hidden — o visitante não chega ao
 * texto rolando; só pelo botão/item de menu (âncora), e volta pelo link
 * "Voltar ao mapa". O texto continua no HTML para os rastreadores.
 *
 * Os dossiês e as correções vêm do D1 (loadDossierCatalog, loadCorrections em
 * lib/db.ts): uma edição no banco aparece aqui em até 10 minutos, sem deploy.
 * Banco fora do ar: o grafo e os textos fixos saem normalmente; só as listas
 * de dossiês e correções somem. Quantos itens mostrar: RECENT_DOSSIERS e
 * RECENT_CORRECTIONS.
 * ============================================================================
 */
import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import GraphApp from '@/components/GraphApp';
import StatusList from '@/content/legal/StatusList';
import { ConsentGate, ConsentSettingsButton } from '@/components/ConsentSettings';
import { loadCorrections, loadDossierCatalog } from '@/lib/db';
import { fallbackSchemeTitle } from '@/lib/dossiers';
import { formatDate } from '@/lib/format';
import { NODE_STYLE } from '@/lib/graphConfig';
import { schemePath } from '@/lib/schemes';
import { HOME_MAP_ID, HOME_TEXT_ID, SITE_NAME } from '@/lib/site';
import { DEFAULT_LOCALE, LOCALE_INFO, alternatesFor, localePath, type Locale } from '@/lib/i18n';
import { getMessages } from '@/messages';
import type { NodeType } from '@/types/graph';

/** Quantos dossiês (revisados por último) e correções aparecem no texto da página. */
const RECENT_DOSSIERS = 6;
const RECENT_CORRECTIONS = 3;

/** Primeira frase de um texto, para resumo ("A. B." → "A."). */
const firstSentence = (text: string): string => {
  const i = text.indexOf('. ');
  return i === -1 ? text : text.slice(0, i + 1);
};

export function homeMetadata(locale: Locale): Metadata {
  const t = getMessages(locale);
  return {
    title: `${SITE_NAME} — ${t.site.tagline}`,
    description: t.site.description,
    alternates: alternatesFor(locale, '/'),
    // `openGraph` da página SUBSTITUI o do layout (mescla rasa do Next): repita siteName e locale.
    openGraph: {
      title: SITE_NAME,
      description: t.site.description,
      url: localePath(locale, '/'),
      type: 'website',
      siteName: SITE_NAME,
      locale: LOCALE_INFO[locale].og,
    },
  };
}

export default async function HomeView({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const [catalog, allCorrections] = await Promise.all([loadDossierCatalog(locale), loadCorrections(locale)]);
  const titles = catalog?.titles ?? {};
  const details = catalog?.dossiers ?? {};
  const tag = LOCALE_INFO[locale].tag;
  const ptTag = LOCALE_INFO[DEFAULT_LOCALE].tag;
  const href = (path: string) => localePath(locale, path);

  const dossierIds = Object.keys(details);
  const dossiers = dossierIds.map((id) => ({ id, title: fallbackSchemeTitle(id, titles) })).sort((a, b) =>
    a.title.localeCompare(b.title, tag)
  );

  // Revisados por último primeiro (empate: título).
  const recent = dossiers
    .map(({ id, title }) => ({ id, title, d: details[id] }))
    .sort((a, b) => b.d.reviewedAt.localeCompare(a.d.reviewedAt) || a.title.localeCompare(b.title, tag))
    .slice(0, RECENT_DOSSIERS);

  // Mesma ordem de /correcoes (já vem do banco: mais recentes primeiro).
  const corrections = (allCorrections ?? []).slice(0, RECENT_CORRECTIONS).map((c, i) => ({ ...c, i }));

  const h2 = 'text-lg font-semibold text-slate-100';
  const link = 'text-cyan-400 hover:text-cyan-200 hover:underline';

  return (
    // motion-safe:scroll-smooth — "Como ler o mapa" (link #HOME_TEXT_ID) DESLIZA
    // até o texto em vez de pular: dá para ver que o grafo continua logo acima.
    // Quem pediu menos movimento ao sistema (prefers-reduced-motion) mantém o salto.
    // overflow-hidden: o visitante NÃO rola até o texto (nem pela roda, nem pelo
    // toque, nem ao fim de um painel). O texto segue no HTML, visível e sem
    // display:none (AdSense/Google leem). Só a navegação por âncora (#HOME_TEXT_ID
    // e #HOME_MAP_ID) move este contêiner: o botão "Como ler o mapa" e o link de volta.
    <div className="relative h-dvh w-full overflow-hidden bg-surface-canvas motion-safe:scroll-smooth">
      <div id={HOME_MAP_ID}>
        <GraphApp />
      </div>

      <div id={HOME_TEXT_ID} className="w-full border-t border-slate-800 px-4 sm:px-8 py-12 text-slate-300 select-text">
        <div className="max-w-3xl mx-auto space-y-10 text-sm leading-relaxed">
          <a href={`#${HOME_MAP_ID}`} className={`inline-block text-xs font-mono ${link}`}>
            ← {t.home.backToMap}
          </a>
          <header className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">{t.home.h1(SITE_NAME)}</h1>
            <p className="text-base text-slate-300">{t.site.description}</p>
          </header>

          <section className="space-y-3">
            <h2 className={h2}>{t.home.aboutMapTitle}</h2>
            <p>{t.home.aboutMapBody}</p>
          </section>

          <section className="space-y-4">
            <h2 className={h2}>{t.home.howToReadTitle}</h2>
            <p>{t.home.circlesIntro}</p>
            <ul className="space-y-1.5">
              {(Object.keys(NODE_STYLE) as NodeType[]).map((type) => (
                <li key={type} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 w-2.5 h-2.5 rounded-full inline-block shrink-0"
                    style={{ backgroundColor: NODE_STYLE[type].color }}
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-slate-100">{t.nodeType[type].label}</strong>: {t.home.nodeTypeHelp[type]}
                  </span>
                </li>
              ))}
            </ul>
            <p>{t.home.linesIntro}</p>
            <StatusList locale={locale} />
            <p>{t.home.legalNote}</p>
            <p>{t.home.howToUse}</p>
          </section>

          {recent.length > 0 && (
            <section className="space-y-4">
              <h2 className={h2}>{t.home.recentTitle}</h2>
              <ul className="space-y-3">
                {recent.map(({ id, title, d }) => (
                  <li key={id} className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                    <Link href={href(schemePath(id))} prefetch={false} className={`block font-bold ${link}`}>
                      {title}
                    </Link>
                    <p lang={d.translationPending ? ptTag : undefined} className="text-slate-300">
                      {firstSentence(d.context)}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500">
                      {t.home.reviewedOn}{' '}
                      <time dateTime={d.reviewedAt}>{formatDate(d.reviewedAt, locale) ?? d.reviewedAt}</time>
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {corrections.length > 0 && (
            <section className="space-y-4">
              <h2 className={h2}>{t.home.correctionsTitle}</h2>
              <ol className="space-y-3">
                {corrections.map((c) => (
                  <li key={c.i} className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono">
                      <time dateTime={c.date} className="font-bold text-slate-300">
                        {formatDate(c.date, locale) ?? c.date}
                      </time>
                      <span className="px-2 py-0.5 rounded-sm border border-slate-700 bg-slate-800 text-slate-300 uppercase tracking-wider text-[10px]">
                        {t.corrections.kind[c.kind]}
                      </span>
                      {c.schemeId && (
                        <Link href={href(schemePath(c.schemeId))} prefetch={false} className={`font-sans text-xs font-bold ${link}`}>
                          {fallbackSchemeTitle(c.schemeId, titles)}
                        </Link>
                      )}
                    </div>
                    <p lang={c.isTranslated ? undefined : ptTag}>{c.text}</p>
                  </li>
                ))}
              </ol>
              <Link href={href('/correcoes')} prefetch={false} className={`inline-block text-xs font-mono ${link}`}>
                {t.home.seeAllCorrections}
              </Link>
            </section>
          )}

          {dossiers.length > 0 && (
          <nav aria-label={t.home.dossiersNav} className="space-y-4">
            <h2 className={h2}>{t.home.dossiersNav}</h2>
            <p>
              <Link href={href('/esquemas')} className={link}>
                {t.home.allSchemes}
              </Link>
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
              {dossiers.map((d) => (
                <li key={d.id}>
                  <Link href={href(schemePath(d.id))} prefetch={false} className={link}>
                    {d.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          )}

          <nav aria-label={t.home.aboutNav} className="pt-6 border-t border-slate-800">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-mono">
              <li><Link href={href('/about')} prefetch={false} className={link}>{t.home.aboutLink}</Link></li>
              <li><Link href={href('/correcoes')} prefetch={false} className={link}>{t.common.correctionsAndUpdates}</Link></li>
              <li><Link href={href('/privacy')} prefetch={false} className={link}>{t.common.privacyPolicy}</Link></li>
              <li><Link href={href('/terms')} prefetch={false} className={link}>{t.common.termsOfUse}</Link></li>
              <ConsentGate>
                <li><ConsentSettingsButton className={link}>{t.common.consentSettings}</ConsentSettingsButton></li>
              </ConsentGate>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}
