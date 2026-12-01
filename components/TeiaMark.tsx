/**
 * Marca do site: a teia hexagonal com o esquema no centro. Mesmo desenho de
 * public/icon.svg (favicon, que tem fundo próprio e troca de cor com o tema do
 * sistema); aqui o fundo é transparente e as cores vêm dos tokens do tema
 * (--ink e --n-scheme), então a marca acompanha o botão de tema do site.
 * Se mudar o desenho, mude os dois (e public/apple-touch-icon.png).
 */
import React from 'react';

const OUTER = '32,11 50.2,21.5 50.2,42.5 32,53 13.8,42.5 13.8,21.5';
const INNER = '32,20.5 42,26.2 42,37.8 32,43.5 22,37.8 22,26.2';
const NODES: [number, number][] = [[32, 11], [50.2, 21.5], [50.2, 42.5], [32, 53], [13.8, 42.5], [13.8, 21.5]];

export default function TeiaMark({ className = '' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="8 7 48 50" className={className} aria-hidden="true" focusable="false">
      <g stroke="var(--ink)" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={NODES.map(([x, y]) => `M32 32L${x} ${y}`).join('')} strokeWidth={2.6} />
        <polygon points={OUTER} strokeWidth={2.2} />
        <polygon points={INNER} strokeWidth={1.8} />
      </g>
      {NODES.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={3.6} fill="var(--ink)" />
      ))}
      <circle cx={32} cy={32} r={7.5} fill="var(--n-scheme)" stroke="var(--bg)" strokeWidth={2.5} />
    </svg>
  );
}
