/**
 * Índice de esquemas (/esquemas, /en/esquemas, /es/esquemas): todos os
 * esquemas do banco, do mais recente ao mais antigo, com período, número de
 * entidades e a barra de situação jurídica dos vínculos. O filtro e a ordem
 * rodam no navegador (components/site/SchemeIndexList.tsx) sobre as linhas
 * que já chegam no HTML.
 */
import React from 'react';
import type { Metadata } from 'next';
import { loadDossierCatalog, loadSchemeIndex } from '@/lib/db';
import { decimalYear, period } from '@/lib/period';
import { schemePath } from '@/lib/schemes';
import { normalizeText } from '@/lib/graphConfig';
import { SITE_NAME } from '@/lib/site';
import { alternatesFor, localePath, type Locale } from '@/lib/i18n';
import { getMessages } from '@/messages';
import SchemeIndexList, { type IndexItem } from '@/components/site/SchemeIndexList';

export function schemesIndexMetadata(locale: Locale): Metadata {
  const t = getMessages(locale);
  return {
    title: `${t.schemesIndex.metaTitle} | ${SITE_NAME}`,
    description: t.schemesIndex.metaDescription,
    alternates: alternatesFor(locale, '/esquemas'),
  };
}

export default async function SchemesIndexView({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const [index, catalog] = await Promise.all([loadSchemeIndex(locale), loadDossierCatalog(locale)]);
  // Banco fora do ar: erro (500), não uma lista vazia que os robôs guardariam.
  if (!index || !catalog) throw new Error('[schemes-index] D1 indisponível');
  const items: IndexItem[] = index.nodes
    .slice()
    .sort((a, b) => (b.timeline ? decimalYear(b.timeline.start.date) : -1) - (a.timeline ? decimalYear(a.timeline.start.date) : -1))
    .map((n, order) => {
      const d = catalog.dossiers[n.id];
      const st = index.stats.get(n.id);
      return {
        id: n.id,
        href: localePath(locale, schemePath(n.id)),
        title: n.label,
        period: period(n.timeline),
        entities: st?.entities ?? 0,
        status: st?.status ?? {},
        order,
        reviewedAt: d?.reviewedAt ?? null,
        terms: normalizeText([n.label, n.summary, d?.impact, d?.context, d?.mechanism, d?.legalStatus, ...(index.entityTerms.get(n.id) ?? [])].filter(Boolean).join(' ')),
      };
    });

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{t.news.index.title(items.length)}</h1>
          <p>{t.news.index.intro}</p>
        </div>
      </div>
      <SchemeIndexList items={items} />
    </>
  );
}
