'use client';

/**
 * Peças comuns dos infográficos (components/infographics/*): leitura dos dados
 * do mapa (uma requisição a /api/graph por página, compartilhada), moldura da
 * figura com legenda "Fig. N", seletor segmentado, filtro de tipos, dica
 * flutuante e medida da largura disponível.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '@/components/I18nProvider';
import { TypeIcon } from '@/components/site/NodeShape';
import { useModel, type Model } from '@/lib/graphData';
import type { NodeType } from '@/types/graph';

/** Dados do mapa; enquanto carregam (ou se falharem), `placeholder` traz o aviso a exibir. */
export function useChartModel(): { model: Model | null; placeholder: React.ReactNode } {
  const { t, locale } = useI18n();
  const state = useModel(locale);
  if (state.status === 'ready') return { model: state.model, placeholder: null };
  return {
    model: null,
    placeholder: <div className="ig-ph">{state.status === 'loading' ? t.news.infographics.loading : t.news.infographics.loadFailed}</div>,
  };
}

/**
 * Largura do elemento (0 até medir). Ref de callback: o elemento pode aparecer
 * só depois que os dados chegam.
 */
export function useWidth<T extends HTMLElement>(): [(el: T | null) => void, number] {
  const [el, setEl] = useState<T | null>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el); // o observador já avisa a medida inicial
    return () => ro.disconnect();
  }, [el]);
  return [setEl, w];
}

/** Moldura da figura: conteúdo + legenda com "Fig. N". `figRef` posiciona a dica. */
export function Figure({
  n,
  caption,
  children,
  figRef,
  className = '',
}: {
  n: number;
  caption?: React.ReactNode;
  children: React.ReactNode;
  figRef?: React.Ref<HTMLElement>;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <figure className={`igfig ${className}`.trim()} ref={figRef}>
      <div className="igbody">{children}</div>
      {caption && (
        <figcaption className="mapcap">
          <b>{t.news.infographics.fig(n)}</b>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function Segmented<V extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: V;
  onChange: (v: V) => void;
  options: { value: V; label: string }[];
}) {
  return (
    <span className="igseg" role="group" aria-label={label}>
      <span className="iglab">{label}</span>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </span>
  );
}

/** Filtro de tipos de entidade (ao menos um fica marcado). */
export function TypeFilter<K extends NodeType>({ types, shown, onChange }: { types: readonly K[]; shown: Set<K>; onChange: (s: Set<K>) => void }) {
  const { t } = useI18n();
  return (
    <span className="igtypes" role="group" aria-label={t.news.infographics.filterLabel}>
      {types.map((k) => (
        <button
          key={k}
          type="button"
          aria-pressed={shown.has(k)}
          onClick={() => {
            const n = new Set(shown);
            if (n.has(k)) {
              if (n.size > 1) n.delete(k);
            } else n.add(k);
            onChange(n);
          }}
        >
          <TypeIcon type={k} />
          {t.nodeType[k].plural}
        </button>
      ))}
    </span>
  );
}

/** Dica flutuante (mesmo visual da do mapa, .tip), posicionada dentro da figura. */
export function useTip() {
  const figRef = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ x: number; y: number; html: React.ReactNode } | null>(null);
  const show = useCallback((clientX: number, clientY: number, html: React.ReactNode) => {
    const r = figRef.current?.getBoundingClientRect();
    if (!r) return;
    setTip({ x: Math.max(4, Math.min(clientX - r.left + 14, r.width - 290)), y: clientY - r.top + 14, html });
  }, []);
  const hide = useCallback(() => setTip(null), []);
  const node = tip ? (
    <div className="tip" style={{ left: tip.x, top: tip.y }}>
      {tip.html}
    </div>
  ) : null;
  return { figRef, show, hide, node };
}

/** Segmentos de barra por tipo de entidade (cores e hachura dos tipos do mapa). */
export function TypeSegments<K extends NodeType>({ types, counts, labels, showNumbers = true }: { types: readonly K[]; counts: Record<K, number>; labels: Record<K, string>; showNumbers?: boolean }) {
  return (
    <>
      {types
        .filter((k) => counts[k] > 0)
        .map((k) => (
          <i key={k} className={`tseg t-${k}`} style={{ flexGrow: counts[k] }} title={`${labels[k]}: ${counts[k]}`}>
            {showNumbers && counts[k] > 1 ? counts[k] : ''}
          </i>
        ))}
    </>
  );
}
