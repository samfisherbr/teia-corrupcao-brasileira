// GERADO por scripts/gen-locale-routes.mjs — não edite; mude views/ e rode `npm run gen:routes`.
import { dossierOgImage } from '@/views/dossier-og-image';
import { OG_SIZE } from '@/lib/ogImage';

// O título vem do D1 (nó do esquema), então a imagem é gerada sob demanda, no
// Worker, e não mais no build. Antes ela era pré-gerada (uma por dossiê) para
// o WhatsApp/Telegram/X não esperarem o Worker; se alguma prévia deixar de
// aparecer, o remédio é pôr um cache de borda na resposta desta rota.
export const dynamic = 'force-dynamic';

export const alt = 'Teia da Corrupção';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return dossierOgImage('es', (await params).slug);
}
