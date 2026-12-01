/**
 * Lista dos status jurídicos com a cor de cada um (página Sobre). Gerada a
 * partir dos tokens --s-* (app/globals.css) e dos nomes em messages/, para nunca ficar diferente
 * da legenda do mapa.
 */
import React from 'react';
import { STATUS_ORDER } from '@/lib/period';
import { getMessages } from '@/messages';
import type { Locale } from '@/lib/i18n';

export default function StatusList({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
      {STATUS_ORDER.slice().reverse().map((key) => (
        <li key={key} className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: `var(--s-${key})` }} />
          {t.status[key]}
        </li>
      ))}
    </ul>
  );
}
