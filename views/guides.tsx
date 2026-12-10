/**
 * Guias explicativos: índice (/guias) e página de um guia (/guias/<slug>), nos três
 * idiomas (/en/guias, /es/guias). Conteúdo estático de lib/guides.ts, pré-renderizado
 * no build. Cada guia traz data de publicação e de revisão, o responsável editorial,
 * as fontes oficiais e links para dossiês que ilustram o tema; os dados estruturados
 * (Article + BreadcrumbList) seguem o padrão dos dossiês. Sem anúncios nestas páginas.
 */
import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { formatDate } from '@/lib/format';
import { EXAMPLE_TITLES, GUIDES, GUIDE_UI, getGuide } from '@/lib/guides';
import { EDITOR, SITE_DOMAIN, SITE_NAME } from '@/lib/site';
import { LOCALE_INFO, alternatesFor, localePath, type Locale } from '@/lib/i18n';

const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') });

export function guidesIndexMetadata(locale: Locale): Metadata {
  const ui = GUIDE_UI[locale];
  return {
    title: `${ui.indexTitle} | ${SITE_NAME}`,
    description: ui.indexDescription,
    alternates: alternatesFor(locale, '/guias'),
  };
}

export function guideMetadata(locale: Locale, slug: string): Metadata {
  const g = getGuide(slug);
  if (!g) return { title: SITE_NAME };
  const text = g.text[locale];
  return {
    title: `${text.title} | ${SITE_NAME}`,
    description: text.description,
    alternates: alternatesFor(locale, `/guias/${g.slug}`),
    openGraph: {
      title: text.title,
      description: text.description,
      type: 'article',
      url: localePath(locale, `/guias/${g.slug}`),
      siteName: SITE_NAME,
      locale: LOCALE_INFO[locale].og,
      publishedTime: g.published,
      modifiedTime: g.updated,
    },
  };
}

export function GuidesIndexView({ locale }: { locale: Locale }) {
  const ui = GUIDE_UI[locale];
  const href = (p: string) => localePath(locale, p);
  return (
    <div className="textpage guide guide-index">
      <h1>{ui.indexTitle}</h1>
      <div className="sub">{ui.notLegalAdvice}</div>
      <p>{ui.indexIntro}</p>
      {GUIDES.map((g) => (
        <article key={g.slug}>
          <h2>
            <Link href={href(`/guias/${g.slug}`)} prefetch={false}>
              {g.text[locale].title}
            </Link>
          </h2>
          <p style={{ margin: '0 0 6px' }}>{g.text[locale].description}</p>
          <time className="datel" dateTime={g.updated}>
            {ui.updated} {formatDate(g.updated, locale)}
          </time>{' '}
          <span aria-hidden="true" className="datel">
            •
          </span>{' '}
          <Link className="more-link" href={href(`/guias/${g.slug}`)} prefetch={false}>
            {ui.read} →
          </Link>
        </article>
      ))}
    </div>
  );
}

export function GuideView({ locale, slug }: { locale: Locale; slug: string }) {
  const g = getGuide(slug);
  if (!g) notFound();
  const ui = GUIDE_UI[locale];
  const text = g.text[locale];
  const href = (p: string) => localePath(locale, p);
  const site = `https://${SITE_DOMAIN}`;
  const url = `${site}${href(`/guias/${g.slug}`)}`;
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: text.title,
      description: text.description,
      inLanguage: LOCALE_INFO[locale].tag,
      datePublished: g.published,
      dateModified: g.updated,
      mainEntityOfPage: url,
      author: { '@type': 'Person', name: EDITOR.name, givenName: EDITOR.givenName, familyName: EDITOR.familyName, url: `${site}${href('/about')}` },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: site },
      citation: g.sources.map((s) => s.url),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${site}${href('/')}` },
        { '@type': 'ListItem', position: 2, name: ui.breadcrumb, item: `${site}${href('/guias')}` },
        { '@type': 'ListItem', position: 3, name: text.title, item: url },
      ],
    },
  ];
  return (
    <div className="textpage guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />
      <h1>{text.title}</h1>
      <div className="sub">
        {ui.published} {formatDate(g.published, locale)} · <time dateTime={g.updated}>{ui.updated} {formatDate(g.updated, locale)}</time> · {ui.by}:{' '}
        <Link href={href('/about')} prefetch={false}>
          {EDITOR.name}
        </Link>
      </div>
      <p>{text.intro}</p>
      {text.sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.p.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </section>
      ))}
      <h2>{ui.examples}</h2>
      <p>{ui.examplesNote}</p>
      <ul className="guide-examples">
        {g.examples.map((ex) => (
          <li key={ex}>
            <Link href={href(`/esquemas/${ex}`)} prefetch={false}>
              {EXAMPLE_TITLES[ex] ?? ex}
            </Link>
          </li>
        ))}
      </ul>
      <h2>{ui.sources}</h2>
      <ul>
        {g.sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.label[locale]}
            </a>
          </li>
        ))}
      </ul>
      <p className="datel">{ui.notLegalAdvice}</p>
    </div>
  );
}
