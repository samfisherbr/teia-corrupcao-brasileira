// GERADO por scripts/gen-locale-routes.mjs — não edite; mude views/ e rode `npm run gen:routes`.
import HomeView, { homeMetadata } from '@/views/home';

// Lê o D1 a cada visita (dados no cache de borda de lib/edgeCache.ts).
export const dynamic = 'force-dynamic';
export const metadata = homeMetadata('pt');

export default function Page() {
  return <HomeView locale="pt" />;
}
