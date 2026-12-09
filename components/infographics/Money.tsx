'use client';

/**
 * Fig. 4 — Quanto cada esquema movimentou: treemap "squarified", área
 * proporcional à RAIZ do valor (com o valor puro, um esquema de bilhões
 * apagaria os de milhões). Só reais entram nas caixas; dólares e esquemas sem
 * valor aparecem como etiquetas abaixo. Cada caixa abre o dossiê.
 */
import React, { useMemo } from 'react';
import Link from 'next/link';
import { useI18n } from '@/components/I18nProvider';
import { buildMoney, squarify } from '@/lib/infographics';
import { formatAmount } from '@/lib/money';
import { schemePath } from '@/lib/schemes';
import { Figure, useChartModel, useWidth } from './shared';

export default function Money({ n, impacts }: { n: number; impacts: Record<string, string> }) {
  const { t, locale, href } = useI18n();
  const m = t.news.infographics.money;
  const { model, placeholder } = useChartModel();
  const [boxRef, W] = useWidth<HTMLDivElement>();
  const items = useMemo(() => (model ? buildMoney(model, impacts) : null), [model, impacts]);
  const sized = useMemo(() => (items ?? []).filter((i) => i.currency === 'BRL' && i.amount > 0), [items]);
  const H = W > 0 && W < 560 ? W * 1.5 : W * 0.56;
  const rects = useMemo(() => (W ? squarify(sized, (i) => Math.sqrt(i.amount), W, H) : []), [sized, W, H]);
  if (!items) return <Figure n={n}>{placeholder}</Figure>;
  const total = sized.reduce((a, i) => a + i.amount, 0);
  const maxA = Math.max(...sized.map((i) => i.amount), 1);
  const usd = items.filter((i) => i.currency === 'USD' && i.amount > 0);
  const pending = items.filter((i) => i.amount <= 0);

  return (
    <Figure n={n} caption={`${m.total}: ${formatAmount(total, 'BRL', locale)}`}>
      {sized.length === 0 ? (
        <p className="ig-ph">{m.empty}</p>
      ) : (
        <div ref={boxRef} className="igtree" style={{ height: H || 360 }}>
          {rects.map((r) => {
            const heat = Math.sqrt(r.item.amount / maxA);
            const label = r.w >= 84 && r.h >= 44;
            const amount = r.w >= 80 && r.h >= 24;
            const big = r.w >= 170 && r.h >= 100;
            const fmt = formatAmount(r.item.amount, 'BRL', locale);
            return (
              <Link
                key={r.item.id}
                href={href(schemePath(r.item.id))}
                prefetch={false}
                title={`${r.item.label} — ${fmt}`}
                aria-label={`${r.item.label} — ${fmt}`}
                className={big ? 'big' : undefined}
                style={{ left: r.x, top: r.y, width: r.w, height: r.h, ['--heat' as string]: `${Math.round(12 + heat * 58)}%` }}
              >
                {label && <span>{r.item.label}</span>}
                {amount && <b>{fmt}</b>}
              </Link>
            );
          })}
        </div>
      )}
      {usd.length > 0 && (
        <div className="igtags">
          <span className="iglab">{m.other}</span>
          {usd.map((i) => (
            <Link key={i.id} href={href(schemePath(i.id))} prefetch={false}>
              {i.label} · <b>{formatAmount(i.amount, 'USD', locale)}</b>
            </Link>
          ))}
        </div>
      )}
      {pending.length > 0 && (
        <div className="igtags">
          <span className="iglab">{m.pending}</span>
          {pending.map((i) => (
            <Link key={i.id} href={href(schemePath(i.id))} prefetch={false}>
              {i.label}
            </Link>
          ))}
        </div>
      )}
    </Figure>
  );
}
