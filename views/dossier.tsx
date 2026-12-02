/**
 * Página de dossiê de um esquema (/esquemas/<slug>, /en/esquemas/<slug>,
 * /es/esquemas/<slug> — o slug é o mesmo nos três idiomas).
 *
 * Renderizada no servidor a cada visita (Worker do Cloudflare, lê o D1), para que o
 * Google e outros robôs leiam o texto inteiro: o grafo da página inicial é
 * desenhado num <canvas> e o Glossário só aparece depois de um clique, então
 * nenhum dos dois é legível para eles.
 *
 * Conteúdo: tudo vem do D1. Título e resumo vêm do nó `scheme`; impacto,
 * contexto, funcionamento, situação jurídica e fontes vêm de scheme_details,
 * scheme_detail_translations e scheme_sources (migração 0012);
 * a lista "Quem aparece no caso" vem dos vínculos do banco — um cartão por
 * entidade e, dentro dele, cada vínculo (fato) com o papel, o STATUS JURÍDICO,
 * o ano e a FONTE daquele vínculo (é o que sustenta cada citação; no grafo
 * isso só aparece ao clicar numa linha), em ordem cronológica; os cartões
 * ficam agrupados por tipo como as "Conexões Mapeadas" do painel lateral.
 * Sem banco (e sem cópia no cache de borda), a página lança erro: o visitante
 * vê a página de erro (error.tsx) e os robôs recebem 500, que diz "volte
 * depois" — nunca um 404 nem uma página vazia. Esquema desconhecido → 404.
 *
 * Idioma: textos do banco e do dossiê vêm no idioma do endereço. Se a tradução
 * do dossiê estiver ausente ou desatualizada, a página mostra o texto em
 * português com um aviso (`translationPending`, ver lib/dossiers.ts).
 *
 * Também saem daqui: a data "Revisado em" (reviewedAt do dossiê), os dados
 * estruturados JSON-LD (Article + BreadcrumbList) e, pelo arquivo vizinho
 * opengraph-image.tsx, a imagem de compartilhamento.
 *
 * Layout (jornal): coluna esquerda com as seções, compartilhar e o anúncio
 * da coluna (components/site/DossierRail.tsx); no centro o texto; à direita
 * a figura do caso com a legenda, as datas e os casos com envolvidos em comum
 * (lib/db.ts loadRelatedSchemes). Telas estreitas: uma coluna, faixa de seções
 * fixa no topo e compartilhar abaixo da assinatura.
 *
 * Anúncios: o bloco da coluna esquerda (ADSENSE_SLOTS.dossierRail) e um bloco
 * "no artigo" (InArticleAd) depois do contexto histórico.
 */
import React, { cache } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import InArticleAd from '@/components/InArticleAd';
import DossierRail, { SectionChips, ShareLine, type RailSection } from '@/components/site/DossierRail';
import EgoFigure, { type EgoEntity } from '@/components/site/EgoFigure';
import { loadRelatedSchemes, loadScheme, loadSchemeIndex, type SchemeConnection } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { localizeAmountText } from '@/lib/money';
import { decimalYear, fmtTimelineDate, period } from '@/lib/period';
import { schemeIdFromSlug, schemePath } from '@/lib/schemes';
import { SITE_DOMAIN, SITE_NAME, EDITOR } from '@/lib/site';
import { DEFAULT_LOCALE, LOCALE_INFO, alternatesFor, localePath, type Locale } from '@/lib/i18n';
import { getMessages, type Messages } from '@/messages';
import type { GraphNode, NodeType } from '@/types/graph';

/** Ordem dos grupos em "Quem aparece". */
const TYPE_ORDER: NodeType[] = ['politician', 'party', 'operator', 'company'];

/** Uma consulta ao banco por requisição, mesmo usada por generateMetadata e pela página. */
const getScheme = cache(async (slug: string, locale: Locale) => {
  const id = schemeIdFromSlug(slug);
  const db = await loadScheme(id, locale);
  // Banco fora do ar: erro (500), não 404 — o dossiê existe, só não pôde ser lido agora.
  if (!db) throw new Error(`[dossier] D1 indisponível ao ler ${id}`);
  if (!db.scheme) return null;
  const details = db.dossier;
  const title = db.scheme.label;
  const summary = db.scheme.summary ?? details?.context.split('. ')[0] ?? null;
  // Ordem: tipo, nome e ano.
  const connections = db.connections.sort(
    (a, b) =>
      TYPE_ORDER.indexOf(a.entity.type) - TYPE_ORDER.indexOf(b.entity.type) ||
      a.entity.label.localeCompare(b.entity.label, LOCALE_INFO[locale].tag) ||
      (a.year ?? 0) - (b.year ?? 0)
  );
  return { id, scheme: db.scheme, title, summary, details, connections };
});

