/**
 * Leitura do Cloudflare D1 para páginas renderizadas no servidor (dossiês,
 * índice, página inicial, correções, sitemap) e para /api/dossiers.
 * A API do grafo (app/api/graph/route.ts) tem o próprio diagnóstico de erros;
 * aqui, qualquer falha devolve `null` e cada página decide o que mostrar (o
 * D1 é a única fonte dos textos: não há cópia em arquivo).
 *
 * Só funciona rodando no Cloudflare (Worker do OpenNext, ou `npm run preview`):
 * o binding vem de getCloudflareContext(). As páginas que usam este módulo
 * declaram `export const dynamic = 'force-dynamic'`, para nunca serem geradas
 * no build, sem banco. Em `next dev`, o binding é o do wrangler.toml
 * (initOpenNextCloudflareForDev, em next.config.js); sem ele, getDB() devolve null.
 *
 * IDIOMA: as funções recebem o idioma da página. Em inglês e espanhol, nomes
 * de esquemas, resumos e descrições dos vínculos vêm das tabelas de tradução
 * (lib/translations.ts); o que não tiver tradução em dia vem em português.
 * Banco sem as tabelas de tradução → tudo em português, sem erro.
 */
import { getCloudflareContext } from '@opennextjs/cloudflare';
import {
  isMissingTimelineTable,
  timelineFromRow,
  toAmountKind,
  type AmountKind,
  type GraphNode,
  type LinkStatus,
  type LinkType,
  type NodeType,
  type SchemeTimeline,
} from '@/types/graph';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n';
import type {
  Correction,
  CorrectionKind,
  DossierCatalog,
  DossierSource,
  SchemeDossier,
} from '@/lib/dossiers';
import {
  applyLinkTranslation,
  applyNodeTranslation,
  dbLang,
  isMissingTranslationTables,
  linkSelect,
  nodeSelect,
} from '@/lib/translations';
import { edgeCachedJson } from '@/lib/edgeCache';

interface D1Result<T> {
  results: T[];
}
interface D1Prepared {
  bind(...values: unknown[]): D1Prepared;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}
interface D1Database {
  prepare(sql: string): D1Prepared;
  batch<T = Record<string, unknown>>(stmts: D1Prepared[]): Promise<D1Result<T>[]>;
}

type Row = Record<string, unknown>;

const clean = (v: unknown): unknown =>
  v === undefined || v === '' || v === 'NULL' || v === 'N/A' ? null : v;

const toNode = (raw: Row): GraphNode => {
  const r = applyNodeTranslation(raw);
  return {
  id: String(r.id),
  label: String(r.label ?? r.id),
  type: r.type as NodeType,
  party: (clean(r.party) as string | null) ?? null,
  summary: (clean(r.summary) as string | null) ?? null,
  image_url: (clean(r.image_url) as string | null) ?? null,
  image_credit: (clean(r.image_credit) as string | null) ?? null,
  image_source_url: (clean(r.image_source_url) as string | null) ?? null,
  };
};

/**
 * Roda `run` com o idioma pedido; se o banco ainda não tiver as tabelas de
 * tradução, roda de novo em português (lang = null) em vez de falhar.
 */
async function withLang<T>(locale: Locale, run: (lang: string | null) => Promise<T>): Promise<T> {
  const lang = dbLang(locale);
  if (!lang) return run(null);
  try {
    return await run(lang);
  } catch (e) {
    if (!isMissingTranslationTables(e)) throw e;
    return run(null);
  }
}

/** Só aceita http(s): um `javascript:` vindo do banco nunca vira link. */
export const safeHttpUrl = (v: unknown): string | null => {
  const s = clean(v);
  return typeof s === 'string' && /^https?:\/\//i.test(s.trim()) ? s.trim() : null;
};

/** Vínculo direto de um esquema com outra entidade, como aparece no dossiê. */
export interface SchemeConnection {
  key: string;
  entity: GraphNode;
  relation: string;
  type: LinkType | null;
  status: LinkStatus;
  year: number | null;
  amount: string | null;
  amount_note: string | null;
  amount_kind: AmountKind | null;
  source_url: string | null;
  reviewed_at: string | null;
}

export function getDB(): D1Database | null {
  try {
    const { env } = getCloudflareContext() as unknown as { env: { DB?: D1Database } };
    return env.DB ?? null;
  } catch {
    return null; // fora do Cloudflare (ex.: build, ou next dev sem o binding)
  }
}

