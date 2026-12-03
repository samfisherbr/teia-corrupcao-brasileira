'use client';

/**
 * Seção do Índice de Percepção da Corrupção na página inicial: painel de
 * controles à esquerda, gráfico à direita. Lê /api/cpi quando a seção se
 * aproxima da tela. Sem dados (banco vazio ou fora do ar), não aparece.
 */
import React, { useEffect, useRef, useState } from 'react';
import type { CpiData, CpiSeries } from '@/lib/cpi';
import type { Locale } from '@/lib/i18n';

const MAX = 4;
const RECENT_KEY = 'cpi-recent';
const DASHES = ['8 4', '2 4', '12 4 2 4', undefined];

const TEXT = {
  pt: {
    title: 'Índice de Percepção da Corrupção',
    lead: '0 = percebido como muito corrupto; 100 = muito íntegro. O índice mede a percepção sobre o setor público. Série comparável desde 2012.',
    countries: 'Países', regions: 'Regiões', search: 'Buscar país', recent: 'Recentes', results: 'Resultados', none: 'Nenhum país encontrado.',
    limit: 'O Brasil fica sempre no gráfico. Compare com até 4.', brazil: 'Brasil', score: (y: number) => `Brasil em ${y}`,
    rank: (n: number) => `${n}º`, of: (n: number) => `de ${n} posições`, since: (y: number) => `pontos desde ${y}`,
    chart: 'Pontuação no IPC por ano, de 0 a 100', table: 'Ver os números em tabela', year: 'Ano',
    by: 'by Transparency International está licenciado sob', changes: 'Alterações: seleção de dados, gráfico, nomes traduzidos e variação calculada por este site.',
  },
  en: {
    title: 'Corruption Perceptions Index',
    lead: '0 = perceived as highly corrupt; 100 = very clean. The index measures perceptions of the public sector. Comparable series from 2012.',
    countries: 'Countries', regions: 'Regions', search: 'Search country', recent: 'Recent', results: 'Results', none: 'No country found.',
    limit: 'Brazil always stays on the chart. Compare it with up to 4.', brazil: 'Brazil', score: (y: number) => `Brazil in ${y}`,
    rank: (n: number) => `No. ${n}`, of: (n: number) => `out of ${n}`, since: (y: number) => `points since ${y}`,
    chart: 'CPI score by year, from 0 to 100', table: 'Show the figures as a table', year: 'Year',
    by: 'by Transparency International is licensed under', changes: 'Changes: data selection, chart, and change calculated by this site.',
  },
  es: {
    title: 'Índice de Percepción de la Corrupción',
    lead: '0 = percibido como muy corrupto; 100 = muy íntegro. El índice mide la percepción sobre el sector público. Serie comparable desde 2012.',
    countries: 'Países', regions: 'Regiones', search: 'Buscar país', recent: 'Recientes', results: 'Resultados', none: 'No se ha encontrado ningún país.',
    limit: 'Brasil permanece siempre en el gráfico. Compárelo con un máximo de 4.', brazil: 'Brasil', score: (y: number) => `Brasil en ${y}`,
    rank: (n: number) => `${n}.º`, of: (n: number) => `de ${n} puestos`, since: (y: number) => `puntos desde ${y}`,
    chart: 'Puntuación en el IPC por año, de 0 a 100', table: 'Ver las cifras en una tabla', year: 'Año',
    by: 'by Transparency International tiene licencia', changes: 'Cambios: selección de datos, gráfico, nombres traducidos y variación calculada por este sitio.',
  },
};

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export default function CpiSection({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const anchor = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<CpiData | null>(null);
  const [mode, setMode] = useState<'countries' | 'regions'>('countries');
  const [picked, setPicked] = useState({ countries: ['ARG', 'CHL'], regions: ['AME', 'TOTAL'] });
  const [recent, setRecent] = useState<string[]>(['ARG', 'CHL', 'URY']);
  // Cada série mantém o mesmo estilo de linha (vaga 0..MAX-1) até ser desmarcada.
  const [slots, setSlots] = useState<Record<string, number>>({ ARG: 0, CHL: 1, AME: 0, TOTAL: 1 });
  const [q, setQ] = useState('');

  useEffect(() => {
    const el = anchor.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        try {
          const saved: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? 'null');
          if (Array.isArray(saved)) setRecent(saved.filter((s): s is string => typeof s === 'string').slice(0, 6));
        } catch {
          // sem armazenamento: ficam os recentes padrão
        }
        fetch(`/api/cpi?lang=${locale}`)
          .then((r) => (r.ok ? (r.json() as Promise<CpiData>) : null))
          .then((d) => d && d.years.length > 0 && setData(d))
          .catch(() => {});
      },
      { rootMargin: '400px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [locale]);

  const brazil = data?.countries.find((c) => c.code === 'BRA');
  if (!data || !brazil) return <div ref={anchor} style={{ minHeight: 1 }} />;

  const { years } = data;
  const last = years.length - 1;
  const isCountries = mode === 'countries';
  const pool: CpiSeries[] = isCountries ? data.countries.filter((c) => c.code !== 'BRA') : data.regions;
  const byCode = new Map(pool.map((s) => [s.code, s]));
  const selected = picked[mode].map((c) => byCode.get(c)).filter((s): s is CpiSeries => !!s);

  const toggle = (code: string) => {
    const has = picked[mode].includes(code);
    const nextSlots = { ...slots };
    let list: string[];
    if (has) {
      list = picked[mode].filter((c) => c !== code);
      delete nextSlots[code];
    } else {
      list = [...picked[mode], code];
      if (list.length > MAX) {
        const evicted = list[0];
        list = list.slice(1);
        nextSlots[code] = nextSlots[evicted];
        delete nextSlots[evicted];
      } else {
        const used = new Set(picked[mode].map((c) => nextSlots[c]));
        nextSlots[code] = [0, 1, 2, 3].find((n) => !used.has(n)) ?? 0;
      }
    }
    setSlots(nextSlots);
    setPicked({ ...picked, [mode]: list });
    setQ('');
    if (isCountries && !has) {
      const next = [code, ...recent.filter((c) => c !== code)].slice(0, 6);
      setRecent(next);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // sem armazenamento: vale só nesta visita
      }
    }
  };

  const found = q ? pool.filter((s) => fold(s.name).includes(fold(q))).slice(0, 8) : [];
  const options = !isCountries
    ? pool
    : q
      ? found
      : [...new Set([...picked.countries, ...recent])].map((c) => byCode.get(c)).filter((s): s is CpiSeries => !!s);

  const W = 760;
  const H = 400;
  const x = (i: number) => 34 + (i * (W - 52)) / Math.max(last, 1);
  const y = (v: number) => 10 + ((100 - v) * (H - 38)) / 100;
  const lines = [{ ...brazil, name: t.brazil } as CpiSeries, ...selected].map((s, k) => ({
    ...s,
    color: k === 0 ? 'var(--accent)' : (slots[s.code] ?? 0) % 2 ? 'var(--muted)' : 'var(--ink)',
    width: k === 0 ? 4 : 2,
    dash: k === 0 ? undefined : DASHES[(slots[s.code] ?? 0) % DASHES.length],
    points: s.scores.flatMap((v, i) => (v == null ? [] : [`${x(i)},${y(v)}`])).join(' '),
  }));

  const now = brazil.scores[last];
  const first = brazil.scores[0];
  const rank = brazil.ranks[last];
  const total = data.countries.filter((c) => c.scores[last] != null).length;
  const diff = now != null && first != null ? now - first : null;

  return (
    <section className="sec cpi" style={{ borderBottom: 0 }}>
      <h2 className="sh">{t.title}</h2>
      <p>{t.lead}</p>
      <div className="cpi-grid">
        <div className="cpi-panel">
          <dl className="cpi-stats">
            <div><dt>{t.score(years[last])}</dt><dd>{now ?? '—'}</dd></div>
            {rank != null && <div><dt>{t.of(total)}</dt><dd>{t.rank(rank)}</dd></div>}
            {diff != null && <div><dt>{t.since(years[0])}</dt><dd>{diff > 0 ? `+${diff}` : diff}</dd></div>}
          </dl>
          <div className="cpi-chips">
            {(['countries', 'regions'] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setQ(''); }}>
                {t[m]}
              </button>
            ))}
          </div>
          <p className="datel">{t.limit}</p>
          {isCountries && (
            <label className="datel">
              {t.search}
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
          )}
          {isCountries && <div className="eyebrow">{q ? t.results : t.recent}</div>}
          <div className="cpi-chips">
            {options.map((s) => (
              <button key={s.code} type="button" aria-pressed={picked[mode].includes(s.code)} onClick={() => toggle(s.code)}>
                {s.name}
              </button>
            ))}
          </div>
          {q && found.length === 0 && <p>{t.none}</p>}
        </div>
        <div style={{ minWidth: 0 }}>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.chart}>
            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line x1={34} x2={W - 18} y1={y(v)} y2={y(v)} stroke="var(--rule)" opacity={0.3} />
                <text x={4} y={y(v) + 4}>{v}</text>
              </g>
            ))}
            {years.map((yr, i) =>
              (last - i) % 3 === 0 ? (
                <text key={yr} x={x(i)} y={H - 6} textAnchor="middle">{yr}</text>
              ) : null
            )}
            {lines.map((l) => (
              <polyline key={l.code} points={l.points} fill="none" stroke={l.color} strokeWidth={l.width} strokeDasharray={l.dash} />
            ))}
          </svg>
          <ul className="cpi-legend">
            {lines.map((l) => (
              <li key={l.code}>
                <svg width="30" height="8" aria-hidden="true">
                  <line x1="0" x2="30" y1="4" y2="4" stroke={l.color} strokeWidth={l.width} strokeDasharray={l.dash} />
                </svg>
                {l.name}: {l.scores[last] ?? '—'}
              </li>
            ))}
          </ul>
          <details>
            <summary>{t.table}</summary>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr><th>{t.year}</th>{lines.map((l) => <th key={l.code}>{l.name}</th>)}</tr>
                </thead>
                <tbody>
                  {years.map((yr, i) => (
                    <tr key={yr}><th>{yr}</th>{lines.map((l) => <td key={l.code}>{l.scores[i] ?? '—'}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </div>
      <p className="datel">
        <a href={`https://www.transparency.org/en/cpi/${years[last]}`}>Corruption Perceptions Index ({years[last]})</a> {t.by}{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. {t.changes}
      </p>
    </section>
  );
}
