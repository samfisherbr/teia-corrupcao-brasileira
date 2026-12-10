'use client';

/**
 * Cabeçalho de todas as páginas: faixa com a marca, a data da edição, o tema e
 * os idiomas; e a navegação principal. O "logotipo grande" (masthead) só
 * aparece na página inicial e fica em views/home.tsx.
 * No celular (< 760px, app/site.css) a faixa fica fixa no topo e a navegação
 * vai para a barra de abas (TabBar).
 */
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import TeiaMark from '@/components/TeiaMark';
import ThemeToggle from '@/components/site/ThemeToggle';
import { useI18n } from '@/components/I18nProvider';
import { LOCALES, LOCALE_INFO, localePath, splitLocale } from '@/lib/i18n';
import { SITE_NAME } from '@/lib/site';

/** Seção atual a partir do endereço sem idioma. */
export function sectionOf(path: string): 'home' | 'dossiers' | 'infographics' | 'guides' | 'howto' | 'other' {
  if (path === '/' || path === '') return 'home';
  if (path.startsWith('/esquemas')) return 'dossiers';
  if (path.startsWith('/infograficos')) return 'infographics';
  if (path.startsWith('/guias')) return 'guides';
  if (path.startsWith('/como-ler')) return 'howto';
  return 'other';
}

export default function SiteHeader() {
  const { t, locale, href } = useI18n();
  const { path } = splitLocale(usePathname() || '/');
  const section = sectionOf(path);
  const today = new Intl.DateTimeFormat(LOCALE_INFO[locale].tag, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date());
  const nav = [
    { key: 'home', path: '/', label: t.news.nav.map },
    { key: 'dossiers', path: '/esquemas', label: t.news.nav.dossiers },
    { key: 'infographics', path: '/infograficos', label: t.news.nav.infographics },
    { key: 'guides', path: '/guias', label: t.news.nav.guides },
    { key: 'howto', path: '/como-ler', label: t.news.nav.howToRead },
  ] as const;
  return (
    <header className="wrap">
      <div className="strip">
        <Link className="brand" href={href('/')}>
          <TeiaMark />
          {SITE_NAME}
        </Link>
        <span className="dateline" suppressHydrationWarning>
          {t.news.edition(today)}
        </span>
        <span className="strip-right">
          <ThemeToggle />
          <nav className="langs" aria-label={t.language.label}>
            {LOCALES.map((l) => (
              <a key={l} href={localePath(l, path)} hrefLang={LOCALE_INFO[l].tag} lang={LOCALE_INFO[l].tag} aria-current={l === locale} title={LOCALE_INFO[l].name}>
                {LOCALE_INFO[l].short}
              </a>
            ))}
          </nav>
        </span>
      </div>
      <nav className="mainnav" aria-label={t.news.nav.label}>
        {nav.map((n) => (
          <Link key={n.key} href={href(n.path)} aria-current={section === n.key ? 'page' : undefined}>
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
