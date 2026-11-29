/**
 * Conexões de uma entidade agrupadas por TIPO da outra ponta e, dentro dele,
 * por ENTIDADE. O banco guarda um vínculo por fato (ver migrations/0005), então
 * a mesma entidade pode ter vários vínculos com o nó selecionado; no painel
 * lateral eles viram UM cartão por entidade, e a contagem da seção conta
 * entidades, não vínculos (mesma regra da página do esquema, views/dossier.tsx).
 */
import type { GraphLink, GraphNode } from '@/types/graph';

export interface EntityConnection {
  otherId: string;
  other: GraphNode | undefined;
  /** Vínculos com o nó selecionado, em ordem cronológica (sem ano por último). */
  links: GraphLink[];
}

export interface ConnectionSection {
  key: string;
  items: EntityConnection[];
}

const endId = (e: string | { id: string } | null | undefined): string =>
  e && typeof e === 'object' ? e.id : String(e ?? '');

export function groupConnections(
  links: GraphLink[],
  selectedId: string,
  nodeById: Map<string, GraphNode>,
  sectionOrder: readonly string[],
  knownTypes: ReadonlySet<string>,
): ConnectionSection[] {
  const groups = new Map<string, Map<string, EntityConnection>>();
  for (const link of links) {
    const sourceId = endId(link.source as never);
    const targetId = endId(link.target as never);
    if (sourceId !== selectedId && targetId !== selectedId) continue;
    const otherId = sourceId === selectedId ? targetId : sourceId;
    const other = nodeById.get(otherId);
    const key = other && knownTypes.has(other.type) ? other.type : 'other';
    let byEntity = groups.get(key);
    if (!byEntity) groups.set(key, (byEntity = new Map()));
    const g = byEntity.get(otherId);
    if (g) g.links.push(link);
    else byEntity.set(otherId, { otherId, other, links: [link] });
  }
  return [...sectionOrder, 'other']
    .filter((key) => groups.has(key))
    .map((key) => {
      const items = [...groups.get(key)!.values()];
      for (const it of items) it.links.sort((a, b) => (a.year || 9999) - (b.year || 9999));
      return { key, items };
    });
}

/** "2004" ou "2004–2010"; null se nenhum vínculo tem ano. */
export function yearSpanOf(links: GraphLink[]): string | null {
  const years = links.map((l) => l.year).filter((y): y is number => !!y);
  if (years.length === 0) return null;
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? String(min) : `${min}–${max}`;
}
