'use client';

/**
 * Fig. 6 — Quem liga os casos: entidades ligadas diretamente a 2 ou mais
 * esquemas, das que ligam mais casos às que ligam menos. Cada etiqueta é um
 * esquema (ordem cronológica), com a borda na cor da situação jurídica do
 * vínculo naquele caso, e abre o dossiê. Mostra as primeiras linhas; o resto
 * num "Mostrar mais".
 */
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/components/I18nProvider';
import { TypeIcon } from '@/components/site/NodeShape';
import { buildBridges } from '@/lib/infographics';
import { period } from '@/lib/period';
import { schemePath } from '@/lib/schemes';
import type { NodeType } from '@/types/graph';
import { Figure, TypeFilter, useChartModel } from './shared';

const TYPES = ['party', 'politician', 'company', 'operator'] as const satisfies readonly NodeType[];
type BridgeType = (typeof TYPES)[number];
const FIRST = 15;

const short = (l: string) => l.split(' / ')[0].replace(/^Operação /, 'Op. ').replace(/^Operações /, 'Ops. ');

export default function Bridges({ n }: { n: number }) {
  const { t, href } = useI18n();
  const b = t.news.infographics.bridges;
  const { model, placeholder } = useChartModel();
  const [shown, setShown] = useState<Set<BridgeType>>(new Set(TYPES));
  const [all, setAll] = useState(false);
  const rows = useMemo(() => (model ? buildBridges(model) : []), [model]);
  if (!model) return <Figure n={n}>{placeholder}</Figure>;
  const visible = rows.filter((r) => shown.has(r.node.type as BridgeType));
  const list = all ? visible : visible.slice(0, FIRST);
  const max = Math.max(...visible.map((r) => r.schemes.length), 1);

  return (
    <Figure n={n}>
      <div className="igtools">
        <TypeFilter types={TYPES} shown={shown} onChange={setShown} />
      </div>
      {visible.length === 0 ? (
        <p className="ig-ph">{b.empty}</p>
      ) : (
        <ol className="igbridges">
          {list.map((r) => (
            <li key={r.node.id}>
              <span className="ent">
                <TypeIcon type={r.node.type} />
                <span>
                  <Link href={href(`/?e=${encodeURIComponent(r.node.id)}`)} prefetch={false}>
                    {r.node.label}
                  </Link>
                  <small>
                    {t.nodeType[r.node.type].label}
                    {r.node.party && r.node.type !== 'party' ? ` · ${r.node.party}` : ''}
                  </small>
                </span>
              </span>
              <span className="count">
                <i style={{ width: `${(r.schemes.length / max) * 100}%` }} />
                <b>{b.cases(r.schemes.length)}</b>
              </span>
              <span className="cases">
                {r.schemes.map(({ scheme, status }) => (
                  <Link
                    key={scheme.id}
                    href={href(schemePath(scheme.id))}
                    prefetch={false}
                    style={{ ['--c' as string]: `var(--s-${status})` }}
                    title={`${scheme.label}${scheme.timeline ? ` · ${period(scheme.timeline)}` : ''} — ${t.status[status]}`}
                  >
                    {short(scheme.label)}
                  </Link>
                ))}
              </span>
            </li>
          ))}
        </ol>
      )}
      {visible.length > FIRST && (
        <button type="button" className="tool-btn igmore" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? b.less : b.more(visible.length - FIRST)}
        </button>
      )}
    </Figure>
  );
}
