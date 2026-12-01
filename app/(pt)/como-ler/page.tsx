// GERADO por scripts/gen-locale-routes.mjs — não edite; mude views/ e rode `npm run gen:routes`.
import HowToReadView, { howToReadMetadata } from '@/views/how-to-read';

// Lê o D1 a cada visita (dados no cache de borda de lib/edgeCache.ts).
export const dynamic = 'force-dynamic';
export const metadata = howToReadMetadata('pt');

export default function Page() {
  return <HowToReadView locale="pt" />;
}
