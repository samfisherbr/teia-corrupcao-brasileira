/**
 * Página "Como ler" (/como-ler, /en/como-ler, /es/como-ler): o que é o mapa,
 * as formas dos tipos de entidade, as cores das linhas (status jurídico, com a
 * contagem atual do banco), a leitura jurídica, as datas e como usar o mapa.
 *
 * Layout igual ao dos dossiês: coluna esquerda com as seções e o anúncio da
 * coluna (ADSENSE_SLOTS.howToRead); em telas estreitas o mesmo bloco aparece
 * depois da primeira seção (AdUnit "inline").
 */
import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { loadSchemeIndex } from '@/lib/db';
import { STATUS_ORDER } from '@/lib/period';
import { ADSENSE_SLOTS, SITE_NAME } from '@/lib/site';
import { alternatesFor, localePath, type Locale } from '@/lib/i18n';
import { getMessages } from '@/messages';
import { NodeShape, TYPE_ORDER, TypeIcon } from '@/components/site/NodeShape';
import { PageRail, SectionChips } from '@/components/site/DossierRail';
import AdUnit from '@/components/site/AdUnit';

export function howToReadMetadata(locale: Locale): Metadata {
  const t = getMessages(locale);
  return {
    title: `${t.news.howTo.metaTitle} | ${SITE_NAME}`,
    description: t.news.howTo.metaDescription,
    alternates: alternatesFor(locale, '/como-ler'),
  };
}

export default async function HowToReadView({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const h = t.news.howTo;
  // Contagens são complemento: sem banco, a página sai sem números.
  const index = await loadSchemeIndex(locale);
  const status = index?.totals.status ?? {};
  const sections = [
    { id: 'o-que-e', label: h.toc.what },
    { id: 'formas', label: h.toc.shapes },
    { id: 'linhas', label: h.toc.lines },
    { id: 'leitura', label: h.toc.legal },
    { id: 'datas', label: h.toc.dates },
    { id: 'uso', label: h.toc.use },
  ];
  // Amostra das formas para a figura da direita.
  const sample = TYPE_ORDER.map((ty, i) => ({ ty, x: 40 + i * 52 }));

  return (
    <>
      <SectionChips sections={sections} />
      <div className="dpage">
        <PageRail sections={sections} slot={ADSENSE_SLOTS.howToRead} adName="como ler" label={h.title} />
        <article className="dos method">
          <h1>{h.title}</h1>
          <h2 id="o-que-e">{h.whatTitle}</h2>
          <p className="body first">{t.home.aboutMapBody}</p>
          <AdUnit slot={ADSENSE_SLOTS.howToRead} variant="inline" name="como ler" />

          <h2 id="formas">{h.shapesTitle}</h2>
          <p className="body">{h.shapesIntro}</p>
          <ul className="keys">
            {TYPE_ORDER.map((ty) => (
              <li key={ty}>
                <TypeIcon type={ty} />
                <span>
                  <strong>{t.nodeType[ty].label}</strong>: {t.home.nodeTypeHelp[ty]}
                </span>
              </li>
            ))}
          </ul>

          <h2 id="linhas">{h.linesTitle}</h2>
          <p className="body">{t.home.linesIntro}</p>
          <ul className="keys">
            {STATUS_ORDER.slice().reverse().map((k) => (
              <li key={k} style={{ ['--c' as string]: `var(--s-${k})` }}>
                <span className="sw" />
                <span>
                  <strong>{t.status[k]}</strong>
                  {status[k] !== undefined ? ` (${status[k]})` : ''}: {t.news.statusHelp[k]}
                </span>
              </li>
            ))}
          </ul>

          <h2 id="leitura">{h.legalTitle}</h2>
          <p className="body">{h.legalBody}</p>

          <h2 id="datas">{h.datesTitle}</h2>
          <p className="body">{h.datesBody}</p>

          <h2 id="uso">{h.useTitle}</h2>
          <p className="body">{h.useBody}</p>
          <p>
            <Link className="more-link" href={localePath(locale, '/')}>
              {h.backToMap}
            </Link>
          </p>
        </article>
        <aside className="side">
          <figure className="egofig">
            <svg viewBox="0 0 300 120" role="img" aria-label={h.figCaption}>
              {sample.map((s) => (
                <g key={s.ty}>
                  <NodeShape type={s.ty} x={s.x} y={50} r={s.ty === 'scheme' ? 11 : 8} />
                  <text x={s.x} y={86} textAnchor="middle">
                    {s.ty === 'scheme' ? t.news.table.scheme : t.nodeType[s.ty].label}
                  </text>
                </g>
              ))}
            </svg>
            <div className="egoleg">
              <ul className="leg">
                {STATUS_ORDER.slice().reverse().map((k) => (
                  <li key={k}>
                    <span className="row" style={{ ['--c' as string]: `var(--s-${k})` }}>
                      <span>{t.status[k]}</span>
                      <span>{status[k] ?? ''}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <figcaption>{h.figCaption}</figcaption>
          </figure>
        </aside>
      </div>
    </>
  );
}
