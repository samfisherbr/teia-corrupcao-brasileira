// GERADO por scripts/gen-locale-routes.mjs — não edite; mude views/ e rode `npm run gen:routes`.
import InfographicsView, { infographicsMetadata } from '@/views/infographics';

// Lê o D1 a cada visita (dados no cache de borda de lib/edgeCache.ts).
export const dynamic = 'force-dynamic';
export const metadata = infographicsMetadata('en');

export default function Page() {
  return <InfographicsView locale="en" />;
}
