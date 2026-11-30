/**
 * Imagem de compartilhamento de cada dossiê (/esquemas/<slug>), com o título
 * do caso no idioma da página. Gerada sob demanda no Worker; o título é o
 * label do nó no D1 (catálogo em cache) e, sem banco, o derivado do id.
 * Desenho em lib/ogImage.tsx.
 */
import { loadDossierCatalog } from '@/lib/db';
import { fallbackSchemeTitle } from '@/lib/dossiers';
import { renderOgImage } from '@/lib/ogImage';
import { schemeIdFromSlug } from '@/lib/schemes';
import type { Locale } from '@/lib/i18n';
import { getMessages } from '@/messages';

export async function dossierOgImage(locale: Locale, slug: string) {
  const t = getMessages(locale);
  const catalog = await loadDossierCatalog(locale);
  return renderOgImage({
    eyebrow: t.site.ogDossier,
    title: fallbackSchemeTitle(schemeIdFromSlug(slug), catalog?.titles),
    footer: t.site.ogFooter,
  });
}
