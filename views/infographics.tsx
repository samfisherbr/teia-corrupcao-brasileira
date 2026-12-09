/**
 * Página "Infográficos" (/infograficos, /en/infograficos, /es/infograficos):
 * os dados do mapa em oito figuras, uma abaixo da outra, da mais simples à mais
 * complexa. Títulos, textos e menu saem no HTML (buscadores e leitores de
 * tela); os gráficos são desenhados no navegador a partir de /api/graph (uma
 * requisição, compartilhada por todos — lib/graphData.ts).
 *
 * Layout igual ao de "Como ler": coluna esquerda com o menu das figuras e o
 * anúncio da coluna (ADSENSE_SLOTS.infographics); sem a coluna da direita,
 * para os gráficos usarem a largura toda. Em telas estreitas, a faixa de
 * seções no topo; o anúncio aparece depois da primeira figura.
 */
import React from 'react';
import type { Metadata } from 'next';
import { loadDossierCatalog } from '@/lib/db';
import { ADSENSE_SLOTS, SITE_NAME } from '@/lib/site';
import { alternatesFor, LOCALE_INFO, localePath, type Locale } from '@/lib/i18n';
import { getMessages } from '@/messages';
import { PageRail, SectionChips } from '@/components/site/DossierRail';
import AdUnit from '@/components/site/AdUnit';
import Overview from '@/components/infographics/Overview';
import Flow from '@/components/infographics/Flow';
import Money from '@/components/infographics/Money';
import Who from '@/components/infographics/Who';
import Funnel from '@/components/infographics/Funnel';
import Bridges from '@/components/infographics/Bridges';
import CpiSection from '@/components/site/CpiSection';
import { TEXT as CPI_TEXT } from '@/components/site/cpiText';
import Timeline from '@/components/infographics/Timeline';

export function infographicsMetadata(locale: Locale): Metadata {
  const t = getMessages(locale).news.infographics;
  return {
    title: `${t.metaTitle} | ${SITE_NAME}`,
    description: t.metaDescription,
    alternates: alternatesFor(locale, '/infograficos'),
    openGraph: {
      title: `${t.metaTitle} | ${SITE_NAME}`,
      description: t.metaDescription,
      url: localePath(locale, '/infograficos'),
      type: 'website',
      siteName: SITE_NAME,
      locale: LOCALE_INFO[locale].og,
    },
  };
}

export default async function InfographicsView({ locale }: { locale: Locale }) {
  const ig = getMessages(locale).news.infographics;
  // "Impacto" dos dossiês: valor de reserva do treemap para esquemas sem valor nos vínculos.
  const catalog = await loadDossierCatalog(locale);
  const impacts: Record<string, string> = {};
  for (const [id, d] of Object.entries(catalog?.dossiers ?? {})) if (d.impact) impacts[id] = d.impact;

  // Da mais simples à mais complexa; o número da figura segue a ordem.
  const figs = [
    { id: 'visao-geral', c: ig.overview, el: (n: number) => <Overview n={n} impacts={impacts} /> },
    {
      id: 'indice-de-percepcao-da-corrupcao',
      c: { title: CPI_TEXT[locale].title, intro: CPI_TEXT[locale].lead },
      el: (n: number) => <CpiSection locale={locale} figure={n} />,
    },
    { id: 'tipos-de-vinculo', c: ig.flow, el: (n: number) => <Flow n={n} /> },
    { id: 'valores', c: ig.money, el: (n: number) => <Money n={n} impacts={impacts} /> },
    { id: 'quem-esta-em-cada-esquema', c: ig.who, el: (n: number) => <Who n={n} /> },
    { id: 'do-nome-a-condenacao', c: ig.funnel, el: (n: number) => <Funnel n={n} /> },
    { id: 'quem-liga-os-casos', c: ig.bridges, el: (n: number) => <Bridges n={n} /> },
    { id: 'linha-do-tempo', c: ig.timeline, el: (n: number) => <Timeline n={n} /> },
  ];
  const sections = figs.map((f) => ({ id: f.id, label: f.c.title }));

  return (
    <>
      <SectionChips sections={sections} />
      <div className="dpage wide">
        <PageRail sections={sections} slot={ADSENSE_SLOTS.infographics} adName="infograficos" label={ig.tocLabel} />
        <article className="dos infog">
          <h1>{ig.title}</h1>
          <p className="dek">{ig.dek}</p>
          {figs.map((f, i) => (
            <section key={f.id} aria-labelledby={f.id}>
              <h2 id={f.id}>{f.c.title}</h2>
              <p className="body">{f.c.intro}</p>
              {f.el(i + 1)}
              {i === 0 && <AdUnit slot={ADSENSE_SLOTS.infographics} variant="inline" name="infograficos" />}
            </section>
          ))}
        </article>
      </div>
    </>
  );
}
