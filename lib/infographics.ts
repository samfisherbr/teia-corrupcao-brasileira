/**
 * Cálculos puros da página Infográficos (/infograficos), sem React. Os
 * componentes ficam em components/infographics/. Tudo sai dos dados do mapa
 * (/api/graph, já com as pontas como texto: lib/graphData.ts → Model); nada é
 * fixo aqui, exceto a lista de presidentes de reserva.
 *
 * "Vínculo direto" = vínculo entre um esquema e uma entidade (pessoa, empresa,
 * partido). Vínculos entre duas entidades (político → partido etc.) entram nas
 * contagens gerais, mas não definem quem está num esquema.
 */
import type { Link, Model } from '@/lib/graphData';
import { parseAmount } from '@/lib/money';
import { decimalYear } from '@/lib/period';
import type { EndBasis, GraphNode, LinkStatus, LinkType, NodeType, StartBasis } from '@/types/graph';

type Data = Pick<Model, 'nodes' | 'links'>;

const byIdOf = (d: Data) => new Map(d.nodes.map((n) => [n.id, n]));

/** Gravidade, para escolher o status que representa vários vínculos (empate de ano → o mais grave). */
export const SEVERITY: Record<LinkStatus, number> = {
  confirmed: 0,
  under_investigation: 1,
  convicted_appealing: 2,
  annulled: 3,
  acquitted: 4,
  convicted_final: 5,
};

/** Status atual de um conjunto de vínculos: o do registro datado mais recente; empate → o mais grave. */
export function currentStatus(links: Pick<Link, 'status' | 'year'>[]): LinkStatus {
  return links.reduce((best, l) => {
    const by = best.year ?? 0;
    const ly = l.year ?? 0;
    return ly > by || (ly === by && SEVERITY[l.status] > SEVERITY[best.status]) ? l : best;
  }).status;
}

/** Pares esquema × entidade (só vínculos diretos), com os vínculos de cada par. */
function schemePairs(d: Data) {
  const byId = byIdOf(d);
  const pairs = new Map<string, { scheme: GraphNode; ent: GraphNode; links: Link[] }>();
  for (const l of d.links) {
    const a = byId.get(l.source);
    const b = byId.get(l.target);
    if (!a || !b) continue;
    const [scheme, ent] = a.type === 'scheme' && b.type !== 'scheme' ? [a, b] : b.type === 'scheme' && a.type !== 'scheme' ? [b, a] : [null, null];
    if (!scheme || !ent) continue;
    const key = `${ent.id}|${scheme.id}`;
    const cur = pairs.get(key) ?? { scheme, ent, links: [] };
    cur.links.push(l);
    pairs.set(key, cur);
  }
  return [...pairs.values()];
}

/* ------------------------------------------------------------------ */
/* 1. Visão geral: ranking de partidos                                 */
/* ------------------------------------------------------------------ */

export interface PartyRow {
  party: string;
  /** Pontas de vínculo de nós dessa sigla (o próprio partido e seus políticos). */
  links: number;
  politicians: number;
  /** Esquemas distintos ligados diretamente ao partido ou a um de seus políticos. */
  schemes: number;
}

export function buildPartyRanking(d: Data): PartyRow[] {
  const byId = byIdOf(d);
  const map = new Map<string, { links: number; politicians: Set<string>; schemes: Set<string> }>();
  const get = (p: string) => map.get(p) ?? map.set(p, { links: 0, politicians: new Set(), schemes: new Set() }).get(p)!;
  for (const n of d.nodes) {
    if (!n.party) continue;
    const r = get(n.party.toUpperCase());
    if (n.type === 'politician') r.politicians.add(n.id);
  }
  for (const l of d.links) {
    const a = byId.get(l.source);
    const b = byId.get(l.target);
    for (const [n, other] of [[a, b], [b, a]] as const) {
      const k = n?.party?.toUpperCase();
      if (!k || !map.has(k)) continue;
      const r = map.get(k)!;
      r.links += 1;
      if (other?.type === 'scheme') r.schemes.add(other.id);
    }
  }
  return [...map]
    .map(([party, r]) => ({ party, links: r.links, politicians: r.politicians.size, schemes: r.schemes.size }))
    .filter((r) => r.links > 0)
    .sort((a, b) => b.links - a.links || a.party.localeCompare(b.party));
}