/**
 * Por quanto tempo os dados dos dossiês ficam no cache de borda
 * (lib/edgeCache.ts): até FRESH, sem consultar o banco; depois, até MAX_AGE,
 * a cópia ainda é entregue enquanto o banco é consultado em segundo plano.
 */
const PAGE_CACHE = { freshSeconds: 600, maxAgeSeconds: 3600 } as const;

/** Números de um esquema no índice. */
export interface SchemeStats {
  /** Entidades distintas ligadas ao esquema. */
  entities: number;
  /** Vínculos diretos do esquema. */
  links: number;
  /** Vínculos por status jurídico. */
  status: Partial<Record<LinkStatus, number>>;
}

/** Formato guardado no cache (JSON: sem Map). */
interface SchemeIndexData {
  nodes: GraphNode[];
  years: [string, number][];
  entityTerms: [string, string[]][];
  stats: [string, SchemeStats][];
  timelines: [string, SchemeTimeline][];
  totals: { nodes: number; links: number; status: Partial<Record<LinkStatus, number>> };
}

export interface SchemeIndex {
  /** Nós do tipo esquema (com `timeline` quando há registro). */
  nodes: GraphNode[];
  years: Map<string, number>;
  /** Nomes e partidos das entidades ligadas a cada esquema (para a busca). */
  entityTerms: Map<string, string[]>;
  stats: Map<string, SchemeStats>;
  /** Totais do banco inteiro: nós, vínculos e vínculos por status. */
  totals: SchemeIndexData['totals'];
}

/**
 * Índice de esquemas: nós do tipo esquema com a linha do tempo, o ano do
 * vínculo datado mais antigo (mesma regra de computeSchemeStartYears em
 * lib/schemes.ts), os números de cada um (entidades, vínculos por status), os
 * nomes das entidades ligadas (para a busca) e os totais do banco. Uma ida ao
 * banco com leituras simples e o resto calculado aqui, guardado no cache de
 * borda. Null se o banco não responder.
 */
export async function loadSchemeIndex(locale: Locale): Promise<SchemeIndex | null> {
  const db = getDB();
  if (!db) return null;
  try {
    const data = await edgeCachedJson<SchemeIndexData>(
      `scheme-index-v2/${locale}`,
      async () => {
        const [nodesRes, linksRes] = await withLang(locale, (lang) =>
          db.batch<Row>([db.prepare(nodeSelect(lang)), db.prepare('SELECT source, target, year, status FROM links')])
        );
        // Linha do tempo (migração 0010) à parte: banco sem a tabela não derruba o índice.
        let tlRows: Row[] = [];
        try {
          [{ results: tlRows }] = await db.batch<Row>([db.prepare('SELECT * FROM scheme_timelines')]);
        } catch (e) {
          if (!isMissingTimelineTable(e)) throw e;
        }
        const byId = new Map(nodesRes.results.map((r) => [String(r.id), r]));
        const isScheme = (id: string) => byId.get(id)?.type === 'scheme';
        const years = new Map<string, number>();
        const terms = new Map<string, string[]>();
        const ents = new Map<string, Set<string>>();
        const stats = new Map<string, SchemeStats>();
        const totals: SchemeIndexData['totals'] = { nodes: nodesRes.results.length, links: 0, status: {} };

        // Cada vínculo conta para o(s) esquema(s) nas suas pontas.
        const visit = (schemeId: string, otherId: string, rawYear: unknown, status: LinkStatus) => {
          const y = Math.trunc(Number(clean(rawYear)));
          if (Number.isFinite(y) && y > 0) years.set(schemeId, Math.min(years.get(schemeId) ?? y, y));
          const other = byId.get(otherId);
          if (!other) return; // vínculo apontando para id inexistente
          if (!terms.has(schemeId)) terms.set(schemeId, []);
          // Busca: o nome em português sempre entra; no outro idioma, o traduzido também.
          for (const v of [other.label, clean(other._tr_label), clean(other.party)]) if (v) terms.get(schemeId)!.push(String(v));
          if (!ents.has(schemeId)) ents.set(schemeId, new Set());
          ents.get(schemeId)!.add(otherId);
          const st = stats.get(schemeId) ?? { entities: 0, links: 0, status: {} };
          st.links += 1;
          st.status[status] = (st.status[status] ?? 0) + 1;
          stats.set(schemeId, st);
        };
        for (const l of linksRes.results) {
          const source = String(l.source);
          const target = String(l.target);
          if (!byId.has(source) || !byId.has(target)) continue;
          const status = l.status as LinkStatus;
          totals.links += 1;
          totals.status[status] = (totals.status[status] ?? 0) + 1;
          if (isScheme(source)) visit(source, target, l.year, status);
          if (isScheme(target) && target !== source) visit(target, source, l.year, status);
        }
        for (const [id, set] of ents) stats.get(id)!.entities = set.size;
        const timelines: [string, SchemeTimeline][] = [];
        for (const r of tlRows) {
          const tl = timelineFromRow(r);
          if (tl) timelines.push([String(r.scheme_id), tl]);
        }

        return {
          nodes: nodesRes.results.filter((r) => r.type === 'scheme').map(toNode),
          years: [...years],
          entityTerms: [...terms],
          stats: [...stats],
          timelines,
          totals,
        };
      },
      PAGE_CACHE
    );
    const tl = new Map(data.timelines);
    return {
      nodes: data.nodes.map((n) => ({ ...n, timeline: tl.get(n.id) ?? null })),
      years: new Map(data.years),
      entityTerms: new Map(data.entityTerms),
      stats: new Map(data.stats),
      totals: data.totals,
    };
  } catch (e) {
    console.error('[lib/db] loadSchemeIndex:', e);
    return null;
  }
}

