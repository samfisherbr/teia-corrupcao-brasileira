'use client';

/**
 * Fig. 8 — Quanto tempo cada esquema operou (saiu da página inicial, onde era a
 * aba "Linha do tempo" do mapa). Cada linha é um esquema:
 *   - barra do início ao fim da atividade, dividida pela situação jurídica dos
 *     vínculos (cores de status do mapa); início hachurado quando a data é de
 *     um ato que viabilizou o esquema (sem data do 1º ato);
 *   - tracejado do fim da atividade até a descoberta (quando houver);
 *   - marcador com forma própria para o que interrompeu ou revelou o esquema.
 * Ao fundo, faixas dos mandatos presidenciais. Ordenação, zoom com rolagem
 * horizontal (nomes fixos à esquerda) e, ao clicar numa linha, as datas, a
 * base de cada uma e o presidente no início.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/components/I18nProvider';
import { buildGantt, presidentAt, resolvePresidents, type GanttRow } from '@/lib/infographics';
import { fmtTimelineDate, period, STATUS_ORDER } from '@/lib/period';
import { schemePath } from '@/lib/schemes';
import type { EndBasis } from '@/types/graph';
import { Figure, Segmented, useChartModel, useWidth } from './shared';

type Sort = 'start' | 'duration' | 'name';
const ROW_H = 30;
const MAX_ZOOM = 4;
const MARKERS: EndBasis[] = ['police_investigation', 'parliamentary_inquiry', 'oversight', 'court_ruling', 'documented_end'];

/** Marcador do que interrompeu/revelou o esquema: forma própria, para não depender de cor. */
export function Marker({ basis, size = 12 }: { basis: EndBasis; size?: number }) {
  const p = { width: size, height: size, viewBox: '0 0 12 12', className: 'igmark', 'aria-hidden': true } as const;
  switch (basis) {
    case 'police_investigation':
      return <svg {...p}><circle cx="6" cy="6" r="4.6" /></svg>;
    case 'documented_end':
      return <svg {...p}><rect x="1.6" y="1.6" width="8.8" height="8.8" /></svg>;
    case 'parliamentary_inquiry':
      return <svg {...p}><path d="M6 .8 11.2 6 6 11.2.8 6Z" /></svg>;
    case 'oversight':
      return <svg {...p}><path d="M6 1 11.2 10.6H.8Z" /></svg>;
    case 'court_ruling':
      return <svg {...p}><path d="M4.4 .8h3.2v3.6h3.6v3.2H7.6v3.6H4.4V7.6H.8V4.4h3.6Z" /></svg>;
  }
}