/* ------------------------------------------------------------------ */
/* 2. Fluxo operacional: tipo de vínculo × situação jurídica          */
/* ------------------------------------------------------------------ */

export const LINK_TYPES: LinkType[] = ['transaction', 'contract', 'process'];

export interface FlowRow {
  type: LinkType;
  total: number;
  status: Partial<Record<LinkStatus, number>>;
}

export function buildFlow(d: Data): { rows: FlowRow[]; total: number; untyped: number } {
  const rows = LINK_TYPES.map((type) => ({ type, total: 0, status: {} as FlowRow['status'] }));
  let untyped = 0;
  for (const l of d.links) {
    const r = rows.find((x) => x.type === l.type);
    if (!r) {
      untyped += 1;
      continue;
    }
    r.total += 1;
    r.status[l.status] = (r.status[l.status] ?? 0) + 1;
  }
  return { rows, total: d.links.length, untyped };
}

/* ------------------------------------------------------------------ */
/* 3. Valores por esquema (treemap)                                    */
/* ------------------------------------------------------------------ */

export interface MoneyItem {
  id: string;
  label: string;
  amount: number;
  currency: 'BRL' | 'USD';
}

/**
 * Soma dos valores em reais dos vínculos diretos de cada esquema; sem nenhum,
 * o valor do campo "impacto" do dossiê (pode estar em dólares). Reais e dólares
 * nunca são somados entre si (ver lib/money.ts).
 */
export function buildMoney(d: Data, impacts: Record<string, string>): MoneyItem[] {
  const schemes = d.nodes.filter((n) => n.type === 'scheme');
  const brl = new Map<string, number>(schemes.map((s) => [s.id, 0]));
  for (const l of d.links) {
    const sid = brl.has(l.source) ? l.source : brl.has(l.target) ? l.target : null;
    if (!sid) continue;
    let v = 0;
    if (typeof l.amount_brl === 'number' && l.amount_brl > 0) v = l.amount_brl;
    else {
      const p = parseAmount(l.amount);
      if (p?.currency === 'BRL') v = p.value;
    }
    brl.set(sid, brl.get(sid)! + v);
  }
  return schemes
    .map((s): MoneyItem => {
      const v = brl.get(s.id) ?? 0;
      if (v > 0) return { id: s.id, label: s.label, amount: v, currency: 'BRL' };
      const p = parseAmount(impacts[s.id]);
      return p ? { id: s.id, label: s.label, amount: p.value, currency: p.currency } : { id: s.id, label: s.label, amount: 0, currency: 'BRL' };
    })
    .sort((a, b) => (a.currency === b.currency ? b.amount - a.amount : a.currency === 'BRL' ? -1 : 1));
}