/** Outro esquema com envolvidos em comum com um dossiê. */
export interface RelatedScheme {
  id: string;
  /** Ids das entidades que aparecem nos dois esquemas. */
  shared: string[];
}

/**
 * Esquemas que têm ao menos uma entidade (pessoa, empresa, partido) em comum
 * com `id`, do que mais compartilha ao que menos. Uma consulta (as entidades
 * do esquema e todos os vínculos delas), no cache de borda. Lista vazia se o
 * banco falhar: a seção é complementar e não derruba o dossiê.
 */
export async function loadRelatedSchemes(id: string): Promise<RelatedScheme[]> {
  const db = getDB();
  if (!db) return [];
  try {
    return await edgeCachedJson(
      `related/${encodeURIComponent(id)}`,
      async () => {
        const [res] = await db.batch<Row>([
          db
            .prepare(
              `WITH ents AS (SELECT target AS e FROM links WHERE source = ?1 UNION SELECT source FROM links WHERE target = ?1)
               SELECT l.source, l.target, ns.type AS stype, nt.type AS ttype
                 FROM links l
                 JOIN nodes ns ON ns.id = l.source
                 JOIN nodes nt ON nt.id = l.target
                WHERE l.source IN (SELECT e FROM ents) OR l.target IN (SELECT e FROM ents)`
            )
            .bind(id),
        ]);
        const mine = new Set<string>();
        const shared = new Map<string, Set<string>>();
        for (const r of res.results) {
          const [s, t] = [String(r.source), String(r.target)];
          // Pares (entidade do caso → outro esquema).
          for (const [ent, other, otherType] of [[s, t, r.ttype], [t, s, r.stype]] as const) {
            if (other === id && otherType === 'scheme') mine.add(ent);
            if (other !== id && otherType === 'scheme') {
              if (!shared.has(other)) shared.set(other, new Set());
              shared.get(other)!.add(ent);
            }
          }
        }
        return [...shared]
          .map(([sid, set]) => ({ id: sid, shared: [...set].filter((e) => mine.has(e) && e !== sid) }))
          .filter((r) => r.shared.length > 0)
          .sort((a, b) => b.shared.length - a.shared.length || a.id.localeCompare(b.id));
      },
      PAGE_CACHE
    );
  } catch (e) {
    console.error('[lib/db] loadRelatedSchemes:', e);
    return [];
  }
}

/**
 * Esquema e seus vínculos diretos (cada um com a entidade da outra ponta, o
 * status, o ano e a fonte), numa única ida ao banco (consultas por índice:
 * idx_links_source / idx_links_target), guardado no cache de borda. Null se o
 * banco não responder.
 *
 * `SELECT l.*` (em lib/translations.ts) de propósito: funciona com ou sem as
 * colunas opcionais (reviewed_at, amount_note…) — as que faltarem viram null.
 */
