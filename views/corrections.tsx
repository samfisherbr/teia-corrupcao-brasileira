/**
 * Registro público de correções (/correcoes). Renderizado no servidor a cada
 * visita (force-dynamic, nas rotas) a partir da tabela `corrections` do D1
 * (migração 0012; dados em cache de borda). Para registrar uma correção:
 * INSERT INTO corrections — regras em instructions/dossies_d1.md.
 * Banco fora do ar → erro (500), nunca um registro vazio.
 */
import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { loadCorrections, loadDossierCatalog } from '@/lib/db';
import { fallbackSchemeTitle } from '@/lib/dossiers';
import { formatDate } from '@/lib/format';
import { schemePath } from '@/lib/schemes';
import { CONTACT_EMAIL, SITE_NAME } from '@/lib/site';
import { DEFAULT_LOCALE, LOCALE_INFO, alternatesFor, localePath, type Locale } from '@/lib/i18n';
import { getMessages } from '@/messages';

export function correctionsMetadata(locale: Locale): Metadata {
  const t = getMessages(locale);
  return {
    title: `${t.common.correctionsAndUpdates} | ${SITE_NAME}`,
    description: t.corrections.metaDescription(SITE_NAME),
    alternates: alternatesFor(locale, '/correcoes'),
  };
}

export default async function CorrectionsView({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const [corrections, catalog] = await Promise.all([loadCorrections(locale), loadDossierCatalog(locale)]);
  if (!corrections) throw new Error('[corrections] D1 indisponível');
  const href = (path: string) => localePath(locale, path);
  // Já vem do banco na ordem: mais recentes primeiro; no mesmo dia, a inserida por último primeiro.
  const entries = corrections.map((c, i) => ({ ...c, i }));

  return (
    <div className="textpage">
      <div className="space-y-8">
        <header>
          <h1>{t.common.correctionsAndUpdates}</h1>
          <p className="sub" style={{ fontFamily: 'inherit', fontSize: 17, fontStyle: 'italic', color: 'var(--ink2)' }}>
            {t.corrections.intro}
          </p>
        </header>

        {entries.length === 0 ? (
          <p className="text-sm text-slate-400">{t.corrections.empty}</p>
        ) : (
          <ol className="space-y-3">
            {entries.map((c) => (
              <li key={c.i} className="py-4 border-b border-slate-700 space-y-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono">
                  <time dateTime={c.date} className="font-bold text-slate-300">
                    {formatDate(c.date, locale) ?? c.date}
                  </time>
                  <span className="px-2 py-0.5 rounded-sm border border-slate-700 bg-slate-800 text-slate-300 uppercase tracking-wider text-[10px]">
                    {t.corrections.kind[c.kind]}
                  </span>
                </div>
                {c.schemeId && (
                  <Link href={href(schemePath(c.schemeId))} className="block font-bold text-lg hover:underline" style={{ fontFamily: 'var(--font-display)' }}>
                    {fallbackSchemeTitle(c.schemeId, catalog?.titles)}
                  </Link>
                )}
                {/* Sem tradução: o texto sai em português, marcado como tal para leitores de tela. */}
                <p lang={c.isTranslated ? undefined : LOCALE_INFO[DEFAULT_LOCALE].tag} className="text-base text-slate-300 leading-relaxed">
                  {c.text}
                </p>
              </li>
            ))}
          </ol>
        )}

        <footer className="pt-6 border-t border-slate-800 text-sm text-slate-400 leading-relaxed">
          {t.corrections.footerBefore}{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-cyan-400 hover:underline">
            {CONTACT_EMAIL}
          </a>
          {t.corrections.footerMiddle}{' '}
          <Link href={href('/terms')} className="text-cyan-400 hover:underline">
            {t.corrections.footerTerms}
          </Link>{' '}
          {t.corrections.footerAfter}
        </footer>
      </div>
    </div>
  );
}
