/**
 * Forma de cada tipo de entidade — a MESMA no mapa, na figura do dossiê e nas
 * legendas, para o leitor reconhecer o tipo em qualquer lugar:
 *   esquema ... círculo cheio na cor de destaque do tema
 *   partido ... círculo cheio de tinta
 *   político .. círculo azul-acinzentado com aro
 *   empresa ... quadrado hachurado (padrão #hatch-company, em SvgDefs)
 *   operador .. losango cor de areia
 * As cores vêm dos tokens --n-* (app/globals.css), pelas classes .n-*.
 * `r` é o "raio" visual: as formas angulosas são ajustadas para parecerem do
 * mesmo tamanho que um círculo de raio r.
 */
import React from 'react';
import type { NodeType } from '@/types/graph';

export function NodeShape({
  type,
  x,
  y,
  r,
  className = '',
  ...rest
}: { type: NodeType; x: number; y: number; r: number; className?: string } & React.SVGProps<SVGElement>) {
  const cls = `n n-${type} ${className}`.trim();
  const props = rest as Record<string, unknown>;
  if (type === 'company') {
    const s = r * 1.75;
    return <rect x={x - s / 2} y={y - s / 2} width={s} height={s} className={cls} {...props} />;
  }
  if (type === 'operator') {
    const d = r * 1.3;
    return <path d={`M${x} ${y - d}L${x + d} ${y}L${x} ${y + d}L${x - d} ${y}Z`} className={cls} {...props} />;
  }
  return <circle cx={x} cy={y} r={r} className={cls} {...props} />;
}

/** Ícone de legenda (14×14) de um tipo. */
export function TypeIcon({ type }: { type: NodeType }) {
  return (
    <svg viewBox="-7 -7 14 14" aria-hidden="true">
      <NodeShape type={type} x={0} y={0} r={type === 'scheme' ? 5.5 : 4.6} />
    </svg>
  );
}

/** Ordem das formas nas legendas. */
export const TYPE_ORDER: NodeType[] = ['scheme', 'party', 'politician', 'company', 'operator'];
