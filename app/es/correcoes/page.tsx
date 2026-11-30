// GERADO por scripts/gen-locale-routes.mjs — não edite; mude views/ e rode `npm run gen:routes`.
import CorrectionsView, { correctionsMetadata } from '@/views/corrections';

// Lê o D1 a cada visita (dados no cache de borda de lib/edgeCache.ts).
export const dynamic = 'force-dynamic';
export const metadata = correctionsMetadata('es');

export default function Page() {
  return <CorrectionsView locale="es" />;
}
