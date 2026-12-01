'use client';

/**
 * Dados do grafo no navegador (/api/graph?lang=…), lidos UMA vez por página e
 * compartilhados entre o mapa da página inicial e a busca da barra de abas.
 * Também traz utilidades puras usadas pelo mapa: vizinhança, períodos, busca.
 */
import { useEffect, useState } from 'react';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n';
import { normalizeText } from '@/lib/graphConfig';
import type { GraphData, GraphLink, GraphNode, LinkStatus } from '@/types/graph';

/** Vínculo com as pontas já como texto (a API manda string; o d3 trocaria por objeto). */
export interface Link extends Omit<GraphLink, 'source' | 'target'> {
  source: string;
  target: string;
}

export interface Model {
  nodes: GraphNode[];
  links: Link[];
  byId: Map<string, GraphNode>;
  adj: Map<string, Link[]>;
  presidents: GraphData['presidents'];
  statusTotals: Partial<Record<LinkStatus, number>>;
}

const cache = new Map<Locale, Promise<Model>>();

async function fetchModel(locale: Locale): Promise<Model> {
  const q = locale === DEFAULT_LOCALE ? '' : `?lang=${locale}`;
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch(`/api/graph${q}`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`status ${res.status}`);
      const raw = (await res.json()) as GraphData;
      if (!Array.isArray(raw?.nodes) || !Array.isArray(raw?.links)) throw new Error('formato inesperado');
      return buildModel(raw);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

export function buildModel(raw: GraphData): Model {
  const byId = new Map(raw.nodes.map((n) => [n.id, n]));
  const adj = new Map<string, Link[]>(raw.nodes.map((n) => [n.id, []]));
  const links: Link[] = [];
  const statusTotals: Model['statusTotals'] = {};
  for (const l of raw.links) {
    const s = typeof l.source === 'string' ? l.source : l.source.id;
    const t = typeof l.target === 'string' ? l.target : l.target.id;
    if (!byId.has(s) || !byId.has(t)) continue;
    const link: Link = { ...l, source: s, target: t };
    links.push(link);
    adj.get(s)!.push(link);
    adj.get(t)!.push(link);
    statusTotals[l.status] = (statusTotals[l.status] ?? 0) + 1;
  }
  return { nodes: raw.nodes, links, byId, adj, presidents: raw.presidents, statusTotals };
}

export function loadModel(locale: Locale): Promise<Model> {
  let p = cache.get(locale);
  if (!p) {
    p = fetchModel(locale);
    p.catch(() => cache.delete(locale)); // uma falha não fica guardada
    cache.set(locale, p);
  }
  return p;
}

export type ModelState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; model: Model };

export function useModel(locale: Locale, enabled = true): ModelState {
  const [state, setState] = useState<ModelState>({ status: 'loading' });
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    loadModel(locale).then(
      (model) => alive && setState({ status: 'ready', model }),
      () => alive && setState({ status: 'error' })
    );
    return () => {
      alive = false;
    };
  }, [locale, enabled]);
  return state;
}

export const otherEnd = (l: Link, id: string): string => (l.source === id ? l.target : l.source);

export function neighborhood(m: Model, id: string): Set<string> {
  const s = new Set([id]);
  for (const l of m.adj.get(id) ?? []) s.add(otherEnd(l, id));
  return s;
}

/** Busca por nome ou sigla do partido, sem acentos; esquemas e começos de nome primeiro. */
export function searchNodes(m: Model, q: string, limit = 8): GraphNode[] {
  const f = normalizeText(q.trim());
  if (f.length < 2) return [];
  const hits: { n: GraphNode; score: number }[] = [];
  for (const n of m.nodes) {
    const lab = normalizeText(n.label);
    const i = lab.indexOf(f);
    const partyHit = n.party ? normalizeText(n.party) === f : false;
    if (i >= 0 || partyHit) hits.push({ n, score: (i === 0 ? 0 : 1) + (n.type === 'scheme' ? -0.5 : 0) + (i < 0 ? 0.6 : 0) + lab.length / 400 });
  }
  return hits.sort((a, b) => a.score - b.score).slice(0, limit).map((h) => h.n);
}