export async function loadScheme(
  id: string,
  locale: Locale
): Promise<{ scheme: GraphNode | null; connections: SchemeConnection[]; dossier: SchemeDossier | null } | null> {
  const db = getDB();
  if (!db) return null;
  try {
    // "Não encontrado" (scheme null) não é guardado: um esquema recém-inserido aparece na hora.
    return await edgeCachedJson(
      `scheme/${locale}/${encodeURIComponent(id)}`,
      async () => {
        const [self, linksRes, nodesRes] = await withLang(locale, (lang) =>
          db.batch<Row>([
            db.prepare(`${nodeSelect(lang)} WHERE n.id = ?1`).bind(id),
            db.prepare(`${linkSelect(lang)} WHERE l.source = ?1 OR l.target = ?1`).bind(id),
            db
              .prepare(
                `${nodeSelect(lang)} WHERE n.id <> ?1 AND n.id IN (
                   SELECT target FROM links WHERE source = ?1
                   UNION SELECT source FROM links WHERE target = ?1)`
              )
              .bind(id),
          ])
        );
        const byId = new Map(nodesRes.results.map((r) => [String(r.id), toNode(r)]));
        const connections: SchemeConnection[] = [];
        for (const raw of linksRes.results) {
          const r = applyLinkTranslation(raw);
          const otherId = String(r.source) === id ? String(r.target) : String(r.source);
          const entity = byId.get(otherId);
          if (!entity) continue; // vínculo apontando para id inexistente
          const year = Number(clean(r.year));
          connections.push({
            key: String(r.id ?? r._rowid),
            entity,
            relation: String(clean(r.relation) ?? ''),
            type: (clean(r.type) as LinkType | null) ?? null,
            status: r.status as LinkStatus,
            year: clean(r.year) !== null && Number.isFinite(year) && year > 0 ? Math.trunc(year) : null,
            amount: (clean(r.amount) as string | null) ?? null,
            amount_note: (clean(r.amount_note) as string | null) ?? null,
            amount_kind: toAmountKind(r.amount_kind),
            source_url: safeHttpUrl(r.source_url),
            reviewed_at: (clean(r.reviewed_at) as string | null) ?? null,
          });
        }
        if (!self.results[0]) return { scheme: null, connections, dossier: null };
        // Linha do tempo (migração 0010) à parte: banco sem a tabela não derruba o dossiê.
        let timeline: SchemeTimeline | null = null;
        try {
          const [tl] = await db.batch<Row>([db.prepare('SELECT * FROM scheme_timelines WHERE scheme_id = ?1').bind(id)]);
          timeline = tl.results[0] ? timelineFromRow(tl.results[0]) : null;
        } catch (e) {
          if (!isMissingTimelineTable(e)) throw e;
        }
        // Texto do dossiê (migração 0012). Esquema sem dossiê escrito → null.
        const [det, src] = await db.batch<Row>([
          db.prepare(`${DOSSIER_SELECT} WHERE d.scheme_id = ?2`).bind(dossierLang(locale), id),
          db.prepare('SELECT title, url FROM scheme_sources WHERE scheme_id = ?1 ORDER BY position').bind(id),
        ]);
        const dossier = det.results[0] ? toDossier(det.results[0], locale, src.results) : null;
        return { scheme: { ...toNode(self.results[0]), timeline }, connections, dossier };
      },
      { ...PAGE_CACHE, shouldCache: (v) => v.scheme !== null }
    );
  } catch (e) {
    console.error('[lib/db] loadScheme:', e);
    return null;
  }
}

// ============================================================================
// DOSSIÊS E CORREÇÕES (migração 0012)
// ============================================================================

/**
 * Texto do dossiê em português e, ao lado (prefixo tr_), a tradução no idioma
 * ?1 ('pt' não casa com nenhuma linha: a coluna lang só aceita en/es).
 */
const DOSSIER_SELECT = `SELECT d.scheme_id, d.published_at, d.reviewed_at, d.context, d.mechanism, d.impact, d.legal_status,
       t.reviewed_at AS tr_reviewed_at, t.context AS tr_context, t.mechanism AS tr_mechanism,
       t.impact AS tr_impact, t.legal_status AS tr_legal_status
  FROM scheme_details d
  LEFT JOIN scheme_detail_translations t ON t.scheme_id = d.scheme_id AND t.lang = ?1`;

