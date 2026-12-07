'use client';

/**
 * Fig. 4 — Quem está em cada esquema: barra empilhada por tipo de entidade
 * (mesmas formas/cores do mapa), com ordenação, escala absoluta ou 100% e
 * filtro de tipos. Clicar numa barra abre a lista de nomes.
 */
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/components/I18nProvider';
import { TypeIcon } from '@/components/site/NodeShape';
import { COMPOSITION_TYPES, buildComposition, type CompositionType } from '@/lib/infographics';
import { schemePath } from '@/lib/schemes';
import { Figure, Segmented, TypeFilter, TypeSegments, useChartModel } from './shared';

type Sort = 'start' | 'size' | 'name';
type Scale = 'abs' | 'pct';

export default function Who({ n }: { n: number }) {
  const { t, locale, href } = useI18n();
  const ig = t.news.infographics;
  const w = ig.who;
  const { model, placeholder } = useChartModel();
  const [sort, setSort] = useState<Sort>('start');
  const [scale, setScale] = useState<Scale>('abs');
  const [shown, setShown] = useState<Set<CompositionType>>(new Set(COMPOSITION_TYPES));
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(() => (model ? buildComposition(model) : []), [model]);
  const visible = useMemo(() => {
    const cmp = (a: { label: string }, b: { label: string }) => a.label.localeCompare(b.label, locale);
    return rows
      .map((r) => ({ ...r, vis: COMPOSITION_TYPES.reduce((a, k) => a + (shown.has(k) ? r.counts[k] : 0), 0) }))
      .sort((a, b) =>
        sort === 'name' ? cmp(a, b) : sort === 'size' ? b.vis - a.vis || cmp(a, b) : (a.start ?? 9999) - (b.start ?? 9999) || cmp(a, b)
      );
  }, [rows, shown, sort, locale]);
  if (!model) return <Figure n={n}>{placeholder}</Figure>;
  const max = Math.max(...visible.map((r) => r.vis), 1);
  const labels = Object.fromEntries(COMPOSITION_TYPES.map((k) => [k, t.nodeType[k].plural])) as Record<CompositionType, string>;
  const counts = (r: (typeof visible)[number]) =>
    Object.fromEntries(COMPOSITION_TYPES.map((k) => [k, shown.has(k) ? r.counts[k] : 0])) as Record<CompositionType, number>;

  return (
    <Figure n={n}>
      <div className="igtools">
        <TypeFilter types={COMPOSITION_TYPES} shown={shown} onChange={setShown} />
        <Segmented<Sort>
          label={ig.sortLabel}
          value={sort}
          onChange={setSort}
          options={[
            { value: 'start', label: ig.sortStart },
            { value: 'size', label: w.sortSize },
            { value: 'name', label: ig.sortName },
          ]}
        />
        <Segmented<Scale>
          label={w.viewLabel}
          value={scale}
          onChange={setScale}
          options={[
            { value: 'abs', label: w.absolute },
            { value: 'pct', label: w.normalized },
          ]}
        />
      </div>
      <ul className="igwho">
        {visible.map((r) => {
          const isOpen = open === r.id;
          return (
            <li key={r.id} className={isOpen ? 'open' : undefined}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : r.id)}>
                <span className="lab">{r.label}</span>
                <span className="track">
                  <span className="stack" style={{ width: `${scale === 'pct' ? (r.vis ? 100 : 0) : (r.vis / max) * 100}%` }}>
                    <TypeSegments types={COMPOSITION_TYPES} counts={counts(r)} labels={labels} />
                  </span>
                </span>
                <span className="val">{r.vis}</span>
              </button>
              {isOpen && (
                <div className="members">
                  {r.vis === 0 && <p>{w.none}</p>}
                  {COMPOSITION_TYPES.filter((k) => shown.has(k) && r.members[k].length > 0).map((k) => (
                    <p key={k}>
                      <span className="iglab">
                        <TypeIcon type={k} /> {t.nodeType[k].plural} · {r.members[k].length}
                      </span>
                      {r.members[k].map((m) => `${m.label}${k === 'politician' && m.party ? ` (${m.party})` : ''}`).join(' · ')}
                    </p>
                  ))}
                  <Link className="more-link" href={href(schemePath(r.id))} prefetch={false}>
                    {ig.open} →
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Figure>
  );
}
