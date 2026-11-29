'use client';

/**
 * ============================================================================
 * INSPECTORDRAWER — painel lateral direito de detalhes
 * ============================================================================
 * Abre ao clicar num círculo ("Dossiê da Entidade") ou numa linha ("Detalhes
 * do Vínculo"). Em celular ocupa a tela toda; no desktop, 384px (w-96).
 *
 *  - Entidade: foto, tipo, partido, resumo e conexões visíveis, agrupadas em
 *    seções por tipo da outra ponta (Esquemas, Partidos, Empresas…), na ordem
 *    e nas cores de NODE_STYLE (clicar numa conexão abre o vínculo).
 *  - Vínculo: origem → destino (clicáveis), tipo, status, ano, valor,
 *    ressalva do valor (amount_note), descrição e fonte.
 *
 * Largura: troque `md:w-96` no <aside>. Cores/rótulos: lib/graphConfig.ts.
 * ============================================================================
 */

import React from 'react';
import Link from 'next/link';
import { FileText, X, ExternalLink, ArrowRight, ArrowLeft, BookOpen } from 'lucide-react';
import { GraphGlow } from '@/components/BorderGlow';
import { schemePath } from '@/lib/schemes';
import { formatDate } from '@/lib/format';
import { localizeAmountText } from '@/lib/money';
import { useI18n } from '@/components/I18nProvider';
import { GraphNode, GraphLink, GraphData, NodeType, LinkStatus, LinkType } from '@/types/graph';
import { NODE_STYLE, STATUS_STYLE, LINK_TYPE_STYLE, FALLBACK_COLOR, getLinkKey, entityChipStyle, badgeStyle } from '@/lib/graphConfig';
import { NODE_ICONS } from '@/lib/nodeIcons';
import { groupConnections, yearSpanOf } from '@/lib/entityConnections';
import { resizedPhotoUrl } from '@/lib/photoUrl';

/** Ordem das seções de conexões = ordem da legenda do grafo. */
const SECTION_ORDER = Object.keys(NODE_STYLE) as NodeType[];
const KNOWN_TYPES: ReadonlySet<string> = new Set(SECTION_ORDER);

/** Só http(s) vira link: um `javascript:` vindo do banco nunca é clicável. */
const isHttpUrl = (u: string | null | undefined): boolean => !!u && /^https?:\/\//i.test(u);

interface InspectorDrawerProps {
  selectedNode: GraphNode | null;
  selectedLink: GraphLink | null;
  onClose: () => void;
  /** Presente só quando há um item anterior no painel; mostra a seta "Voltar". */
  onBack?: () => void;
  filteredData: GraphData;
  fullNodes: GraphNode[];
  onSelectLink: (link: GraphLink) => void;
  onSelectNode?: (node: GraphNode) => void;
}


