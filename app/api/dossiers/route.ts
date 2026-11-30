/**
 * GET /api/dossiers?lang=pt|en|es — textos dos dossiês para o Glossário e os
 * Infográficos (components/HeaderOverlay.tsx), lidos do D1 por
 * loadDossierCatalog (lib/db.ts), que já guarda o resultado no cache de borda.
 *
 * Resposta: { titles: {id: título}, dossiers: {id: SchemeDossier} } (tipos em
 * lib/dossiers.ts), com as fontes de cada dossiê.
 * Banco fora do ar → 503 { error }; o painel segue sem os textos.
 */
import { isLocale, DEFAULT_LOCALE } from '@/lib/i18n';
import { loadDossierCatalog } from '@/lib/db';

// Lê o D1 a cada requisição (o cache fica em lib/edgeCache.ts, não no build).
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get('lang');
  const locale = lang && isLocale(lang) ? lang : DEFAULT_LOCALE;
  const catalog = await loadDossierCatalog(locale);
  if (!catalog) {
    return Response.json({ error: 'Banco de dados indisponível.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  // Navegador sempre pergunta ao servidor (mesma regra de /api/graph).
  return Response.json(catalog, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } });
}
