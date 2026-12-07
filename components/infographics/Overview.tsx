'use client';

/**
 * Fig. 1 — Visão geral: os números do arquivo e o ranking de siglas (vínculos
 * do partido e dos seus políticos; esquemas alcançados). Cálculos em
 * lib/infographics.ts (buildPartyRanking, buildMoney).
 */
import React, { useMemo } from 'react';
import { useI18n } from '@/components/I18nProvider';
import { buildMoney, buildPartyRanking } from '@/lib/infographics';
import { formatAmount } from '@/lib/money';
import { Figure, useChartModel } from './shared';

export default function Overview({ n, impacts }: { n: number; impacts: Record<string, string> }) {
  const { t, locale } = useI18n();
  const o = t.news.infographics.overview;
  const { model, placeholder } = useChartModel();
  const data = useMemo(() => {
    if (!model) return null;
    const money = buildMoney(model, impacts);
    const brl = money.filter((m) => m.currency === 'BRL').reduce((a, m) => a + m.amount, 0);
    const schemes = model.nodes.filter((x) => x.type === 'scheme').length;
    return { ranking: buildPartyRanking(model), brl, schemes, entities: model.nodes.length - schemes, links: model.links.length };
  }, [model, impacts]);

  if (!data) return <Figure n={n}>{placeholder}</Figure>;
  const max = Math.max(...data.ranking.map((r) => r.links), 1);
  return (
    <Figure n={n} caption={o.caption}>
      <div className="nums ignums">
        <div>
          {data.schemes}
          <small>{o.schemes}</small>
        </div>
        <div>
          {data.entities}
          <small>{o.entities}</small>
        </div>
        <div>
          {data.links}
          <small>{o.links}</small>
        </div>
        <div title={o.volumeNote}>
          {data.brl > 0 ? formatAmount(data.brl, 'BRL', locale) : '—'}
          <small>{o.volume}</small>
        </div>
      </div>
      {data.ranking.length === 0 ? (
        <p className="ig-ph">{o.empty}</p>
      ) : (
        <ol className="igbars">
          {data.ranking.map((r) => (
            <li key={r.party}>
              <span className="lab">
                <b>{r.party}</b>
                <small>
                  {o.politicians(r.politicians)} · {o.inSchemes(r.schemes)}
                </small>
              </span>
              <span className="track">
                <i style={{ width: `${(r.links / max) * 100}%` }} />
              </span>
              <span className="val">{r.links}</span>
            </li>
          ))}
        </ol>
      )}
    </Figure>
  );
}
