/**
 * Datas de esquema para exibição (servidor e navegador).
 *   period(timeline)      → "2024–2025" | "2020" | null
 *   fmtTimelineDate(d, l) → "jul 2024" | "18 nov 2025" | "1998"
 *   decimalYear(d)        → 2024.5 (posição num eixo de anos)
 */
import { LOCALE_INFO, type Locale } from '@/lib/i18n';
import type { LinkStatus, SchemeTimeline } from '@/types/graph';

export function period(tl: SchemeTimeline | null | undefined): string | null {
  if (!tl) return null;
  const a = tl.start.date.slice(0, 4);
  const b = tl.end.date.slice(0, 4);
  return a === b ? a : `${a}–${b}`;
}

export function fmtTimelineDate(d: string, locale: Locale): string {
  const [y, m, day] = d.split('-');
  if (!m) return y;
  const date = new Date(Date.UTC(+y, +m - 1, +(day || 1), 12));
  const opts: Intl.DateTimeFormatOptions = day ? { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' } : { month: 'short', year: 'numeric', timeZone: 'UTC' };
  return new Intl.DateTimeFormat(LOCALE_INFO[locale].tag, opts).format(date).replace(/\./g, '').replace(/ de /g, ' ');
}

export function decimalYear(d: string): number {
  const p = d.split('-');
  return +p[0] + ((+p[1] || 6) - 1) / 12 + ((+p[2] || 15) - 1) / 365;
}

/** Ordem das cores nas barras empilhadas: do mais grave ao fato documentado. */
export const STATUS_ORDER: LinkStatus[] = ['convicted_final', 'convicted_appealing', 'under_investigation', 'annulled', 'acquitted', 'confirmed'];
