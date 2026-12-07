'use client';

/**
 * Fig. 5 — Do nome à condenação: funil em que cada unidade é uma pessoa ou
 * empresa em UM caso. Barras centradas, divididas por tipo; abaixo, onde estão
 * hoje os demais (sob investigação, absolvidos, anulados). Clicar numa etapa
 * lista quem está nela. Regras de contagem: lib/infographics.ts (buildFunnel).
 */
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/components/I18nProvider';
import { FUNNEL_GROUPS, buildFunnel, type FunnelEntry, type FunnelGroup, type GroupCounts } from '@/lib/infographics';
import { schemePath } from '@/lib/schemes';
import { Figure, TypeFilter, TypeSegments, useChartModel } from './shared';

export default function Funnel({ n }: { n: number }) {
  const { t, href } = useI18n();
  const ig = t.news.infographics;
  const f = ig.funnel;
  const { model, placeholder } = useChartModel();
  const [shown, setShown] = useState<Set<FunnelGroup>>(new Set(FUNNEL_GROUPS));
  const [open, setOpen] = useState<string | null>(null);
  const data = useMemo(() => (model ? buildFunnel(model) : null), [model]);
  if (!data || !model) return <Figure n={n}>{placeholder}</Figure>;

  const pick = (c: GroupCounts) => Object.fromEntries(FUNNEL_GROUPS.map((g) => [g, shown.has(g) ? c[g] : 0])) as GroupCounts;
  const sum = (c: GroupCounts) => FUNNEL_GROUPS.reduce((a, g) => a + (shown.has(g) ? c[g] : 0), 0);
  const named = sum(data.stages[0].counts) || 1;
  const labels = Object.fromEntries(FUNNEL_GROUPS.map((g) => [g, t.nodeType[g].plural])) as Record<FunnelGroup, string>;

  const who = (entries: FunnelEntry[]) => {
    const list = entries
      .filter((e) => shown.has(e.group))
      .map((e) => ({ e, ent: model.byId.get(e.entityId), sch: model.byId.get(e.schemeId) }))
      .sort((a, b) => (a.ent?.label ?? '').localeCompare(b.ent?.label ?? ''));
    return (
      <li className="members">
        <span className="iglab">{f.who(list.length)}</span>
        <ul className="igwholist">
          {list.map(({ e, ent, sch }) => (
            <li key={`${e.entityId}|${e.schemeId}`} style={{ ['--c' as string]: `var(--s-${e.current})` }} title={t.status[e.current]}>
              {ent?.label}{' '}
              <Link href={href(schemePath(e.schemeId))} prefetch={false}>
                {sch?.label}
              </Link>
            </li>
          ))}
        </ul>
        <button type="button" className="more-link" onClick={() => setOpen(null)}>
          {ig.close}
        </button>
      </li>
    );
  };

  const row = (id: string, label: string, counts: GroupCounts, align: 'c' | 's', color?: string) => {
    const total = sum(counts);
    const isOpen = open === id;
    return (
      <li className={isOpen ? 'open' : undefined}>
        <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : id)}>
          <span className="lab" style={color ? { ['--c' as string]: color } : undefined}>
            {color && <i className="dot" />}
            {label}
          </span>
          <span className="val">
            <b>{total}</b> · {f.ofNamed(Math.round((total / named) * 100))}
          </span>
          <span className={`track ${align}`}>
            <span className="stack" style={{ width: `${Math.max(0.5, (total / named) * 100)}%` }}>
              <TypeSegments types={FUNNEL_GROUPS} counts={pick(counts)} labels={labels} />
            </span>
          </span>
        </button>
      </li>
    );
  };

  return (
    <Figure n={n} caption={`${f.unit(data.total, data.distinct)}. ${f.footnote}`}>
      <div className="igtools">
        <TypeFilter types={FUNNEL_GROUPS} shown={shown} onChange={setShown} />
      </div>
      <ol className="igfunnel">
        {data.stages.map((s) => (
          <React.Fragment key={s.key}>
            {row(s.key, f.stages[s.key], s.counts, 'c')}
            {open === s.key && who(s.entries)}
          </React.Fragment>
        ))}
      </ol>
      <h3 className="igh3">{f.restTitle}</h3>
      <ul className="igfunnel rest">
        {data.rest.map((r) => (
          <React.Fragment key={r.key}>
            {row(r.key, f.rest[r.key], r.counts, 's', `var(--s-${r.key})`)}
            {open === r.key && who(r.entries)}
          </React.Fragment>
        ))}
      </ul>
    </Figure>
  );
}
