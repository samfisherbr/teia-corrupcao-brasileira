'use client';

/**
 * Lista de /esquemas com filtro (nome do esquema, envolvidos, texto do
 * dossiê) e ordem (recentes, antigos, nº de entidades, revisão). Todas as
 * linhas chegam prontas do servidor; aqui só se filtra e ordena.
 */
import React, { useMemo, useState } from 'react';
import { useI18n } from '@/components/I18nProvider';
import SchemeTable, { type SchemeRow } from '@/components/site/SchemeTable';
import { normalizeText } from '@/lib/graphConfig';

export interface IndexItem extends SchemeRow {
  /** Ordem cronológica (0 = mais recente). */
  order: number;
  reviewedAt: string | null;
  /** Texto pesquisável (sem acentos). */
  terms: string;
}

type Sort = 'new' | 'old' | 'ents' | 'rev';

export default function SchemeIndexList({ items }: { items: IndexItem[] }) {
  const { t } = useI18n();
  const ix = t.news.index;
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('new');
  const rows = useMemo(() => {
    const f = normalizeText(q.trim());
    const list = f ? items.filter((i) => i.terms.includes(f)) : items.slice();
    if (sort === 'new') list.sort((a, b) => a.order - b.order);
    if (sort === 'old') list.sort((a, b) => b.order - a.order);
    if (sort === 'ents') list.sort((a, b) => b.entities - a.entities || a.order - b.order);
    if (sort === 'rev') list.sort((a, b) => (b.reviewedAt ?? '').localeCompare(a.reviewedAt ?? '') || a.order - b.order);
    return list;
  }, [items, q, sort]);
  return (
    <>
      <div className="filters">
        <input className="field" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={ix.filterPlaceholder} aria-label={ix.filterLabel} />
        <label htmlFor="isort">{ix.sort}</label>
        <select id="isort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="new">{ix.sortNew}</option>
          <option value="old">{ix.sortOld}</option>
          <option value="ents">{ix.sortEntities}</option>
          <option value="rev">{ix.sortReviewed}</option>
        </select>
      </div>
      <div className="sec" style={{ borderBottom: 0 }}>
        {rows.length ? <SchemeTable rows={rows} t={t} /> : <p className="empty">{ix.none(q)}</p>}
      </div>
    </>
  );
}
