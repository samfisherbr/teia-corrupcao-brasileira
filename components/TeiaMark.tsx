/**
 * Marca do site — o mesmo desenho de public/icon.svg (favicon), em React para
 * poder ser usada dentro da interface. Se mudar o desenho, mude os dois.
 * Aqui o fundo é transparente (o favicon tem um bloco escuro por trás): os
 * anéis são vazados e os fios param na borda de cada nó. As cores são as do
 * grafo (lib/graphConfig.ts) — esquema, político, operador e partido — por
 * isso a cor NÃO vem do texto de quem usa; `className` só controla o tamanho.
 */
import React from 'react';

export default function TeiaMark({ className = '' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="4 4 58 58"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="#94a3b8" strokeWidth={2} strokeLinecap="round">
        <line x1="39" y1="24" x2="42.6" y2="19.9" />
        <line x1="21" y1="23.9" x2="19.3" y2="22" />
        <line x1="20.5" y1="43.5" x2="19.7" y2="44.3" />
        <line x1="49.3" y1="21.9" x2="50.3" y2="27.9" />
      </g>
      <circle cx="30" cy="34" r="12" fill="#ff00c8" />
      <circle cx="48" cy="14" r="5" fill="none" stroke="#00eeff" strokeWidth={3} />
      <circle cx="14" cy="16" r="5" fill="none" stroke="#ffffff" strokeWidth={3} />
      <circle cx="14" cy="50" r="5" fill="none" stroke="#00eeff" strokeWidth={3} />
      <circle cx="52" cy="38" r="7" fill="none" stroke="#4b48ff" strokeWidth={3.5} />
    </svg>
  );
}