export interface TreemapRect<T> {
  item: T;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Treemap "squarified" (Bruls et al.) num retângulo W×H. `weight` > 0;
 * ordene antes do maior para o menor.
 */
export function squarify<T>(items: T[], weight: (t: T) => number, W: number, H: number): TreemapRect<T>[] {
  const total = items.reduce((a, i) => a + weight(i), 0);
  if (!total || !items.length) return [];
  const scale = (W * H) / total;
  const out: TreemapRect<T>[] = [];
  let x = 0;
  let y = 0;
  let w = W;
  let h = H;
  let row: T[] = [];
  const area = (t: T) => weight(t) * scale;
  const worst = (r: T[], side: number) => {
    const s = r.reduce((a, i) => a + area(i), 0);
    const mx = Math.max(...r.map(area));
    const mn = Math.min(...r.map(area));
    return Math.max((side * side * mx) / (s * s), (s * s) / (side * side * mn));
  };
  const layout = (r: T[]) => {
    const s = r.reduce((a, i) => a + area(i), 0);
    if (w >= h) {
      const rw = s / h;
      let yy = y;
      r.forEach((i) => {
        const rh = area(i) / rw;
        out.push({ item: i, x, y: yy, w: rw, h: rh });
        yy += rh;
      });
      x += rw;
      w -= rw;
    } else {
      const rh = s / w;
      let xx = x;
      r.forEach((i) => {
        const rw = area(i) / rh;
        out.push({ item: i, x: xx, y, w: rw, h: rh });
        xx += rw;
      });
      y += rh;
      h -= rh;
    }
  };
  for (const it of items) {
    const side = Math.min(w, h);
    if (!row.length || worst([...row, it], side) <= worst(row, side)) row.push(it);
    else {
      layout(row);
      row = [it];
    }
  }
  if (row.length) layout(row);
  return out;
}

/* ------------------------------------------------------------------ */
/* 4. Quem está em cada esquema                                        */
/* ------------------------------------------------------------------ */

export const COMPOSITION_TYPES = ['party', 'politician', 'company', 'operator'] as const satisfies readonly NodeType[];
export type CompositionType = (typeof COMPOSITION_TYPES)[number];

export interface CompositionRow {
  id: string;
  label: string;
  start: number | null;
  counts: Record<CompositionType, number>;
  total: number;
  members: Record<CompositionType, GraphNode[]>;
}

/** Entidades distintas ligadas diretamente a cada esquema, por tipo. */
export function buildComposition(d: Data): CompositionRow[] {
  const members = new Map<string, Record<CompositionType, GraphNode[]>>();
  for (const { scheme, ent } of schemePairs(d)) {
    if (!(COMPOSITION_TYPES as readonly string[]).includes(ent.type)) continue;
    const m = members.get(scheme.id) ?? members.set(scheme.id, { party: [], politician: [], company: [], operator: [] }).get(scheme.id)!;
    m[ent.type as CompositionType].push(ent);
  }
  return d.nodes
    .filter((n) => n.type === 'scheme')
    .map((s) => {
      const m = members.get(s.id) ?? { party: [], politician: [], company: [], operator: [] };
      for (const k of COMPOSITION_TYPES) m[k].sort((a, b) => a.label.localeCompare(b.label));
      const counts = Object.fromEntries(COMPOSITION_TYPES.map((k) => [k, m[k].length])) as Record<CompositionType, number>;
      return {
        id: s.id,
        label: s.label,
        start: s.timeline ? decimalYear(s.timeline.start.date) : null,
        counts,
        total: COMPOSITION_TYPES.reduce((a, k) => a + counts[k], 0),
        members: m,
      };
    });
}

/* ------------------------------------------------------------------ */
/* 5. Funil: do nome à condenação                                      */
/* ------------------------------------------------------------------ */

export const FUNNEL_GROUPS = ['politician', 'company', 'operator'] as const;
export type FunnelGroup = (typeof FUNNEL_GROUPS)[number];
export type GroupCounts = Record<FunnelGroup, number>;

export interface FunnelEntry {
  entityId: string;
  schemeId: string;
  group: FunnelGroup;
  current: LinkStatus;
  investigated: boolean;
  convictedEver: boolean;
  final: boolean;
}

export type FunnelStageKey = 'named' | 'investigated' | 'convicted' | 'standing' | 'final';
export type FunnelRestKey = 'under_investigation' | 'acquitted' | 'annulled';

export interface FunnelResult {
  total: number;
  distinct: number;
  stages: { key: FunnelStageKey; counts: GroupCounts; total: number; distinct: number; entries: FunnelEntry[] }[];
  rest: { key: FunnelRestKey; counts: GroupCounts; total: number; entries: FunnelEntry[] }[];
}

/**
 * Unidade = uma pessoa ou empresa em UM caso (par entidade × esquema, só
 * vínculos diretos; partidos ficam de fora). Estágios: citado → investigado,
 * denunciado ou julgado (qualquer status além de "fatos documentados") →
 * condenado em algum momento → condenação ainda de pé → definitiva. "Os
 * demais": quem está hoje sob investigação, absolvido ou com condenação anulada.
 */
export function buildFunnel(d: Data): FunnelResult {
  const entries: FunnelEntry[] = [];
  for (const { scheme, ent, links } of schemePairs(d)) {
    if (!(FUNNEL_GROUPS as readonly string[]).includes(ent.type)) continue;
    const statuses = new Set(links.map((l) => l.status));
    entries.push({
      entityId: ent.id,
      schemeId: scheme.id,
      group: ent.type as FunnelGroup,
      current: currentStatus(links),
      investigated: [...statuses].some((s) => s !== 'confirmed'),
      convictedEver: statuses.has('convicted_appealing') || statuses.has('convicted_final'),
      final: statuses.has('convicted_final'),
    });
  }
  const pack = (list: FunnelEntry[]) => {
    const counts: GroupCounts = { politician: 0, company: 0, operator: 0 };
    list.forEach((e) => (counts[e.group] += 1));
    return { counts, total: list.length, entries: list };
  };
  const distinct = (list: FunnelEntry[]) => new Set(list.map((e) => e.entityId)).size;
  const stage = (key: FunnelStageKey, list: FunnelEntry[]) => ({ key, ...pack(list), distinct: distinct(list) });
  return {
    total: entries.length,
    distinct: distinct(entries),
    stages: [
      stage('named', entries),
      stage('investigated', entries.filter((e) => e.investigated)),
      stage('convicted', entries.filter((e) => e.convictedEver)),
      stage('standing', entries.filter((e) => e.current === 'convicted_appealing' || e.current === 'convicted_final')),
      stage('final', entries.filter((e) => e.final)),
    ],
    rest: (['under_investigation', 'acquitted', 'annulled'] as const).map((key) => ({ key, ...pack(entries.filter((e) => e.current === key)) })),
  };
}

/* ------------------------------------------------------------------ */
/* 6. Quem liga os casos                                               */
/* ------------------------------------------------------------------ */

export interface Bridge {
  node: GraphNode;
  /** Esquemas em que a entidade aparece, do mais antigo ao mais recente, com o status atual do par. */
  schemes: { scheme: GraphNode; status: LinkStatus }[];
}

/** Entidades ligadas diretamente a 2 ou mais esquemas, das que ligam mais casos às que ligam menos. */
export function buildBridges(d: Data): Bridge[] {
  const by = new Map<string, Bridge>();
  for (const { scheme, ent, links } of schemePairs(d)) {
    const b = by.get(ent.id) ?? by.set(ent.id, { node: ent, schemes: [] }).get(ent.id)!;
    b.schemes.push({ scheme, status: currentStatus(links) });
  }
  const start = (n: GraphNode) => (n.timeline ? decimalYear(n.timeline.start.date) : 9999);
  return [...by.values()]
    .filter((b) => b.schemes.length > 1)
    .map((b) => ({ ...b, schemes: b.schemes.sort((x, y) => start(x.scheme) - start(y.scheme) || x.scheme.label.localeCompare(y.scheme.label)) }))
    .sort((a, b) => b.schemes.length - a.schemes.length || a.node.label.localeCompare(b.node.label));
}

/* ------------------------------------------------------------------ */
/* 7. Casos com envolvidos em comum (matriz esquema × esquema)        */
/* ------------------------------------------------------------------ */

export interface SharedMatrix {
  /** Esquemas com ao menos um envolvido em comum com outro, na ordem de exibição. */
  schemes: GraphNode[];
  /** shared[i][j] = ids das entidades em comum entre schemes[i] e schemes[j] (i ≠ j). */
  shared: string[][][];
  max: number;
}

/**
 * Mesma regra de "Casos com envolvidos em comum" dos dossiês (lib/db.ts →
 * loadRelatedSchemes): entidades ligadas diretamente aos dois esquemas.
 * `withParties` = false tira os partidos, que ligam muitos casos de uma vez.
 * Ordem: seriação gulosa — começa pelo esquema com mais vizinhos em comum e
 * segue sempre para o que mais compartilha com o último colocado, para os
 * grupos de casos aparecerem como blocos perto da diagonal.
 */
export function buildSharedMatrix(d: Data, withParties: boolean): SharedMatrix {
  const ents = new Map<string, Set<string>>(); // esquema → entidades
  for (const { scheme, ent } of schemePairs(d)) {
    if (!withParties && ent.type === 'party') continue;
    (ents.get(scheme.id) ?? ents.set(scheme.id, new Set()).get(scheme.id)!).add(ent.id);
  }
  const all = d.nodes.filter((n) => n.type === 'scheme');
  const pair = new Map<string, string[]>();
  const key = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const weight = new Map<string, number>();
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const A = ents.get(all[i].id);
      const B = ents.get(all[j].id);
      if (!A || !B) continue;
      const s = [...A].filter((e) => B.has(e));
      if (!s.length) continue;
      pair.set(key(all[i].id, all[j].id), s);
      weight.set(all[i].id, (weight.get(all[i].id) ?? 0) + s.length);
      weight.set(all[j].id, (weight.get(all[j].id) ?? 0) + s.length);
    }
  }
  const left = all.filter((s) => weight.has(s.id));
  const order: GraphNode[] = [];
  const w = (s: GraphNode) => weight.get(s.id) ?? 0;
  while (left.length) {
    const last = order[order.length - 1];
    let best = 0;
    let bestScore = -1;
    left.forEach((s, i) => {
      const toLast = last ? (pair.get(key(last.id, s.id))?.length ?? 0) : 0;
      // Sem ligação com o último: recomeça pelo de maior peso (novo bloco).
      const score = toLast * 1e6 + w(s);
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    });
    order.push(left.splice(best, 1)[0]);
  }
  let max = 0;
  const shared = order.map((a) =>
    order.map((b) => {
      if (a.id === b.id) return [];
      const s = pair.get(key(a.id, b.id)) ?? [];
      max = Math.max(max, s.length);
      return s;
    })
  );
  return { schemes: order, shared, max };
}