const dossierLang = (locale: Locale): string => dbLang(locale) ?? 'pt';

/** Linha de DOSSIER_SELECT → dossiê no idioma. A tradução só vale se o reviewed_at for o mesmo do português. */
function toDossier(r: Row, locale: Locale, sources: Row[]): SchemeDossier {
  const fresh = r.tr_reviewed_at != null && r.tr_reviewed_at === r.reviewed_at;
  const pick = (col: string) => String((fresh ? r[`tr_${col}`] : r[col]) ?? '');
  return {
    publishedAt: (clean(r.published_at) as string | null) ?? null,
    reviewedAt: String(r.reviewed_at),
    context: pick('context'),
    mechanism: pick('mechanism'),
    impact: pick('impact'),
    legalStatus: pick('legal_status'),
    translationPending: locale !== DEFAULT_LOCALE && !fresh,
    sources: sources.map(toSource),
  };
}

const toSource = (r: Row): DossierSource => ({ title: String(r.title), url: safeHttpUrl(r.url) ?? '' });

/**
 * Títulos de todos os esquemas (label do nó, no idioma) e os dossiês escritos
 * (sem as fontes). Usado pela página inicial, índice, correções, sitemap,
 * imagem de compartilhamento e /api/dossiers. Null se o banco não responder.
 */
export async function loadDossierCatalog(locale: Locale): Promise<DossierCatalog | null> {
  const db = getDB();
  if (!db) return null;
  try {
    return await edgeCachedJson<DossierCatalog>(
      `dossiers/${locale}`,
      async () => {
        const [nodesRes, detRes, srcRes] = await withLang(locale, (lang) =>
          db.batch<Row>([
            db.prepare(`${nodeSelect(lang)} WHERE n.type = 'scheme'`),
            db.prepare(DOSSIER_SELECT).bind(dossierLang(locale)),
            db.prepare('SELECT scheme_id, title, url FROM scheme_sources ORDER BY scheme_id, position'),
          ])
        );
        const sourcesById = new Map<string, Row[]>();
        for (const r of srcRes.results) {
          const k = String(r.scheme_id);
          sourcesById.set(k, [...(sourcesById.get(k) ?? []), r]);
        }
        const titles: Record<string, string> = {};
        for (const r of nodesRes.results) {
          const n = toNode(r);
          titles[n.id] = n.label;
        }
        const dossiers: Record<string, SchemeDossier> = {};
        for (const r of detRes.results) dossiers[String(r.scheme_id)] = toDossier(r, locale, sourcesById.get(String(r.scheme_id)) ?? []);
        return { titles, dossiers };
      },
      PAGE_CACHE
    );
  } catch (e) {
    console.error('[lib/db] loadDossierCatalog:', e);
    return null;
  }
}

const CORRECTION_KINDS: readonly CorrectionKind[] = ['correcao', 'atualizacao', 'direito_de_resposta'];

/**
 * Registro de correções no idioma da página, da mais recente para a mais
 * antiga (mesma data: a inserida por último primeiro). Sem tradução, o texto
 * vem em português (isTranslated: false). Null se o banco não responder.
 */
export async function loadCorrections(locale: Locale): Promise<Correction[] | null> {
  const db = getDB();
  if (!db) return null;
  try {
    const rows = await edgeCachedJson<Row[]>(
      'corrections',
      async () => {
        const [res] = await db.batch<Row>([
          db.prepare('SELECT date, scheme_id, kind, summary, summary_en, summary_es FROM corrections ORDER BY date DESC, id DESC'),
        ]);
        return res.results;
      },
      PAGE_CACHE
    );
    return rows
      .filter((r) => CORRECTION_KINDS.includes(r.kind as CorrectionKind))
      .map((r) => {
        const translated = locale === DEFAULT_LOCALE ? null : (clean(r[`summary_${locale}`]) as string | null);
        return {
          date: String(r.date),
          schemeId: (clean(r.scheme_id) as string | null) ?? null,
          kind: r.kind as CorrectionKind,
          text: translated ?? String(r.summary),
          isTranslated: locale === DEFAULT_LOCALE || !!translated,
        };
      });
  } catch (e) {
    console.error('[lib/db] loadCorrections:', e);
    return null;
  }
}