export async function dossierMetadata(locale: Locale, slug: string): Promise<Metadata> {
  const t = getMessages(locale);
  const s = await getScheme(slug, locale);
  if (!s) return { title: `${t.dossier.notFoundTitle} | ${SITE_NAME}` };
  return {
    title: `${s.title} | ${SITE_NAME}`,
    description: s.summary ?? t.dossier.fallbackDescription(s.title),
    alternates: alternatesFor(locale, schemePath(s.id)),
    openGraph: {
      title: s.title,
      description: s.summary ?? undefined,
      type: 'article',
      url: localePath(locale, schemePath(s.id)),
      // `openGraph` da página SUBSTITUI o do layout (mescla rasa do Next): repita siteName e locale.
      siteName: SITE_NAME,
      locale: LOCALE_INFO[locale].og,
      publishedTime: s.details?.publishedAt ?? undefined,
      modifiedTime: s.details?.reviewedAt,
    },
  };
}

/** Os vínculos de uma mesma entidade com o esquema (um por fato documentado). */
interface EntityGroup {
  entity: GraphNode;
  facts: SchemeConnection[];
}

function groupByEntity(connections: SchemeConnection[]): [NodeType, EntityGroup[]][] {
  const groups = new Map<NodeType, Map<string, EntityGroup>>();
  for (const c of connections) {
    let byEntity = groups.get(c.entity.type);
    if (!byEntity) groups.set(c.entity.type, (byEntity = new Map()));
    const g = byEntity.get(c.entity.id);
    if (g) g.facts.push(c);
    else byEntity.set(c.entity.id, { entity: c.entity, facts: [c] });
  }
  return [...groups].map(([type, m]) => [type, [...m.values()]]);
}

/** "https://www.stf.jus.br/x/y" → "stf.jus.br" (texto do link da fonte). */
function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\d?\./, '');
  } catch {
    return 'link';
  }
}

/** Primeira cifra do texto de impacto, abreviada: "R$ 17,5 bilhões" → "R$ 17,5 bi". */
function moneyHeadline(text: string | undefined, locale: Locale): string | null {
  const m = String(text ?? '').match(/(R\$|US\$|€)\s?([\d.,]+)\s?(bilhões|bilhão|milhões|milhão|mil|billion|million|thousand|mil millones|millones|millón)?/);
  if (!m) return null;
  const units: Record<string, Record<Locale, string>> = {
    bi: { pt: 'bi', en: 'bn', es: 'mil M' },
    mi: { pt: 'mi', en: 'm', es: 'M' },
    mil: { pt: 'mil', en: 'k', es: 'mil' },
  };
  const key = ({ bilhões: 'bi', bilhão: 'bi', billion: 'bi', 'mil millones': 'bi', milhões: 'mi', milhão: 'mi', million: 'mi', millones: 'mi', millón: 'mi', mil: 'mil', thousand: 'mil' } as Record<string, string>)[m[3] ?? ''];
  return `${m[1]} ${m[2]}${key ? ` ${units[key][locale]}` : ''}`;
}

function Fact({ c, t, locale }: { c: SchemeConnection; t: Messages; locale: Locale }) {
  const reviewed = formatDate(c.reviewed_at, locale);
  const amount = localizeAmountText(c.amount, locale);
  return (
    <div className="fact">
      <div className="fmeta">
        <span className="yr">{c.year ?? ''}</span>
        <span className="stamp" style={{ ['--c' as string]: `var(--s-${c.status})` }}>
          {t.status[c.status] ?? c.status}
        </span>
      </div>
      <div className="ftext">
        {c.relation && <p>{c.relation}</p>}
        {amount && (
          <span className="amt">
            <b>
              {t.news.dossier.amountCited} {amount}
            </b>
            {c.amount_note ? ` · ${c.amount_note}` : ''}
          </span>
        )}
      </div>
      <div className="fsrc">
        {c.source_url ? (
          <a href={c.source_url} target="_blank" rel="noopener noreferrer">
            {hostOf(c.source_url)}
          </a>
        ) : (
          t.news.dossier.noSource
        )}
        {reviewed && c.reviewed_at && (
          <>
            <br />
            <time dateTime={c.reviewed_at.slice(0, 10)}>{t.news.dossier.checkedOn(reviewed)}</time>
          </>
        )}
      </div>
    </div>
  );
}

/** JSON-LD seguro para <script>: "<" escapado para um texto não fechar a tag. */
const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') });

