/**
 * ============================================================================
 * PÁGINA INICIAL (/, /en, /es) — primeira página de jornal
 * (rotas: app/(pt)/page.tsx, app/en/page.tsx, app/es/page.tsx)
 * ============================================================================
 * Renderizada no servidor a cada visita (force-dynamic, nas rotas); os dados
 * ficam no cache de borda (lib/edgeCache.ts). De cima para baixo:
 *   1. masthead (nome do site e linha-fina);
 *   2. o mapa ("Fig. 1", components/site/HomeMap.tsx — roda no navegador e
 *      lê /api/graph) com a coluna de números, legenda e ficha da seleção;
 *   3. os dossiês revisados por último;
 *   4. o índice cronológico (os mais recentes; o resto em /esquemas).
 * Todo o texto, exceto o desenho do mapa, sai no HTML (buscadores e leitores
 * de tela leem). Banco fora do ar: o mapa tenta /api/graph sozinho; as listas
 * somem e os números ficam zerados.
 * Esta página não tem anúncio.
 * ============================================================================
 */
import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import CpiSection from '@/components/site/CpiSection';
import HomeMap from '@/components/site/HomeMap';
import SchemeTable, { type SchemeRow } from '@/components/site/SchemeTable';
import { loadDossierCatalog, loadSchemeIndex } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { decimalYear, period } from '@/lib/period';
import { schemePath } from '@/lib/schemes';
import { SITE_NAME } from '@/lib/site';
import { DEFAULT_LOCALE, LOCALE_INFO, alternatesFor, localePath, type Locale } from '@/lib/i18n';
import { getMessages } from '@/messages';

/** Quantos dossiês revisados e quantas linhas do índice aparecem aqui. */
const RECENT_DOSSIERS = 3;
const INDEX_ROWS = 12;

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
  const [index, catalog] = await Promise.all([loadSchemeIndex(locale), loadDossierCatalog(locale)]);
  const href = (path: string) => localePath(locale, path);
  const ptTag = LOCALE_INFO[DEFAULT_LOCALE].tag;

  const schemes = (index?.nodes ?? [])
    .map((n) => ({ n, stats: index!.stats.get(n.id) }))
    .sort((a, b) => (b.n.timeline ? decimalYear(b.n.timeline.start.date) : -1) - (a.n.timeline ? decimalYear(a.n.timeline.start.date) : -1));
  const rows: SchemeRow[] = schemes
    .filter((s) => s.n.timeline)
    .slice(0, INDEX_ROWS)
    .map(({ n, stats }) => ({
      id: n.id,
      href: href(schemePath(n.id)),
      title: n.label,
      period: period(n.timeline),
      entities: stats?.entities ?? 0,
      status: stats?.status ?? {},
    }));
  const recent = schemes
    .filter((s) => catalog?.dossiers[s.n.id])
    .map((s) => ({ ...s, d: catalog!.dossiers[s.n.id] }))
    .sort((a, b) => b.d.reviewedAt.localeCompare(a.d.reviewedAt) || a.n.label.localeCompare(b.n.label, LOCALE_INFO[locale].tag))
    .slice(0, RECENT_DOSSIERS);

  const totals = {
    schemes: schemes.length,
    entities: index ? index.totals.nodes - schemes.length : 0,
    links: index?.totals.links ?? 0,
    status: index?.totals.status ?? {},
  };

  return (
    <>
      <section className="mast">
        <h1>{SITE_NAME}</h1>
        <p>{t.news.mastSub}</p>
      </section>

      <HomeMap totals={totals} />

      {recent.length > 0 && (
        <section className="sec">
          <h2 className="sh">{t.news.home.recent}</h2>
          <div className="cols">
            {recent.map(({ n, stats, d }) => (
              <article key={n.id}>
                <div className="eyebrow">{t.news.home.recentKick(period(n.timeline) ?? t.news.table.noDate, stats?.entities ?? 0)}</div>
                <h3>
                  <Link href={href(schemePath(n.id))} prefetch={false}>
                    {n.label}
                  </Link>
                </h3>
                <p lang={d.translationPending ? ptTag : undefined}>{n.summary ?? d.context.split('. ')[0]}</p>
                <time className="datel" dateTime={d.reviewedAt}>
                  {t.news.home.reviewedOn(formatDate(d.reviewedAt, locale) ?? d.reviewedAt)}
                </time>
              </article>
            ))}
          </div>
        </section>
      )}

      {rows.length > 0 && (
        <section className="sec">
          <h2 className="sh">{t.news.home.indexTitle}</h2>
          <SchemeTable rows={rows} t={t} />
          <div className="foot">
            <span className="datel">{t.news.home.indexFoot(rows.length, schemes.length)}</span>
            <Link className="more-link" href={href('/esquemas')}>
              {t.news.home.seeAll(schemes.length)}
            </Link>
          </div>
        </section>
      )}

      <CpiSection locale={locale} />
    </>
  );
}
