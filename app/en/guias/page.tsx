// GERADO por scripts/gen-locale-routes.mjs — não edite; mude views/ e rode `npm run gen:routes`.
import { GuidesIndexView, guidesIndexMetadata } from '@/views/guides';

export const metadata = guidesIndexMetadata('en');

export default function Page() {
  return <GuidesIndexView locale="en" />;
}