export default function Timeline({ n }: { n: number }) {
  const { t, locale, href } = useI18n();
  const ig = t.news.infographics;
  const d = ig.timeline;
  const { model, placeholder } = useChartModel();
  const [sort, setSort] = useState<Sort>('start');
  const [zoom, setZoom] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [wrapRef, W] = useWidth<HTMLDivElement>();
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sel) cardRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [sel]);

  const g = useMemo(() => (model ? buildGantt(model) : { rows: [], missing: 0 }), [model]);
  const presidents = useMemo(() => resolvePresidents(model?.presidents), [model]);
  const rows = useMemo(() => {
    const byName = (a: GanttRow, b: GanttRow) => a.node.label.localeCompare(b.node.label, locale);
    return [...g.rows].sort((a, b) =>
      sort === 'name' ? byName(a, b) : sort === 'duration' ? b.duration - a.duration || byName(a, b) : a.start - b.start || byName(a, b)
    );
  }, [g.rows, sort, locale]);

  if (!model) return <Figure n={n}>{placeholder}</Figure>;

  const today = new Date();
  const now = today.getFullYear() + today.getMonth() / 12;
  const minY = Math.floor(Math.min(...rows.map((r) => r.start), presidents[0]?.from ?? 1985)) - 1;
  const maxY = Math.ceil(Math.max(...rows.map((r) => Math.max(r.end, r.exposed ?? 0)), now)) + 1;
  const span = maxY - minY;
  const labelW = W >= 700 ? 230 : W >= 480 ? 150 : 112;
  const fit = Math.max(0, W - labelW - 70) / span;
  const ppy = Math.max(fit, 12) * Math.pow(1.45, zoom);
  const chartW = span * ppy + 70;
  const X = (y: number) => (y - minY) * ppy;
  const step = ppy >= 34 ? 1 : ppy >= 16 ? 5 : 10;
  const ticks: number[] = [];
  for (let y = Math.ceil(minY / step) * step; y <= maxY; y += step) ticks.push(y);
  const bodyH = rows.length * ROW_H;

  const selected = rows.find((r) => r.node.id === sel) ?? null;
  const inOffice = selected ? presidentAt(presidents, selected.start, now) : null;
  const pBand = (from: number, to: number | null) => {
    const a = X(Math.max(from, minY));
    return { left: a, width: Math.max(0, X(Math.min(to ?? now, maxY)) - a) };
  };

  return (
    <Figure n={n} caption={g.missing > 0 ? d.noDates(g.missing) : undefined}>
      <div className="igtools">
        <Segmented<Sort>
          label={ig.sortLabel}
          value={sort}
          onChange={setSort}
          options={[
            { value: 'start', label: ig.sortStart },
            { value: 'duration', label: d.sortDuration },
            { value: 'name', label: ig.sortName },
          ]}
        />
        <span className="igseg" role="group" aria-label="Zoom">
          <button type="button" aria-label={d.zoomOut} disabled={zoom <= 0} onClick={() => setZoom((z) => Math.max(0, z - 1))}>
            −
          </button>
          <button type="button" aria-label={d.zoomIn} disabled={zoom >= MAX_ZOOM} onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + 1))}>
            +
          </button>
        </span>
      </div>
      <ul className="igkey">
        {MARKERS.map((b) => (
          <li key={b}>
            <Marker basis={b} size={11} />
            {d.markers[b]}
          </li>
        ))}
        <li>
          <i className="gap" />
          {d.legendGap}
        </li>
        <li>
          <i className="hatch" />
          {d.legendHatched}
        </li>
      </ul>
      <ul className="leg igleg inline">
        {STATUS_ORDER.map((k) => (
          <li key={k}>
            <span className="row" style={{ ['--c' as string]: `var(--s-${k})` }}>
              <span>{t.status[k]}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="igscroll igtl" ref={wrapRef} role="group" aria-label={d.aria}>
        <div style={{ width: labelW + chartW, minWidth: '100%' }}>
          {/* Cabeçalho: eixo de anos + faixa dos presidentes */}
          <div className="tlrow head">
            <span className="tlname" style={{ width: labelW }}>
              {d.presidents}
            </span>
            <span className="tlplot" style={{ width: chartW, height: 44 }}>
              {ticks.map((y) => (
                <span key={y} className="tick" style={{ left: X(y) }}>
                  {y}
                </span>
              ))}
              {presidents.map((p, i) => {
                const b = pBand(p.from, p.to);
                const on = !!inOffice && inOffice.id === p.id;
                return (
                  <span key={p.id} className={`pres${i % 2 ? ' alt' : ''}${on ? ' on' : ''}`} style={b} title={`${p.name} (${p.party})`}>
                    {b.width > 40 ? p.name : ''}
                    {b.width > 96 ? <small> · {p.party}</small> : null}
                  </span>
                );
              })}
            </span>
          </div>
          {/* Corpo */}
          <div className="tlbody" style={{ height: bodyH }}>
            <div className="tlbg" style={{ left: labelW, width: chartW }} aria-hidden="true">
              {presidents.map((p, i) => (i % 2 ? null : <span key={p.id} className="pband" style={pBand(p.from, p.to)} />))}
              {ticks.map((y) => (
                <span key={y} className="grid" style={{ left: X(y) }} />
              ))}
              <span className="now" style={{ left: X(now) }} />
            </div>
            {rows.map((r, i) => {
              const left = X(r.start);
              const w = Math.max(5, X(r.end) - left);
              const hatch = r.startBasis === 'enabling_act' ? Math.min(w, Math.max(8, ppy * 1.5)) : 0;
              const mark: EndBasis = r.exposedBasis ?? r.endBasis;
              const markX = r.exposed !== null ? X(r.exposed) : left + w;
              const on = sel === r.node.id;
              return (
                <button
                  key={r.node.id}
                  type="button"
                  className={`tlrow${on ? ' sel' : ''}${sel && !on ? ' dim' : ''}`}
                  style={{ top: i * ROW_H, height: ROW_H }}
                  aria-pressed={on}
                  aria-label={`${r.node.label}, ${period(r.node.timeline)}`}
                  onClick={() => setSel(on ? null : r.node.id)}
                >
                  <span className="tlname" style={{ width: labelW }}>
                    {r.node.label}
                  </span>
                  <span className="tlplot" style={{ width: chartW }}>
                    {r.exposed !== null && r.exposed > r.end && <span className="gap" style={{ left: left + w, width: Math.max(0, X(r.exposed) - left - w) }} />}
                    <span className="bar" style={{ left, width: w }}>
                      {STATUS_ORDER.filter((k) => r.status[k]).map((k) => (
                        <i key={k} style={{ flexGrow: r.status[k], background: `var(--s-${k})` }} />
                      ))}
                      {hatch > 0 && <span className="hatch" style={{ width: hatch }} />}
                    </span>
                    <span className="mk" style={{ left: markX }}>
                      <Marker basis={mark} />
                    </span>
                    <span className="dur" style={{ left: Math.max(markX, left + w) + 10 }}>
                      {d.years(r.duration)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {selected && (
        <div ref={cardRef} className="members igpicked" role="status">
          <b className="igcardtitle">{selected.node.label}</b>
          <p>
            <span className="iglab">{d.started}</span> {fmtTimelineDate(selected.node.timeline!.start.date, locale)} ({t.news.basis[selected.startBasis]})
            {' · '}
            <span className="iglab">{d.ended}</span> {fmtTimelineDate(selected.node.timeline!.end.date, locale)} ({t.news.basis[selected.endBasis]})
            {selected.node.timeline!.exposed && (
              <>
                {' · '}
                <span className="iglab">{d.exposed}</span> {fmtTimelineDate(selected.node.timeline!.exposed.date, locale)} ({t.news.basis[selected.node.timeline!.exposed.basis]})
              </>
            )}
            {' · '}
            <strong>{d.years(selected.duration)}</strong>
          </p>
          <p>
            {inOffice && (
              <>
                <span className="iglab">{d.inOffice}</span> {inOffice.name} ({inOffice.party}) ·{' '}
              </>
            )}
            {t.news.map.entities(selected.entities)} · {t.news.map.links(selected.links)}
          </p>
          <p>
            <Link className="more-link" href={href(schemePath(selected.node.id))} prefetch={false}>
              {ig.open} →
            </Link>{' '}
            <button type="button" className="more-link" onClick={() => setSel(null)}>
              {ig.close}
            </button>
          </p>
        </div>
      )}
    </Figure>
  );
}