export default async function DossierView({ locale, slug }: { locale: Locale; slug: string }) {
  const t = getMessages(locale);
  const s = await getScheme(slug, locale);
  if (!s) notFound();
  const [index, related] = await Promise.all([loadSchemeIndex(locale), loadRelatedSchemes(s.id)]);
  const { title, summary, details, connections, scheme } = s;
  const d = t.news.dossier;
  const href = (path: string) => localePath(locale, path);
  const home = `https://${SITE_DOMAIN}${href('/')}`;
  const url = `https://${SITE_DOMAIN}${href(schemePath(s.id))}`;
  const mapHref = `${href('/')}?e=${encodeURIComponent(s.id)}`;
  // Texto do dossiê exibido em português numa página de outro idioma (tradução pendente).
  const textLang = details?.translationPending ? LOCALE_INFO[DEFAULT_LOCALE].tag : undefined;
  const groups = groupByEntity(connections);
  const nEntities = groups.reduce((a, [, g]) => a + g.length, 0);
  const per = period(scheme.timeline) ?? t.news.table.noDate;
  const money = moneyHeadline(details?.impact, locale);

  // Mais recente / mais antigo (mesma ordem do índice: início do esquema).
  const ordered = (index?.nodes ?? [])
    .slice()
    .sort((a, b) => (b.timeline ? decimalYear(b.timeline.start.date) : -1) - (a.timeline ? decimalYear(a.timeline.start.date) : -1));
  const pos = ordered.findIndex((n) => n.id === s.id);
  const newer = pos > 0 ? ordered[pos - 1] : null;
  const older = pos >= 0 && pos < ordered.length - 1 ? ordered[pos + 1] : null;
  const titles = new Map((index?.nodes ?? []).map((n) => [n.id, n.label]));
  const entityName = new Map(connections.map((c) => [c.entity.id, c.entity.type === 'party' && c.entity.party ? c.entity.party : c.entity.label]));
  const relatedList = related.filter((r) => titles.has(r.id)).slice(0, 6);

  const ego: EgoEntity[] = groups.flatMap(([, gs]) =>
    gs.map((g) => ({ id: g.entity.id, label: g.entity.label, type: g.entity.type, party: g.entity.party, statuses: g.facts.map((f) => f.status) }))
  );

  const sections: RailSection[] = [
    ...(details
      ? [
          { id: 'impacto', label: d.toc.impact },
          { id: 'contexto', label: d.toc.context },
          { id: 'funcionamento', label: d.toc.mechanism },
        ]
      : []),
    { id: 'quem', label: d.toc.who(nEntities) },
    ...(details?.legalStatus ? [{ id: 'situacao', label: d.toc.legal }] : []),
    ...(details?.sources.length ? [{ id: 'fontes', label: d.toc.sources(details.sources.length) }] : []),
  ];

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description: summary ?? undefined,
      inLanguage: LOCALE_INFO[details?.translationPending ? DEFAULT_LOCALE : locale].tag,
      datePublished: details?.publishedAt ?? undefined,
      dateModified: details?.reviewedAt,
      mainEntityOfPage: url,
      author: {
        '@type': 'Person',
        name: EDITOR.name,
        givenName: EDITOR.givenName,
        familyName: EDITOR.familyName,
        url: `https://${SITE_DOMAIN}${href('/about')}`,
      },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: `https://${SITE_DOMAIN}` },
      citation: details?.sources.map((src) => src.url),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: home },
        { '@type': 'ListItem', position: 2, name: t.dossier.breadcrumbSchemes, item: `https://${SITE_DOMAIN}${href('/esquemas')}` },
        { '@type': 'ListItem', position: 3, name: title, item: url },
      ],
    },
  ];

  const tl = scheme.timeline;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />
      <SectionChips sections={sections} />
      <div className="dpage">
        <DossierRail sections={sections} url={url} title={title} mapHref={mapHref} schemeId={s.id} />

        <article className="dos">
          <div className="kick">{d.kicker(per, nEntities)}</div>
          <h1>{title}</h1>
          {summary && <p className="dek">{summary}</p>}
          <div className="byline">
            {(details?.publishedAt || details) && (
              <div className="row">
                {details?.publishedAt && <span>{d.published(formatDate(details.publishedAt, locale) ?? details.publishedAt)}</span>}
                {details && (
                  <span>
                    <time dateTime={details.reviewedAt}>{d.reviewed(formatDate(details.reviewedAt, locale) ?? details.reviewedAt)}</time>
                  </span>
                )}
              </div>
            )}
            <div className="row">
              <span>{d.researcher} Claude</span>
              <span aria-hidden="true">·</span>
              <span>
                {d.editor}{' '}
                <Link href={href('/about')} prefetch={false}>
                  {EDITOR.name}
                </Link>
              </span>
            </div>
            <div className="row">
              <Link href={href('/correcoes')} prefetch={false}>
                {t.common.correctionsAndUpdates} →
              </Link>
            </div>
          </div>
          <ShareLine url={url} title={title} mapHref={mapHref} />

          {details?.translationPending && <p className="notice">{t.dossier.translationPending}</p>}

          {details?.impact && (
            <div className="pull" id="impacto">
              <div className="lbl">{d.impact}</div>
              {money && <div className="fig">{money}</div>}
              <p lang={textLang}>{details.impact}</p>
            </div>
          )}

          {details?.context && (
            <>
              <h2 id="contexto">{t.dossier.context}</h2>
              <p lang={textLang} className="body first">
                {details.context}
              </p>
            </>
          )}

          {/* key: navegar entre dossiês recria o bloco e pede um anúncio novo. */}
          {details && (
            <div className="inad">
              <InArticleAd key={s.id} />
            </div>
          )}

          {details?.mechanism && (
            <>
              <h2 id="funcionamento">{t.dossier.mechanism}</h2>
              <p lang={textLang} className="body">
                {details.mechanism}
              </p>
            </>
          )}

          <h2 id="quem">{d.who}</h2>
          <p className="note">{d.whoNote}</p>
          <div className="who">
            <div className="whead" aria-hidden="true">
              <span>{d.whoHead.year}</span>
              <span>{d.whoHead.role}</span>
              <span>{d.whoHead.status}</span>
            </div>
            {groups.map(([type, gs]) => (
              <section key={type} aria-label={t.nodeType[type]?.plural}>
                <div className="grp">
                  {t.nodeType[type]?.plural} · {gs.length}
                </div>
                {gs.map((g) => (
                  <div className="ent" key={g.entity.id}>
                    <h3>
                      {g.entity.label}
                      {g.entity.party && g.entity.type === 'politician' && <small>{g.entity.party}</small>}
                      {g.facts.length > 1 && <small>{d.facts(g.facts.length)}</small>}
                    </h3>
                    {g.facts.map((c) => (
                      <Fact key={c.key} c={c} t={t} locale={locale} />
                    ))}
                  </div>
                ))}
              </section>
            ))}
          </div>

          {details?.legalStatus && (
            <>
              <h2 id="situacao">{d.legal}</h2>
              <p lang={textLang} className="body">
                {details.legalStatus}
              </p>
            </>
          )}

          {details?.sources && details.sources.length > 0 && (
            <>
              <h2 id="fontes">{d.sources}</h2>
              {t.dossier.sourcesInPortuguese && <p className="note">{t.dossier.sourcesInPortuguese}</p>}
              <ol className="sources" lang={LOCALE_INFO[DEFAULT_LOCALE].tag}>
                {details.sources.map((src, i) => (
                  <li key={i}>
                    <a href={src.url} target="_blank" rel="noopener noreferrer">
                      {src.title}
                    </a>
                    <small>{hostOf(src.url)}</small>
                  </li>
                ))}
              </ol>
            </>
          )}

          <nav className="pager" aria-label={t.news.nav.dossiers}>
            {newer && (
              <Link href={href(schemePath(newer.id))} prefetch={false}>
                <small>{d.newer}</small>
                <span>{newer.label}</span>
              </Link>
            )}
            {older && (
              <Link className="next" href={href(schemePath(older.id))} prefetch={false}>
                <small>{d.older}</small>
                <span>{older.label}</span>
              </Link>
            )}
          </nav>
        </article>

        <aside className="side">
          {ego.length > 0 && <EgoFigure entities={ego} t={t} />}
          {tl && (
            <>
              <h3>{d.datesTitle}</h3>
              <ul className="tl">
                <li>
                  <b>{fmtTimelineDate(tl.start.date, locale)}</b>
                  <span>
                    {d.start} · {t.news.basis[tl.start.basis]}
                  </span>
                </li>
                {tl.exposed && (
                  <li>
                    <b>{fmtTimelineDate(tl.exposed.date, locale)}</b>
                    <span>
                      {d.exposed} · {t.news.basis[tl.exposed.basis]}
                    </span>
                  </li>
                )}
                <li>
                  <b>{fmtTimelineDate(tl.end.date, locale)}</b>
                  <span>
                    {tl.end.basis === 'documented_end' ? d.end : d.firstAct} · {t.news.basis[tl.end.basis]}
                  </span>
                </li>
              </ul>
            </>
          )}
          {relatedList.length > 0 && (
            <>
              <h3>{d.relatedTitle}</h3>
              <p className="hnote">{d.relatedNote}</p>
              <ul className="rel">
                {relatedList.map((r) => {
                  const names = r.shared.map((e) => entityName.get(e)).filter((x): x is string => !!x);
                  return (
                    <li key={r.id}>
                      <Link href={href(schemePath(r.id))} prefetch={false}>
                        {titles.get(r.id)}
                      </Link>
                      <small>{d.inCommon(names.slice(0, 3).join(', '), names.length - 3)}</small>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
