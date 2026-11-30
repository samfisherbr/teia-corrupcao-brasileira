/**
 * Tipos e funções puras dos dossiês. Os DADOS ficam no D1 (tabelas
 * scheme_details, scheme_detail_translations, scheme_sources e corrections,
 * migração 0012) e são lidos por lib/db.ts (servidor) ou por /api/dossiers
 * (navegador: Glossário e Infográficos). Este módulo não lê nada: pode entrar
 * no JavaScript do navegador.
 *
 * IDIOMAS: o português é o original. Uma tradução só é usada se o reviewed_at
 * dela for IGUAL ao do português; senão o site mostra o português com o aviso
 * "tradução em revisão" (`translationPending`) — uma tradução velha nunca fica
 * no ar afirmando algo que o original já corrigiu. `npm run check:data` lista
 * as pendentes.
 *
 * TÍTULO: não é campo do dossiê. É o label do nó `scheme` (nodes.label e, em
 * inglês e espanhol, node_translations.label).
 */
import { schemeSlug } from '@/lib/schemes';

/** Fonte citada no dossiê (lista em ordem; sempre em português). */
export interface DossierSource {
  title: string;
  url: string;
}

/** Dossiê pronto para exibir num idioma. */
export interface SchemeDossier {
  /** Primeira publicação (AAAA-MM-DD), se registrada. */
  publishedAt: string | null;
  /** Última revisão do texto em português (AAAA-MM-DD). A mesma nos três idiomas. */
  reviewedAt: string;
  context: string;
  mechanism: string;
  /** Começa pela cifra principal ("R$ 6.200.000.000 (…)"): o infográfico lê a primeira cifra. */
  impact: string;
  legalStatus: string;
  /** true = a página é em outro idioma, mas o texto exibido é o português (tradução ausente ou desatualizada). */
  translationPending: boolean;
  /** Fontes em ordem de exibição (sempre em português). */
  sources: DossierSource[];
}

/** Títulos de todos os esquemas e os dossiês escritos, num idioma (chave = id do esquema). */
export interface DossierCatalog {
  titles: Record<string, string>;
  dossiers: Record<string, SchemeDossier>;
}

export type CorrectionKind = 'correcao' | 'atualizacao' | 'direito_de_resposta';

/** Entrada do registro público de correções (/correcoes), já no idioma da página. */
export interface Correction {
  date: string;
  /** Esquema afetado; null se a correção não for de um esquema específico. */
  schemeId: string | null;
  kind: CorrectionKind;
  text: string;
  /** false = sem tradução para o idioma da página: `text` está em português. */
  isTranslated: boolean;
}

/** Título derivado do id, para esquema sem título conhecido: "esquema_anoes_orcamento" → "Anoes Orcamento". */
export const titleFromId = (id: string): string =>
  schemeSlug(id)
    .split('-')
    .map((w) => (w.length > 2 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');

/** Título do esquema: o do catálogo (já no idioma) ou, sem ele, derivado do id. */
export const fallbackSchemeTitle = (id: string, titles?: Record<string, string> | null): string =>
  titles?.[id] ?? titleFromId(id);
