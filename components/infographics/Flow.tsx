'use client';

/**
 * Fig. 2 — Tipos de vínculo (transação, contrato, processo) × situação
 * jurídica: uma barra por tipo, comprimento proporcional ao número de
 * vínculos, dividida pelas cores de status (as mesmas do mapa).
 */
import React, { useMemo } from 'react';
import { useI18n } from '@/components/I18nProvider';
import StatusBar from '@/components/site/StatusBar';
import { buildFlow } from '@/lib/infographics';
import { STATUS_ORDER } from '@/lib/period';
import { Figure, useChartModel } from './shared';

export default function Flow({ n }: { n: number }) {
  const { t } = useI18n();
  const f = t.news.infographics.flow;
  const { model, placeholder } = useChartModel();
  const data = useMemo(() => (model ? buildFlow(model) : null), [model]);
  if (!data) return <Figure n={n}>{placeholder}</Figure>;
  const max = Math.max(...data.rows.map((r) => r.total), 1);
  const pct = (v: number) => (data.total ? Math.round((v / data.total) * 100) : 0);
  return (
    <Figure n={n} caption={data.untyped > 0 ? f.untyped(data.untyped) : undefined}>
      <ul className="igflow">
        {data.rows.map((r) => (
          <li key={r.type}>
            <span className="lab">
              <b>{f.types[r.type]}</b>
              <small>
                {t.news.infographics.overview.linksCount(r.total)} · {pct(r.total)}%
              </small>
            </span>
            <span className="track">
              <span style={{ width: `${(r.total / max) * 100}%` }}>
                <StatusBar status={r.status} labels={t.status} className="sbar igsbar" />
              </span>
            </span>
          </li>
        ))}
      </ul>
      <ul className="leg igleg">
        {STATUS_ORDER.slice().reverse().map((k) => (
          <li key={k}>
            <span className="row" style={{ ['--c' as string]: `var(--s-${k})` }}>
              <span>{t.status[k]}</span>
              <span>{data.rows.reduce((a, r) => a + (r.status[k] ?? 0), 0)}</span>
            </span>
          </li>
        ))}
      </ul>
    </Figure>
  );
}