export default function InspectorDrawer({
  selectedNode,
  selectedLink,
  onClose,
  onBack,
  filteredData,
  fullNodes,
  onSelectLink,
  onSelectNode
}: InspectorDrawerProps) {
  // Hooks precisam rodar antes de qualquer `return` antecipado (regra do React).
  // nodeById: busca O(1) de nós; brokenImage: lembra a foto que falhou ao carregar.
  const { t, locale, href } = useI18n();
  const nodeById = React.useMemo(() => new Map(fullNodes.map((n) => [n.id, n])), [fullNodes]);
  const [brokenImage, setBrokenImage] = React.useState<string | null>(null);
  // Foto cuja versão reduzida (lib/photoUrl.ts) falhou: mostra a original.
  const [resizeFailed, setResizeFailed] = React.useState<string | null>(null);

  // Conexões da entidade selecionada: por tipo da outra ponta e, dentro dele,
  // um cartão por entidade (vários vínculos com a mesma entidade = um cartão).
  const connectionSections = React.useMemo(
    () =>
      selectedNode
        ? groupConnections(filteredData.links, selectedNode.id, nodeById, SECTION_ORDER, KNOWN_TYPES)
        : [],
    [selectedNode, filteredData.links, nodeById],
  );

  if (!selectedNode && !selectedLink) return null;

  const statusStyle = selectedLink ? STATUS_STYLE[selectedLink.status as LinkStatus] : undefined;
  const typeStyle = selectedLink?.type ? LINK_TYPE_STYLE[selectedLink.type as LinkType] : undefined;
  const reviewedOn = formatDate(selectedLink?.reviewed_at, locale);
  const amountText = localizeAmountText(selectedLink?.amount, locale);

  // Normalização segura das entidades de Origem e Destino do Link (Suporta ID em String ou Objeto D3)
  const getLinkEntities = (link: GraphLink) => {
    const sourceObj = typeof link.source === 'object' ? (link.source as GraphNode) : null;
    const targetObj = typeof link.target === 'object' ? (link.target as GraphNode) : null;

    const sourceId = sourceObj ? sourceObj.id : (link.source as string);
    const targetId = targetObj ? targetObj.id : (link.target as string);

    const sourceNode = sourceObj || nodeById.get(sourceId) || null;
    const targetNode = targetObj || nodeById.get(targetId) || null;

    return { sourceNode, targetNode };
  };

  const { sourceNode, targetNode } = selectedLink 
    ? getLinkEntities(selectedLink) 
    : { sourceNode: null, targetNode: null };

  return (
     <aside className="absolute inset-y-0 right-0 w-full md:w-96 bg-surface-drawer/95 backdrop-blur-xl border-l border-slate-800 flex flex-col z-30 shadow-2xl animate-in slide-in-from-right duration-200">
      {/* Topo do Drawer */}
      <div className="p-4 border-b border-slate-800 flex justify-between items-center">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <GraphGlow className="shrink-0 backdrop-blur-md">
              <button
                onClick={onBack}
                aria-label={t.inspector.back}
                title={t.inspector.back}
                className="grid place-items-center w-8 h-8 rounded-[inherit] text-slate-300 hover:text-cyan-400 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              </button>
            </GraphGlow>
          )}
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <FileText className="w-4 h-4 text-blue-400" />
            {selectedNode ? t.inspector.entityTitle : t.inspector.linkTitle}
          </span>
        </div>
        <button
          onClick={onClose}
          aria-label={t.inspector.closeDetails}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5 text-cyan-400" />
        </button>
      </div>

      {/* Conteúdo do Nó Selecionado */}
      {selectedNode && (
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="flex items-start space-x-4">
            {selectedNode.image_url && brokenImage !== selectedNode.image_url ? (
              // <img> de propósito: a foto já sai redimensionada pelo Cloudflare
              // (lib/photoUrl.ts), com volta ao original se falhar — o <Image> do
              // Next precisaria de um binding IMAGES à parte no Cloudflare.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={
                  (resizeFailed !== selectedNode.image_url && resizedPhotoUrl(selectedNode.image_url, selectedNode.type)) ||
                  selectedNode.image_url
                }
                alt={selectedNode.label}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const original = selectedNode.image_url!;
                  // 1ª falha na versão reduzida → tenta a original; falha na original → sem foto.
                  if (e.currentTarget.src !== original && resizeFailed !== original) setResizeFailed(original);
                  else setBrokenImage(original);
                }}
                className="w-16 h-16 rounded-xl object-cover border border-slate-700 shadow-md shrink-0"
              />
            ) : (
              <div
                className="w-16 h-16 rounded-xl border flex items-center justify-center font-bold text-xl shrink-0"
                style={entityChipStyle(selectedNode.type)}
              >
                {(selectedNode.label || '?').charAt(0)}
              </div>
            )}
            <div>
              <h2 className="text-base font-bold text-slate-100 leading-snug">{selectedNode.label}</h2>
              <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                <span
                  className="px-2 py-0.5 rounded-sm border text-[10px] font-semibold uppercase tracking-wider"
                  style={entityChipStyle(selectedNode.type)}
                >
                  {t.nodeType[selectedNode.type as NodeType]?.label || selectedNode.type}
                </span>
                {selectedNode.party && (
                  <span className="bg-slate-800 border border-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded-sm font-mono">
                    {selectedNode.party}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Crédito da foto (autor e licença), quando registrado no banco. */}
          {selectedNode.image_url && brokenImage !== selectedNode.image_url && selectedNode.image_credit && (
            <p className="-mt-3 text-[11px] text-muted leading-snug">
              {t.inspector.photo}{' '}
              {isHttpUrl(selectedNode.image_source_url) ? (
                <a
                  href={selectedNode.image_source_url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-slate-300"
                >
                  {selectedNode.image_credit}
                </a>
              ) : (
                selectedNode.image_credit
              )}
            </p>
          )}

          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 font-mono">{t.inspector.summary}</h3>
            <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800">
              {selectedNode.summary}
            </p>
            {selectedNode.type === 'scheme' && (
              <Link
                href={href(schemePath(selectedNode.id))}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-200 hover:underline"
              >
                <BookOpen size={16} className="w-4 h-4 shrink-0" aria-hidden="true" />
                {t.inspector.readDossier}
              </Link>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">{t.inspector.connections}</h3>
            {connectionSections.length === 0 && (
              <p className="text-xs text-muted italic">{t.inspector.noConnections}</p>
            )}
            {connectionSections.map(({ key, items }) => {
              const st = NODE_STYLE[key as NodeType];
              const Icon = NODE_ICONS[key as NodeType];
              const color = st?.color ?? FALLBACK_COLOR;
              const sectionTitle = t.nodeType[key as NodeType]?.plural ?? t.inspector.others;
              return (
                <section key={key} aria-label={sectionTitle}>
                  <h4
                    className="flex items-center gap-2 mb-2 pb-1.5 border-b text-[11px] font-mono font-semibold uppercase tracking-wider"
                    style={{ color: st?.labelColor ?? '#cbd5e1', borderColor: `${color}40` }}
                  >
                    {Icon && <Icon size={16} className="w-4 h-4 shrink-0" aria-hidden="true" />}
                    <span>{sectionTitle}</span>
                    <span
                      className="ml-auto px-1.5 py-0.5 rounded-sm border text-[10px] leading-none"
                      style={entityChipStyle(key)}
                    >
                      {items.length}
                    </span>
                  </h4>
                  <div className="space-y-2">
                    {items.map(({ links, otherId, other }) => {
                      const multi = links.length > 1;
                      const span = yearSpanOf(links);
                      const nameEl = (
                        <span className="text-xs font-medium text-slate-200">
                          {other?.label || otherId}
                          {other?.party && other.type === 'politician' && (
                            <span className="ml-1 font-mono text-muted">({other.party})</span>
                          )}
                        </span>
                      );
                      const yearChip = (
                        <span className="shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-slate-900 text-slate-400 border border-slate-800">
                          {span ?? t.common.notAvailable}
                        </span>
                      );
                      const cardClass = 'w-full text-left p-3 bg-slate-950 border border-slate-800 border-l-2 rounded-lg';
                      if (!multi) {
                        const link = links[0];
                        return (
                          <button
                            type="button"
                            key={otherId}
                            onClick={() => onSelectLink(link)}
                            className={`${cardClass} hover:border-slate-700 transition-colors cursor-pointer`}
                            style={{ borderLeftColor: color }}
                          >
                            <div className="flex justify-between items-start gap-2 mb-1">
                              {nameEl}
                              {yearChip}
                            </div>
                            <p className="text-xs text-slate-400 line-clamp-2">{link.relation}</p>
                          </button>
                        );
                      }
                      return (
                        <div key={otherId} className={cardClass} style={{ borderLeftColor: color }}>
                          <div className="flex justify-between items-start gap-2 mb-2">
                            {nameEl}
                            <span className="shrink-0 flex items-center gap-1.5">
                              <span className="text-[10px] font-mono text-muted">{t.dossier.factsCount(links.length)}</span>
                              {yearChip}
                            </span>
                          </div>
                          <ol className="space-y-1 border-l border-slate-800 ml-1">
                            {links.map((link) => (
                              <li key={getLinkKey(link)}>
                                <button
                                  type="button"
                                  onClick={() => onSelectLink(link)}
                                  className="w-full text-left pl-3 py-1 rounded-sm hover:bg-slate-900 transition-colors cursor-pointer"
                                >
                                  <span className="block text-[11px] font-mono font-semibold text-slate-300 tabular-nums">
                                    {link.year || t.common.notAvailable}
                                  </span>
                                  <span className="block text-xs text-slate-400 line-clamp-2">{link.relation}</span>
                                </button>
                              </li>
                            ))}
                          </ol>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* Conteúdo do Link Selecionado */}
      {selectedLink && (
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Card de Entidades Conectadas (Origem -> Destino) */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <span className="text-[10px] font-mono font-semibold text-muted uppercase tracking-wider block">
              {t.inspector.connectedEntities}
            </span>
            <div className="flex items-center justify-between gap-2">
              {/* Origem */}
              <button
                onClick={() => sourceNode && onSelectNode && onSelectNode(sourceNode)}
                className="flex-1 p-2 bg-slate-900 border border-slate-800 rounded-lg hover:border-slate-700 transition-colors text-left group"
              >
                <span className="text-[10px] text-muted block uppercase font-mono">{t.inspector.source}</span>
                <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-400 transition-colors line-clamp-1">
                  {sourceNode?.label || (typeof selectedLink.source === 'string' ? selectedLink.source : t.inspector.source)}
                </span>
              </button>

              <ArrowRight className="w-4 h-4 text-slate-600 shrink-0" />

              {/* Destino */}
              <button
                onClick={() => targetNode && onSelectNode && onSelectNode(targetNode)}
                className="flex-1 p-2 bg-slate-900 border border-slate-800 rounded-lg hover:border-slate-700 transition-colors text-left group"
              >
                <span className="text-[10px] text-muted block uppercase font-mono">{t.inspector.target}</span>
                <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-400 transition-colors line-clamp-1">
                  {targetNode?.label || (typeof selectedLink.target === 'string' ? selectedLink.target : t.inspector.target)}
                </span>
              </button>
            </div>
          </div>

          {/* Metadados do Vínculo */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            {/* Categoria Operacional (type) */}
            {typeStyle && (
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t.inspector.category}</span>
                <span
                  className="font-bold font-mono uppercase tracking-wide px-2 py-0.5 rounded-sm border text-[10px]"
                  style={badgeStyle(typeStyle)}
                >
                  {t.linkType[selectedLink.type as LinkType]}
                </span>
              </div>
            )}

            {/* Status Jurídico */}
            <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-900 pt-3">
              <span>{t.inspector.legalStatus}</span>
              <span 
                className="font-bold font-mono uppercase tracking-wide px-2 py-0.5 rounded-sm border text-[10px]"
                style={badgeStyle(statusStyle)}
              >
                {t.status[selectedLink.status as LinkStatus] ?? selectedLink.status}
              </span>
            </div>

            {/* Data em que o status foi conferido pela última vez, quando registrada */}
            {reviewedOn && (
              <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-900 pt-3">
                <span>{t.inspector.reviewedOn}</span>
                <span className="font-mono text-slate-300">{reviewedOn}</span>
              </div>
            )}

            {/* Ano do Fato */}
            <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-900 pt-3">
              <span>{t.inspector.year}</span>
              <span className="text-sm font-mono font-bold text-slate-200">{selectedLink.year || t.common.notAvailable}</span>
            </div>

            {/* Montante Envolvido + ressalva (amount_note), quando houver */}
            {amountText && (
              <div className="text-xs text-slate-400 border-t border-slate-900 pt-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span>{t.inspector.amount}</span>
                  <span className="text-sm font-mono font-bold text-emerald-400">{amountText}</span>
                </div>
                {selectedLink.amount_note && (
                  <p className="text-[11px] text-muted italic text-right">{selectedLink.amount_note}</p>
                )}
              </div>
            )}
          </div>

          {/* Descrição Factual / Relação */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 font-mono">{t.inspector.description}</h3>
            <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800">
              {selectedLink.relation}
            </p>
          </div>

          {/* Fonte Documental / Evidência */}
          {isHttpUrl(selectedLink.source_url) && (
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 font-mono">{t.inspector.documentSource}</h3>
              <a
                href={selectedLink.source_url!}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 bg-blue-950/30 border border-blue-900/50 rounded-lg text-xs text-blue-400 hover:bg-blue-900/40 transition-colors"
              >
                <span className="truncate mr-2 font-mono">{selectedLink.source_url}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}