/* ------------------------------------------------------------------ */
/* 8. Linha do tempo                                                   */
/* ------------------------------------------------------------------ */

export interface President {
  id: string;
  name: string;
  party: string;
  from: number;
  to: number | null; // null = no cargo
}

const yf = (y: number, m = 1, d = 1) => y + (m - 1) / 12 + (d - 1) / 365;

/**
 * Lista de RESERVA, usada só quando o banco não traz a tabela `presidents`
 * (migração 0011). A fonte da verdade é o D1.
 */
const DEFAULT_PRESIDENTS: President[] = [
  { id: 'sarney', name: 'Sarney', party: 'PMDB', from: yf(1985, 3, 15), to: yf(1990, 3, 15) },
  { id: 'collor', name: 'Collor', party: 'PRN', from: yf(1990, 3, 15), to: yf(1992, 12, 29) },
  { id: 'itamar', name: 'Itamar', party: 'PMDB', from: yf(1992, 12, 29), to: yf(1995) },
  { id: 'fhc', name: 'FHC', party: 'PSDB', from: yf(1995), to: yf(2003) },
  { id: 'lula1', name: 'Lula', party: 'PT', from: yf(2003), to: yf(2011) },
  { id: 'dilma', name: 'Dilma', party: 'PT', from: yf(2011), to: yf(2016, 8, 31) },
  { id: 'temer', name: 'Temer', party: 'MDB', from: yf(2016, 8, 31), to: yf(2019) },
  { id: 'bolsonaro', name: 'Bolsonaro', party: 'PSL', from: yf(2019), to: yf(2023) },
  { id: 'lula2', name: 'Lula', party: 'PT', from: yf(2023), to: null },
];

