/**
 * Utilidades do grafo usadas no site. As CORES dos tipos e dos status ficam
 * nos tokens de app/globals.css (--n-*, --s-*), lidos pelo SVG do mapa e
 * pelas legendas.
 */
import type { GraphLink, GraphNode } from '@/types/graph';

/** Lê o id de uma ponta do link, seja ela string ou objeto de nó do d3. */
export const getNodeId = (endpoint: string | GraphNode | null | undefined): string =>
  endpoint && typeof endpoint === 'object' ? endpoint.id : String(endpoint ?? '');

export const getLinkEnds = (link: GraphLink) => ({
  sourceId: getNodeId(link.source),
  targetId: getNodeId(link.target),
});

/**
 * Chave estável de um link (para `key` do React e para saber qual está
 * selecionado), mesmo se a tabela não tiver coluna `id`. Segue a mesma
 * combinação do índice único do banco: (source, target, type, year).
 */
export const getLinkKey = (link: GraphLink): string => {
  if (link.id !== undefined && link.id !== null) return String(link.id);
  const { sourceId, targetId } = getLinkEnds(link);
  return `${sourceId}->${targetId}:${link.type ?? ''}:${link.year ?? ''}`;
};

/** Minúsculas e sem acentos, para a busca: "joao" encontra "João". */
export const normalizeText = (s: string | null | undefined): string =>
  (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
