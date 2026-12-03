/**
 * Índice de Percepção da Corrupção (Transparência Internacional, CC BY 4.0),
 * lido do banco D1 cpi_db (env.CPI_DB, schema_cpi.sql). Falha → null.
 */
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { edgeCachedJson } from '@/lib/edgeCache';
import type { Locale } from '@/lib/i18n';

export interface CpiSeries {
  code: string;
  name: string;
  /** Uma posição por ano de `years`; null = sem dado. */
  scores: (number | null)[];
}

export interface CpiData {
  years: number[];
  countries: (CpiSeries & { ranks: (number | null)[] })[];
  regions: CpiSeries[];
}

interface Statement {
  all<T>(): Promise<{ results: T[] }>;
}
interface Db {
  prepare(sql: string): Statement;
}

type Score = { code: string; year: number; score: number; rank: number | null };
type Name = { code: string; name: string };

async function query(db: Db, lang: Locale): Promise<CpiData> {
  // `lang` vem de LOCALES (pt, en, es): seguro como nome de coluna.
  const col = `name_${lang}`;
  const all = async <T>(sql: string) => (await db.prepare(sql).all<T>()).results;
  const [countries, regions, scores, averages] = await Promise.all([
    all<Name>(`SELECT iso3 AS code, ${col} AS name FROM countries`),
    all<Name>(`SELECT code, ${col} AS name FROM regions`),
    all<Score>('SELECT iso3 AS code, year, score, rank FROM country_scores'),
    all<Score>('SELECT region_code AS code, year, average_score AS score, NULL AS rank FROM region_averages'),
  ]);
  const years = [...new Set(scores.map((s) => s.year))].sort((a, b) => a - b);
  const index = (rows: Score[]) => new Map(rows.map((r) => [`${r.code}|${r.year}`, r]));
  const byCountry = index(scores);
  const byRegion = index(averages);
  return {
    years,
    countries: countries
      .map((c) => ({
        ...c,
        scores: years.map((y) => byCountry.get(`${c.code}|${y}`)?.score ?? null),
        ranks: years.map((y) => byCountry.get(`${c.code}|${y}`)?.rank ?? null),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, lang)),
    regions: regions.map((r) => ({ ...r, scores: years.map((y) => byRegion.get(`${r.code}|${y}`)?.score ?? null) })),
  };
}

export async function loadCpi(lang: Locale): Promise<CpiData | null> {
  try {
    const { env } = getCloudflareContext() as unknown as { env: { CPI_DB?: Db } };
    const db = env.CPI_DB;
    if (!db) return null;
    return await edgeCachedJson(`cpi/${lang}`, () => query(db, lang), {
      freshSeconds: 600,
      maxAgeSeconds: 3600,
      shouldCache: (d) => d.years.length > 0,
    });
  } catch (e) {
    console.error('[cpi] falha ao ler o cpi_db:', e);
    return null;
  }
}