export function resolvePresidents(terms: Model['presidents']): President[] {
  if (!terms?.length) return DEFAULT_PRESIDENTS;
  return [...terms]
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((t) => ({ id: t.id, name: t.name, party: t.party, from: decimalYear(t.start), to: t.end ? decimalYear(t.end) : null }));
}

/** Presidente no cargo num ano fracionário. */
export const presidentAt = (list: President[], y: number, now: number): President | null =>
  list.find((p) => p.from <= y && (p.to ?? now) > y) ?? null;

export interface GanttRow {
  node: GraphNode;
  start: number;
  end: number;
  exposed: number | null;
  startBasis: StartBasis;
  endBasis: EndBasis;
  exposedBasis: EndBasis | null;
  duration: number;
  /** Vínculos diretos por status (as barras são divididas por eles). */
  status: Partial<Record<LinkStatus, number>>;
  links: number;
  entities: number;
}

export function buildGantt(m: Pick<Model, 'nodes' | 'adj'>): { rows: GanttRow[]; missing: number } {
  const rows: GanttRow[] = [];
  let missing = 0;
  for (const n of m.nodes) {
    if (n.type !== 'scheme') continue;
    const tl = n.timeline;
    if (!tl) {
      missing += 1;
      continue;
    }
    const ls = m.adj.get(n.id) ?? [];
    const status: GanttRow['status'] = {};
    ls.forEach((l) => (status[l.status] = (status[l.status] ?? 0) + 1));
    const start = decimalYear(tl.start.date);
    const end = Math.max(start, decimalYear(tl.end.date));
    rows.push({
      node: n,
      start,
      end,
      exposed: tl.exposed ? decimalYear(tl.exposed.date) : null,
      startBasis: tl.start.basis,
      endBasis: tl.end.basis,
      exposedBasis: tl.exposed?.basis ?? null,
      duration: end - start,
      status,
      links: ls.length,
      entities: new Set(ls.map((l) => (l.source === n.id ? l.target : l.source))).size,
    });
  }
  return { rows, missing };
}
