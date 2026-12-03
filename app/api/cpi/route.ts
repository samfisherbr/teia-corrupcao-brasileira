/** GET /api/cpi?lang=pt|en|es — séries do IPC (lib/cpi.ts). Banco fora do ar → 503. */
import { loadCpi } from '@/lib/cpi';
import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get('lang');
  const data = await loadCpi(lang && isLocale(lang) ? lang : DEFAULT_LOCALE);
  if (!data) {
    return Response.json({ error: 'Banco de dados indisponível.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  return Response.json(data, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } });
}
