/**
 * Barra empilhada com os vínculos de um esquema (ou do banco) por status
 * jurídico, na ordem STATUS_ORDER. Cada trecho tem o nome e a contagem no title.
 */
import React from 'react';
import { STATUS_ORDER } from '@/lib/period';
import type { LinkStatus } from '@/types/graph';

export default function StatusBar({
  status,
  labels,
  className = 'sbar',
}: {
  status: Partial<Record<LinkStatus, number>>;
  labels: Record<LinkStatus, string>;
  className?: string;
}) {
  return (
    <span className={className} role="img" aria-label={STATUS_ORDER.filter((k) => status[k]).map((k) => `${labels[k]}: ${status[k]}`).join('; ')}>
      {STATUS_ORDER.filter((k) => status[k]).map((k) => (
        <i key={k} style={{ flex: status[k], background: `var(--s-${k})` }} title={`${labels[k]}: ${status[k]}`} />
      ))}
    </span>
  );
}
