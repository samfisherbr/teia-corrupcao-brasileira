/**
 * /sitemap.xml — lista de todas as páginas do site para os robôs de busca.
 * Gerado a cada pedido (force-dynamic; dados do D1 em cache de borda): páginas
 * fixas + uma página de dossiê por esquema com texto em scheme_details, cada
 * uma nos três idiomas (com as versões nos outros idiomas indicadas em
 * `alternates`, o hreflang do sitemap). Um dossiê novo no D1 entra sozinho.
 * A data de cada dossiê é o `reviewed_at` dele. Banco fora do ar → erro (500):
 * um sitemap parcial faria o Google tirar os dossiês do índice.
 * Endereços usam o domínio de lib/site.ts (NEXT_PUBLIC_SITE_DOMAIN).
 */
import type { MetadataRoute } from 'next';
import { SITE_DOMAIN } from '@/lib/site';
import { schemePath } from '@/lib/schemes';
import { GUIDES } from '@/lib/guides';
import { loadCorrections, loadDossierCatalog } from '@/lib/db';
import { DEFAULT_LOCALE, LOCALES, LOCALE_INFO, localePath } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

/** Meio-dia UTC, para a data não mudar de dia conforme o fuso. */
const day = (iso: string) => new Date(`${iso}T12:00:00Z`);

type Entry = Omit<MetadataRoute.Sitemap[number], 'url' | 'alternates'> & { path: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [catalog, corrections] = await Promise.all([loadDossierCatalog(DEFAULT_LOCALE), loadCorrections(DEFAULT_LOCALE)]);
  if (!catalog || !corrections) throw new Error('[sitemap] D1 indisponível');
  const dossierIds = Object.keys(catalog.dossiers);
  const dossierReviewedAt = (id: string): string | null => catalog.dossiers[id]?.reviewedAt ?? null;
  const base = `https://${SITE_DOMAIN}`;
  // lastModified = data REAL da última revisão (não a data do build: dizer ao
  // Google que tudo mudou a cada deploy faz ele passar a ignorar o campo).
  const reviewDates = dossierIds.map(dossierReviewedAt).filter((d): d is string => !!d).sort();
  const newest = reviewDates.length ? day(reviewDates[reviewDates.length - 1]) : undefined;
  const lastCorrection = corrections.map((c) => c.date).sort().pop();

  const pages: Entry[] = [
    { path: '/', lastModified: newest, changeFrequency: 'weekly', priority: 1 },
    { path: '/esquemas', lastModified: newest, changeFrequency: 'weekly', priority: 0.9 },
    ...dossierIds.map((id): Entry => {
      const reviewed = dossierReviewedAt(id);
      return {
        path: schemePath(id),
        lastModified: reviewed ? day(reviewed) : undefined,
        changeFrequency: 'monthly',
        priority: 0.8,
      };
    }),
    {
      path: '/correcoes',
      lastModified: lastCorrection ? day(lastCorrection) : undefined,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    { path: '/infograficos', lastModified: newest, changeFrequency: 'weekly', priority: 0.7 },
    { path: '/guias', lastModified: day(GUIDES.map((g) => g.updated).sort().pop()!), changeFrequency: 'monthly', priority: 0.7 },
    ...GUIDES.map((g): Entry => ({ path: `/guias/${g.slug}`, lastModified: day(g.updated), changeFrequency: 'yearly', priority: 0.6 })),
    { path: '/como-ler', changeFrequency: 'yearly', priority: 0.5 },
    { path: '/about', changeFrequency: 'yearly', priority: 0.4 },
    { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Cada página entra uma vez por idioma, apontando para as outras versões.
  return pages.flatMap(({ path, ...rest }) => {
    const languages = Object.fromEntries(LOCALES.map((l) => [LOCALE_INFO[l].tag, `${base}${localePath(l, path)}`]));
    return LOCALES.map((l) => ({ url: `${base}${localePath(l, path)}`, ...rest, alternates: { languages } }));
  });
}
