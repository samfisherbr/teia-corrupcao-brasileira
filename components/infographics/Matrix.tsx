'use client';

/**
 * Fig. 7 — Casos com envolvidos em comum: matriz esquema × esquema (simétrica)
 * em SVG. Tom da casa = nº de entidades que os dois esquemas têm em comum
 * (mesma regra da seção "Casos com envolvidos em comum" dos dossiês). Ordem por
 * seriação (lib/infographics.ts → buildSharedMatrix): grupos de casos ligados
 * ficam em blocos perto da diagonal. Passar o mouse mostra os nomes; clicar
 * (ou tocar) fixa a casa e mostra a lista, com links para os dois dossiês.
 * Partidos podem ser excluídos (ligam muitos casos de uma vez).
 */
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/components/I18nProvider';
import { buildSharedMatrix } from '@/lib/infographics';
import { schemePath } from '@/lib/schemes';
import { Figure, useChartModel, useTip, useWidth } from './shared';

const short = (l: string) => l.split(' / ')[0].replace(/^Operação /, 'Op. ').replace(/^Operações /, 'Ops. ');
const LIST_MAX = 10;

export default function Matrix({ n }: { n: number }) {
  const { t, href } = useI18n();
  const m = t.news.infographics.matrix;
  const { model, placeholder } = useChartModel();
  const [withParties, setWithParties] = useState(true);
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [hover, setHover] = useState<[number, number] | null>(null);
  const [wrapRef, W] = useWidth<HTMLDivElement>();
  const { figRef, show, hide, node: tip } = useTip();
  const data = useMemo(() => (model ? buildSharedMatrix(model, withParties) : null), [model, withParties]);
  if (!data || !model) return <Figure n={n}>{placeholder}</Figure>;

  const N = data.schemes.length;
  const labelW = W < 560 ? 116 : 210;
  const top = labelW + 8;
  const cell = Math.max(14, Math.min(26, Math.floor((Math.max(W, 320) - labelW - 8) / Math.max(N, 1))));
  const size = N * cell;
  const svgW = labelW + size + 8;
  const svgH = top + size + 8;
  const maxCh = Math.floor(labelW / 6.6);
  const cut = (s: string) => (s.length > maxCh ? `${s.slice(0, maxCh - 1)}…` : s);
  const names = (ids: string[]) => ids.map((id) => model.byId.get(id)?.label ?? id).sort((a, b) => a.localeCompare(b));
  const shade = (v: number) => (v ? 18 + Math.round((v / Math.max(data.max, 1)) * 82) : 0);
  const focus = hover ?? sel;
  const picked = sel ? { a: data.schemes[sel[0]], b: data.schemes[sel[1]], ids: data.shared[sel[0]][sel[1]] } : null;

  const steps = Array.from(new Set([1, Math.ceil(data.max / 3), Math.ceil((2 * data.max) / 3), data.max])).filter((v) => v > 0);

  return (
    <Figure n={n} figRef={figRef} caption={m.hint}>
      <div className="igtools">
        <label className="igcheck">
          <input type="checkbox" checked={withParties} onChange={(e) => { setWithParties(e.target.checked); setSel(null); }} />
          {m.withParties}
        </label>
        <span className="igscale" aria-hidden="true">
          <span className="iglab">{m.scale}</span>
          {steps.map((v) => (
            <span key={v}>
              <i style={{ ['--heat' as string]: `${shade(v)}%` }} />
              {v}
            </span>
          ))}
        </span>
      </div>
      <div className="igscroll" ref={wrapRef}>
        <svg className="igmatrix" width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`} role="img" aria-label={m.aria(N)} onPointerLeave={() => { setHover(null); hide(); }}>
          {data.schemes.map((s, i) => (
            <g key={s.id}>
              <text className={`rl${focus && (focus[0] === i || focus[1] === i) ? ' on' : ''}`} x={labelW - 6} y={top + i * cell + cell / 2 + 4} textAnchor="end">
                {cut(short(s.label))}
              </text>
              <text
                className={`rl${focus && (focus[0] === i || focus[1] === i) ? ' on' : ''}`}
                transform={`translate(${labelW + i * cell + cell / 2 + 4} ${top - 6}) rotate(-90)`}
              >
                {cut(short(s.label))}
              </text>
            </g>
          ))}
          <rect className="frame" x={labelW} y={top} width={size} height={size} />
          {data.schemes.map((a, i) =>
            data.schemes.map((b, j) => {
              if (i === j) return <rect key={`${i}-${j}`} className="diag" x={labelW + j * cell} y={top + i * cell} width={cell} height={cell} />;
              const ids = data.shared[i][j];
              if (!ids.length) return null;
              const on = sel && ((sel[0] === i && sel[1] === j) || (sel[0] === j && sel[1] === i));
              return (
                <rect
                  key={`${i}-${j}`}
                  className={`c${on ? ' sel' : ''}`}
                  x={labelW + j * cell + 1}
                  y={top + i * cell + 1}
                  width={cell - 2}
                  height={cell - 2}
                  style={{ ['--heat' as string]: `${shade(ids.length)}%` }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${a.label} × ${b.label}: ${m.shared(ids.length)}`}
                  onClick={() => setSel(on ? null : [i, j])}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSel(on ? null : [i, j]))}
                  onPointerEnter={(e) => {
                    setHover([i, j]);
                    if (e.pointerType !== 'mouse') return;
                    const ns = names(ids);
                    show(e.clientX, e.clientY, (
                      <>
                        <small>{m.shared(ids.length)}</small>
                        {short(a.label)} × {short(b.label)}
                        <br />
                        <span className="mono">
                          {ns.slice(0, LIST_MAX).join(' · ')}
                          {ns.length > LIST_MAX ? ` ${m.andMore(ns.length - LIST_MAX)}` : ''}
                        </span>
                      </>
                    ));
                  }}
                  onPointerLeave={() => { setHover(null); hide(); }}
                />
              );
            })
          )}
        </svg>
      </div>
      {tip}
      {picked && (
        <div className="members igpicked" role="status">
          <span className="iglab">{m.shared(picked.ids.length)}</span>
          <p>{names(picked.ids).join(' · ')}</p>
          <p>
            <Link className="more-link" href={href(schemePath(picked.a.id))} prefetch={false}>
              {picked.a.label} →
            </Link>{' '}
            <Link className="more-link" href={href(schemePath(picked.b.id))} prefetch={false}>
              {picked.b.label} →
            </Link>{' '}
            <button type="button" className="more-link" onClick={() => setSel(null)}>
              {t.news.infographics.close}
            </button>
          </p>
        </div>
      )}
    </Figure>
  );
}
