'use client';

/**
 * Barra de abas do celular (< 760px; escondida por CSS nas telas maiores):
 * Mapa · Dossiês · Gráficos · Buscar · Como ler. "Buscar" abre a busca em tela cheia
 * sobre a página atual (SearchPanel), que procura em todas as entidades do
 * mapa: esquema → abre o dossiê; pessoa, empresa ou partido → abre o mapa com
 * ela selecionada (/?e=<id>).
 */
import React, { useEffect, useRef, useState } from 'react';
import { useGlassLens } from './useGlassLens';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/components/I18nProvider';
import { splitLocale } from '@/lib/i18n';
import { schemePath } from '@/lib/schemes';
import { searchNodes, useModel } from '@/lib/graphData';
import { sectionOf } from '@/components/site/SiteHeader';

const ICONS = {
  map: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <circle cx="4" cy="5" r="2" />
      <circle cx="20" cy="6" r="2" />
      <circle cx="18" cy="20" r="2" />
      <circle cx="5" cy="19" r="2" />
      <path d="M10 10 5.5 6.3M14.4 10.7l4-3.4M14 14l3 4.4M10 14l-3.6 3.6" />
    </svg>
  ),
  dossiers: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 3h10l4 4v14H5z" />
      <path d="M15 3v4h4M8 11h8M8 15h8M8 19h5" />
    </svg>
  ),
  search: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  ),
  charts: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 21h18M6 21V12M11 21V5M16 21v-6M21 21V9" />
    </svg>
  ),
  howto: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.5" />
    </svg>
  ),
};

function SearchPanel({ onClose }: { onClose: () => void }) {
  const { t, locale, href } = useI18n();
  const s = t.news.search;
  const state = useModel(locale);
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const hits = state.status === 'ready' ? searchNodes(state.model, q, 20) : [];
  return (
    <div className="searchpanel" role="dialog" aria-modal="true" aria-label={s.title}>
      <div className="top">
        <h2>{s.title}</h2>
        <button type="button" className="theme-btn" onClick={onClose}>
          {t.news.map.close}
        </button>
      </div>
      <p className="note">{s.intro}</p>
      <input ref={input} className="field" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={s.placeholder} aria-label={s.title} autoComplete="off" />
      {state.status === 'loading' && <p className="empty">{s.loading}</p>}
      {state.status === 'error' && <p className="empty">{t.news.map.loadFailed}</p>}
      {state.status === 'ready' && q.trim().length < 2 && (
        <p className="empty">
          {s.suggestions}{' '}
          {['Odebrecht', 'Lava Jato', 'Banco Master', 'PMDB'].map((w) => (
            <button key={w} type="button" className="more-link" style={{ background: 'none', border: 0, marginRight: 10 }} onClick={() => setQ(w)}>
              {w}
            </button>
          ))}
        </p>
      )}
      {state.status === 'ready' && q.trim().length >= 2 && hits.length === 0 && <p className="empty">{s.none(q)}</p>}
      <ul className="results">
        {hits.map((n) => (
          <li key={n.id}>
            <a href={n.type === 'scheme' ? href(schemePath(n.id)) : `${href('/')}?e=${encodeURIComponent(n.id)}`} onClick={onClose}>
              <small>
                {t.nodeType[n.type].label}
                {n.party && n.type !== 'party' ? ` · ${n.party}` : ''} · {t.news.map.links(state.status === 'ready' ? state.model.adj.get(n.id)?.length ?? 0 : 0)}
              </small>
              <span>{n.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function TabBar() {
  const { t, href } = useI18n();
  const { path } = splitLocale(usePathname() || '/');
  const section = sectionOf(path);
  const [searching, setSearching] = useState(false);
  const n = t.news.nav;
  const bar = useRef<HTMLElement>(null);
  useGlassLens(bar, [section, searching, path]);
  return (
    <>
      <nav className="tabbar" ref={bar} aria-label={n.label}>
        <span className="lens" aria-hidden="true" />
        <Link href={href('/')} aria-current={section === 'home' && !searching ? 'page' : undefined}>
          {ICONS.map}
          {n.mapShort}
        </Link>
        <Link href={href('/esquemas')} aria-current={section === 'dossiers' && !searching ? 'page' : undefined}>
          {ICONS.dossiers}
          {n.dossiers}
        </Link>
        <Link href={href('/infograficos')} aria-current={section === 'infographics' && !searching ? 'page' : undefined}>
          {ICONS.charts}
          {n.infographicsShort}
        </Link>
        <button type="button" onClick={() => setSearching(true)} aria-current={searching ? 'page' : undefined}>
          {ICONS.search}
          {n.search}
        </button>
        <Link href={href('/como-ler')} aria-current={section === 'howto' && !searching ? 'page' : undefined}>
          {ICONS.howto}
          {n.howToRead}
        </Link>
      </nav>
      {searching && <SearchPanel onClose={() => setSearching(false)} />}
    </>
  );
}
