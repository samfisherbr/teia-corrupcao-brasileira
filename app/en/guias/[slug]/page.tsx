// GERADO por scripts/gen-locale-routes.mjs — não edite; mude views/ e rode `npm run gen:routes`.
import { GuideView, guideMetadata } from '@/views/guides';
import { GUIDES } from '@/lib/guides';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props) {
  return guideMetadata('en', (await params).slug);
}

export default async function Page({ params }: Props) {
  return <GuideView locale="en" slug={(await params).slug} />;
}
