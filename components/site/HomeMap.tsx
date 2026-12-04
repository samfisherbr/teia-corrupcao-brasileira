'use client';

/**
 * ============================================================================
 * MAPA DA PÁGINA INICIAL ("Fig. 1") + coluna ao lado
 * ============================================================================
 * Dados: /api/graph (lib/graphData.ts). Duas vistas:
 *   - Rede: SVG desenhado à mão (sem canvas) com posições do d3-force,
 *     calculadas uma vez no navegador (o resultado é sempre o mesmo para os
 *     mesmos dados). Arrastar move, roda/pinça/botões aproximam, clicar
 *     seleciona. Os elementos são criados uma vez e só têm as coordenadas
 *     atualizadas a cada movimento (rápido mesmo no celular).
 *   - Linha do tempo: uma barra por esquema, do início ao primeiro ato
 *     oficial, dividida por status jurídico, sobre os mandatos presidenciais.
 * Coluna ao lado: números, legenda de status (filtra as linhas), formas dos
 * tipos e, com algo selecionado, a ficha da seleção. No celular a ficha sobe
 * numa folha a partir da base da tela (.sheet).
 *
 * `?e=<id>` no endereço abre o mapa com essa entidade selecionada (usado pela
 * busca da barra de abas e pelo "Ver na teia" dos dossiês).
 * ============================================================================
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force';
import { useI18n } from '@/components/I18nProvider';
import { neighborhood, otherEnd, searchNodes, useModel, type Link as GLink, type Model } from '@/lib/graphData';
import { STATUS_ORDER, decimalYear, fmtTimelineDate, period } from '@/lib/period';
import { schemePath } from '@/lib/schemes';
import { LOCALE_INFO } from '@/lib/i18n';
import { TYPE_ORDER, TypeIcon } from '@/components/site/NodeShape';
import StatusBar from '@/components/site/StatusBar';
import type { GraphNode, LinkStatus, NodeType } from '@/types/graph';

const SVGNS = 'http://www.w3.org/2000/svg';
const H_DESKTOP = 620;
const H_MOBILE = 420;
const MOBILE_QUERY = '(max-width: 760px)';

/* ---------------- layout (d3-force, determinístico) ---------------- */
/** Zoom máximo e o zoom a partir do qual os "casos únicos" aparecem. */
const MAX_ZOOM = 10;
const EXPAND_K = 1.8;

type P = { x: number; y: number };
interface Layout {
  pos: Map<string, P>;
  /** Raio do anel de cada esquema (em unidades do layout). */
  ringR: (schemeId: string) => number;
  /** Entidade de um só esquema → esse esquema ("caso único"; nunca partido). */
  home: Map<string, string>;
  /** Esquema → seus casos únicos (em ordem estável). */
  members: Map<string, string[]>;
}

/**
 * Posições do mapa:
 *  - quem aparece em UM só esquema (e não é partido) fica num anel em volta
 *    desse esquema, fora da simulação;
 *  - a simulação só posiciona esquemas, partidos e quem liga casos; as
 *    ligações com esses "hubs" são longas e fracas, para não amontoar os
 *    esquemas no centro, e o centro puxa pouco.
 */
async function computeLayout(m: Model): Promise<Layout> {
  type N = SimulationNodeDatum & { id: string; type: NodeType };
  const schemesOf = new Map<string, Set<string>>();
  for (const n of m.nodes) {
    if (n.type === 'scheme') continue;
    schemesOf.set(n.id, new Set((m.adj.get(n.id) ?? []).map((l) => otherEnd(l, n.id)).filter((o) => m.byId.get(o)?.type === 'scheme')));
  }
  const home = new Map<string, string>();
  for (const [id, set] of schemesOf) if (set.size === 1 && m.byId.get(id)?.type !== 'party') home.set(id, [...set][0]);
  const members = new Map<string, string[]>(m.nodes.filter((n) => n.type === 'scheme').map((n) => [n.id, []]));
  home.forEach((s, e) => members.get(s)?.push(e));
  members.forEach((arr) => arr.sort());
  const isHub = (id: string) => m.byId.get(id)?.type === 'party' || (schemesOf.get(id)?.size ?? 0) > 1;
  const ringR = (id: string) => Math.max(16, ((members.get(id)?.length ?? 0) * 10) / (2 * Math.PI) + 6);

  const nodes: N[] = m.nodes.filter((n) => !home.has(n.id)).map((n) => ({ id: n.id, type: n.type }));
  const inSim = new Set(nodes.map((n) => n.id));
  const links = m.links.filter((l) => inSim.has(l.source) && inSim.has(l.target)).map((l) => ({ source: l.source, target: l.target }));
  const endId = (e: string | N) => (typeof e === 'string' ? e : e.id);
  const hubLink = (l: { source: string | N; target: string | N }) => isHub(endId(l.source)) || isHub(endId(l.target));
  const isScheme = (e: string | N) => m.byId.get(endId(e))?.type === 'scheme';
  const sim = forceSimulation(nodes)
    .force(
      'link',
      forceLink<N, { source: string | N; target: string | N }>(links)
        .id((d) => d.id)
        .distance((l) => (hubLink(l) ? 120 : isScheme(l.source) || isScheme(l.target) ? 44 : 60))
        .strength((l) => (hubLink(l) ? 0.06 : 0.5))
    )
    .force('charge', forceManyBody<N>().strength((d) => (d.type === 'scheme' ? -700 : d.type === 'party' ? -260 : -60)).distanceMax(600))
    .force('collide', forceCollide<N>((d) => (d.type === 'scheme' ? ringR(d.id) + 8 : 6)).iterations(2))
    .force('x', forceX(0).strength(0.04))
    .force('y', forceY(0).strength(0.05))
    .stop();
  const ticks = Math.ceil(Math.log(sim.alphaMin()) / Math.log(1 - sim.alphaDecay()));
  // Em pedaços de ~8 ms, devolvendo a vez ao navegador entre eles: sem
  // tarefa longa na carga da página (Total Blocking Time no PageSpeed).
  let t0 = performance.now();
  for (let i = 0; i < ticks; i++) {
    sim.tick();
    if (performance.now() - t0 > 8) {
      await new Promise((r) => setTimeout(r, 0));
      t0 = performance.now();
    }
  }
  const pos = new Map<string, P>(nodes.map((n) => [n.id, { x: n.x ?? 0, y: n.y ?? 0 }]));
  // Anéis: começam do lado oposto ao centro do mapa.
  members.forEach((arr, sid) => {
    const c = pos.get(sid);
    if (!c) return;
    const r = ringR(sid);
    const a0 = Math.atan2(c.y, c.x);
    arr.forEach((e, i) => {
      const a = a0 + (i / arr.length) * 2 * Math.PI;
      pos.set(e, { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r });
    });
  });
  return { pos, ringR, home, members };
}

/* ---------------- rótulos sem sobreposição ---------------- */
type LabelItem = { id: string; x: number; y: number; r: number; text: string; scheme: boolean; /** "+N" de um esquema recolhido. */ ct?: string; /** Folga em volta do rótulo (px). */ pad?: number };
function placeLabels(items: LabelItem[], fontPx: number, charW: number, bounds: [number, number, number, number]) {
  const boxes: number[][] = [];
  const out: (LabelItem & { lx: number; ly: number; anchor: string })[] = [];
  for (const it of items) {
    const w = (it.text.length + (it.ct?.length ?? 0)) * charW;
    const h = fontPx;
    const cands: [number, number, string][] = [
      [it.x + it.r + 4, it.y + h * 0.35, 'start'],
      [it.x - it.r - 4, it.y + h * 0.35, 'end'],
      [it.x, it.y - it.r - 5, 'middle'],
      [it.x, it.y + it.r + h, 'middle'],
    ];
    for (const [x, y, a] of cands) {
      const x0 = a === 'start' ? x : a === 'end' ? x - w : x - w / 2;
      const p = it.pad ?? 2;
      const b = [x0 - p, y - h - p + 2, x0 + w + p, y + p + 1];
      if (b[0] < bounds[0] || b[2] > bounds[2] || b[1] < bounds[1] || b[3] > bounds[3]) continue;
      if (!boxes.some((o) => !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]))) {
        boxes.push(b);
        out.push({ ...it, lx: x, ly: y, anchor: a });
        break;
      }
    }
  }
  return out;
}

const shortName = (l: string) => l.split(' / ')[0].replace(/^Operação /, 'Op. ').replace(/^Operações /, 'Ops. ');
const baseRadius = (t: NodeType) => (t === 'scheme' ? 7 : t === 'party' ? 4.5 : 3);

/** Posiciona a forma de um tipo (círculo, quadrado ou losango) em (x, y). */
function placeShape(el: SVGElement, type: NodeType, x: number, y: number, r: number) {
  if (type === 'company') {
    const s = r * 1.75;
    el.setAttribute('x', String(x - s / 2));
    el.setAttribute('y', String(y - s / 2));
    el.setAttribute('width', String(s));
    el.setAttribute('height', String(s));
  } else if (type === 'operator') {
    const d = r * 1.3;
    el.setAttribute('d', `M${x} ${y - d}L${x + d} ${y}L${x} ${y + d}L${x - d} ${y}Z`);
  } else {
    el.setAttribute('cx', String(x));
    el.setAttribute('cy', String(y));
    el.setAttribute('r', String(r));
  }
}

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const up = () => setMobile(mq.matches);
    up();
    mq.addEventListener('change', up);
    return () => mq.removeEventListener('change', up);
  }, []);
  return mobile;
}

/* ============================================================================ */

export interface HomeMapProps {
  totals: { schemes: number; entities: number; links: number; status: Partial<Record<LinkStatus, number>> };
}

export default function HomeMap({ totals }: HomeMapProps) {
  const { t, locale, href } = useI18n();
  const tm = t.news.map;
  const state = useModel(locale);
  const model = state.status === 'ready' ? state.model : null;
  const mobile = useIsMobile();
  const [mode, setMode] = useState<'net' | 'tl'>('net');
  // ?e=<id> no endereço: seleção inicial (só no navegador; no servidor, nada).
  const [selectedRaw, setSelected] = useState<string | null>(() =>
    typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('e')
  );
  const selected = selectedRaw && model?.byId.has(selectedRaw) ? selectedRaw : null;
  const [hidden, setHidden] = useState<Set<LinkStatus>>(new Set());
  const [tip, setTip] = useState<{ x: number; y: number; html: React.ReactNode } | null>(null);
  const figRef = useRef<HTMLElement>(null);

  const typeCounts = useMemo(() => {
    const c: Partial<Record<NodeType, number>> = {};
    model?.nodes.forEach((n) => (c[n.type] = (c[n.type] ?? 0) + 1));
    return c;
  }, [model]);

  const showTip = useCallback((clientX: number, clientY: number, html: React.ReactNode) => {
    const r = figRef.current?.getBoundingClientRect();
    if (!r) return;
    setTip({ x: Math.min(clientX - r.left + 14, r.width - 290), y: clientY - r.top + 14, html });
  }, []);
  const hideTip = useCallback(() => setTip(null), []);

  return (
    <section className="lead">
      <figure className="mapfig" ref={figRef}>
        <div className="maptools" role="group" aria-label={tm.fig}>
          <button type="button" aria-pressed={mode === 'net'} onClick={() => setMode('net')}>
            {tm.network}
          </button>
          <button type="button" aria-pressed={mode === 'tl'} onClick={() => { setMode('tl'); hideTip(); }}>
            {tm.timeline}
          </button>
          {mode === 'net' && (
            <>
              <button type="button" className="zoomtool" aria-label={tm.zoomIn} data-zoom="in">+</button>
              <button type="button" className="zoomtool" aria-label={tm.zoomOut} data-zoom="out">−</button>
              <button type="button" className="zoomtool" data-zoom="reset">{tm.recenter}</button>
            </>
          )}
        </div>
        {model && mode === 'net' && <MapSearch model={model} onPick={(id) => setSelected(id)} />}
        <div className="mapstage">
          {state.status === 'loading' && <div className="placeholder">{tm.loading}</div>}
          {state.status === 'error' && <div className="placeholder">{tm.loadFailed}</div>}
          {model && mode === 'net' && (
            <Network
              model={model}
              height={mobile ? H_MOBILE : H_DESKTOP}
              mobile={mobile}
              selected={selected}
              hidden={hidden}
              onSelect={setSelected}
              showTip={showTip}
              hideTip={hideTip}
              figRef={figRef}
            />
          )}
          {model && mode === 'tl' && <Gantt model={model} mobile={mobile} showTip={showTip} hideTip={hideTip} />}
        </div>
        {tip && (
          <div className="tip" style={{ left: tip.x, top: tip.y }}>
            {tip.html}
          </div>
        )}
        <figcaption className="mapcap">
          <b>{tm.fig}</b>
          {mode === 'net' ? tm.captionNet : tm.captionTimeline}
        </figcaption>
      </figure>

      <aside className="mapaside">
        {selected && model && mode === 'net' ? (
          <SelectionCard model={model} id={selected} onClose={() => setSelected(null)} />
        ) : (
          <>
            <h2>{tm.inNumbers}</h2>
            <div className="nums">
              <div>
                {totals.schemes}
                <small>{tm.wordSchemes}</small>
              </div>
              <div>
                {totals.entities}
                <small>{tm.wordEntities}</small>
              </div>
              <div>
                {totals.links}
                <small>{tm.wordLinks}</small>
              </div>
            </div>
            <h2>{tm.statusTitle}</h2>
            <StatusBar status={totals.status} labels={t.status} />
            <ul className="leg">
              {STATUS_ORDER.slice().reverse().map((k) => (
                <li key={k}>
                  <button
                    type="button"
                    aria-pressed={!hidden.has(k)}
                    style={{ ['--c' as string]: `var(--s-${k})` }}
                    onClick={() =>
                      setHidden((h) => {
                        const n = new Set(h);
                        if (n.has(k)) n.delete(k);
                        else n.add(k);
                        return n;
                      })
                    }
                  >
                    <span>{t.status[k]}</span>
                    <span>{totals.status[k] ?? 0}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="hint">
              <span>{tm.filterHint}</span>
              {hidden.size > 0 && (
                <button type="button" onClick={() => setHidden(new Set())}>
                  {tm.showAll}
                </button>
              )}
            </p>
            <h2>{tm.typesTitle}</h2>
            <ul className="types">
              {TYPE_ORDER.map((ty) => (
                <li key={ty}>
                  <TypeIcon type={ty} />
                  <span className="lb">
                    {t.nodeType[ty].label}
                    {typeCounts[ty] !== undefined && <span className="ct">{typeCounts[ty]}</span>}
                  </span>
                </li>
              ))}
            </ul>
            <h2 className="sh">{tm.readTitle}</h2>
            <p className="read">{tm.readShort}</p>
            <Link className="more-link" href={href('/como-ler')}>
              {tm.methodLink}
            </Link>
          </>
        )}
      </aside>

      {/* Celular: a ficha sobe da base. */}
      {mobile && selected && model && mode === 'net' && (
        <>
          <div className="scrim" onClick={() => setSelected(null)} />
          <section className="sheet" role="dialog" aria-modal="true" aria-label={model.byId.get(selected)?.label}>
            <div className="grab" />
            <SelectionCard model={model} id={selected} onClose={() => setSelected(null)} />
          </section>
        </>
      )}
    </section>
  );
}

/* ---------------- busca no mapa ---------------- */
function MapSearch({ model, onPick }: { model: Model; onPick: (id: string) => void }) {
  const { t } = useI18n();
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(-1);
  const [open, setOpen] = useState(false);
  const hits = open ? searchNodes(model, q) : [];
  const pick = (id: string) => {
    setQ('');
    setOpen(false);
    onPick(id);
  };
  return (
    <div className="mapsearch">
      <input
        type="search"
        value={q}
        placeholder={t.news.map.searchPlaceholder}
        aria-label={t.news.map.searchLabel}
        autoComplete="off"
        onChange={(e) => {
          setQ(e.target.value);
          setIdx(-1);
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            setIdx((i) => Math.min(hits.length - 1, i + 1));
            e.preventDefault();
          } else if (e.key === 'ArrowUp') {
            setIdx((i) => Math.max(0, i - 1));
            e.preventDefault();
          } else if (e.key === 'Enter' && hits.length) pick(hits[Math.max(0, idx)].id);
          else if (e.key === 'Escape') setOpen(false);
        }}
      />
      {hits.length > 0 && (
        <ul className="results" role="listbox">
          {hits.map((n, i) => (
            <li key={n.id}>
              <button type="button" role="option" aria-selected={i === idx} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(n.id)}>
                <small>
                  {t.nodeType[n.type].label}
                  {n.party && n.type !== 'party' ? ` · ${n.party}` : ''}
                </small>
                <span>{n.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------------- ficha da seleção ---------------- */
function SelectionCard({ model, id, onClose }: { model: Model; id: string; onClose: () => void }) {
  const { t, locale, href } = useI18n();
  const tm = t.news.map;
  const n = model.byId.get(id);
  if (!n) return null;
  const ls = (model.adj.get(id) ?? []).slice().sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  const close = (
    <button type="button" className="close" onClick={onClose}>
      {tm.close} ×
    </button>
  );
  if (n.type === 'scheme') {
    const status: Partial<Record<LinkStatus, number>> = {};
    ls.forEach((l) => (status[l.status] = (status[l.status] ?? 0) + 1));
    const ents = new Set(ls.map((l) => otherEnd(l, id))).size;
    const per = period(n.timeline) ?? '';
    return (
      <div className="selcard">
        {close}
        <div className="kick">{tm.schemeKick(per)}</div>
        <h3>{n.label}</h3>
        {n.summary && <p>{n.summary}</p>}
        <div className="stats">
          <div>
            <b>{ents}</b>
            <small>{tm.wordEntities}</small>
          </div>
          <div>
            <b>{ls.length}</b>
            <small>{tm.wordLink(ls.length)}</small>
          </div>
        </div>
        <StatusBar status={status} labels={t.status} />
        <ul className="leg">
          {STATUS_ORDER.filter((k) => status[k]).map((k) => (
            <li key={k}>
              <span className="row" style={{ ['--c' as string]: `var(--s-${k})` }}>
                <span>{t.status[k]}</span>
                <span>{status[k]}</span>
              </span>
            </li>
          ))}
        </ul>
        {n.timeline && (
          <p className="datel">
            {fmtTimelineDate(n.timeline.start.date, locale)} → {fmtTimelineDate(n.timeline.end.date, locale)}
          </p>
        )}
        <Link className="cta" href={href(schemePath(id))}>
          {tm.openDossier} <span>→</span>
        </Link>
      </div>
    );
  }
  const schemesN = new Set(ls.map((l) => otherEnd(l, id))).size;
  return (
    <div className="selcard">
      {close}
      <div className="kick">
        {t.nodeType[n.type].label}
        {n.party && n.type !== 'party' ? ` · ${n.party}` : ''}
      </div>
      <h3>{n.label}</h3>
      {n.summary && <p>{n.summary}</p>}
      <div className="stats">
        <div>
          <b>{schemesN}</b>
          <small>{tm.wordScheme(schemesN)}</small>
        </div>
        <div>
          <b>{ls.length}</b>
          <small>{tm.wordLink(ls.length)}</small>
        </div>
      </div>
      <ul className="links">
        {ls.map((l, i) => {
          const o = otherEnd(l, id);
          const on = model.byId.get(o)!;
          return (
            <li key={`${l.id ?? i}`}>
              <div className="top">
                {on.type === 'scheme' ? (
                  <Link href={href(schemePath(o))}>{shortName(on.label)}</Link>
                ) : (
                  <span className="on">{on.label}</span>
                )}
                <span className="stamp" style={{ ['--c' as string]: `var(--s-${l.status})` }}>
                  {t.status[l.status]}
                </span>
              </div>
              <p>
                {l.year ? <span className="datel">{l.year} · </span> : null}
                {l.relation}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------- rede ---------------- */
function Network({
  model,
  height,
  mobile,
  selected,
  hidden,
  onSelect,
  showTip,
  hideTip,
  figRef,
}: {
  model: Model;
  height: number;
  mobile: boolean;
  selected: string | null;
  hidden: Set<LinkStatus>;
  onSelect: (id: string | null) => void;
  showTip: (x: number, y: number, html: React.ReactNode) => void;
  hideTip: () => void;
  figRef: React.RefObject<HTMLElement | null>;
}) {
  const { t, locale } = useI18n();
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomTagRef = useRef<HTMLSpanElement>(null);
  // Posições calculadas sem travar a página (ver computeLayout).
  const [layout, setLayout] = useState<Layout | null>(null);
  useEffect(() => {
    let alive = true;
    computeLayout(model).then((l) => alive && setLayout(l));
    return () => {
      alive = false;
    };
  }, [model]);
  const view = useRef({ k: 1, tx: 0, ty: 0 });
  const api = useRef<{ update: () => void; center: (id: string, k: number) => void; zoom: (f: number, cx?: number, cy?: number) => void; reset: () => void } | null>(null);
  const selRef = useRef(selected);
  const hiddenRef = useRef(hidden);
  const cb = useRef({ onSelect, showTip, hideTip });
  useEffect(() => {
    cb.current = { onSelect, showTip, hideTip };
  });

  // Monta o SVG (uma vez por dados/tamanho).
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !layout) return;
    svg.innerHTML = '';
    const W = svg.clientWidth || 900;
    // Altura vem do CSS (620px; 420px no celular): sem estilo inline, nada muda de tamanho ao carregar.
    const H = svg.clientHeight || height;
    const pts = [...layout.pos.values()];
    const x0 = Math.min(...pts.map((p) => p.x)), x1 = Math.max(...pts.map((p) => p.x));
    const y0 = Math.min(...pts.map((p) => p.y)), y1 = Math.max(...pts.map((p) => p.y));
    const pad = mobile ? 16 : 46;
    const top = mobile ? 16 : 52;
    const k0 = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - top - pad) / (y1 - y0 || 1));
    const ox = (W - (x1 - x0) * k0) / 2, oy = top + (H - top - pad - (y1 - y0) * k0) / 2;
    const base = new Map<string, [number, number]>();
    layout.pos.forEach((p, id) => base.set(id, [ox + (p.x - x0) * k0, oy + (p.y - y0) * k0]));

    const mk = (tag: string, attrs: Record<string, string>, parent: Element) => {
      const e = document.createElementNS(SVGNS, tag);
      for (const a in attrs) e.setAttribute(a, attrs[a]);
      parent.appendChild(e);
      return e as SVGElement;
    };
    const gH = mk('g', {}, svg), gL = mk('g', {}, svg), gN = mk('g', {}, svg), gT = mk('g', {}, svg);
    // Halo tracejado: marca o anel recolhido de cada esquema com casos únicos.
    const halos = new Map<string, SVGElement>();
    layout.members.forEach((arr, sid) => {
      if (arr.length) halos.set(sid, mk('circle', { class: 'halo' }, gH));
    });
    const lines = model.links.map((l) => mk('line', { stroke: `var(--s-${l.status})` }, gL));
    const shapes = new Map<string, SVGElement>();
    // Esquemas por cima das demais formas.
    const order = [...model.nodes].sort((a, b) => (a.type === 'scheme' ? 1 : 0) - (b.type === 'scheme' ? 1 : 0));
    for (const n of order) {
      const tag = n.type === 'company' ? 'rect' : n.type === 'operator' ? 'path' : 'circle';
      const el = mk(tag, { class: `n n-${n.type}`, 'data-id': n.id }, gN);
      if (n.type === 'scheme') {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', n.label);
      }
      shapes.set(n.id, el);
    }
    const scr = (id: string): [number, number] => {
      const [x, y] = base.get(id)!;
      const v = view.current;
      return [x * v.k + v.tx, y * v.k + v.ty];
    };
    /**
     * Zoom em que o nome de cada entidade passa a ser candidato a rótulo:
     * partidos e quem liga casos primeiro (1,8× a 2,6×), depois os casos únicos,
     * dos mais ligados aos menos (2,6× a 5×). A checagem de colisão decide o resto.
     */
    const labelZoom = new Map<string, number>();
    {
      const deg = (id: string) => model.adj.get(id)?.length ?? 0;
      const rankOf = (list: GraphNode[]) => list.sort((a, b) => deg(b.id) - deg(a.id) || a.label.localeCompare(b.label));
      const hubs = rankOf(model.nodes.filter((n) => n.type !== 'scheme' && !layout.home.has(n.id)));
      const singles = rankOf(model.nodes.filter((n) => layout.home.has(n.id)));
      hubs.forEach((n, i) => labelZoom.set(n.id, EXPAND_K + (i / Math.max(1, hubs.length)) * 0.8));
      singles.forEach((n, i) => labelZoom.set(n.id, 2.6 + (i / Math.max(1, singles.length)) * 2.4));
    }
    /** O anel do esquema está aberto (zoom alto, ou ele ou um dos seus casos selecionado)? */
    const expanded = (sid: string) => {
      const sel = selRef.current;
      return view.current.k >= EXPAND_K || sel === sid || (!!sel && layout.home.get(sel) === sid);
    };
    const visible = (id: string) => {
      const sid = layout.home.get(id);
      return !sid || expanded(sid);
    };

    let raf = 0;
    const drawLabels = () => {
      gT.innerHTML = '';
      const v = view.current;
      const rs = Math.sqrt(Math.min(v.k, 3));
      const sel = selRef.current;
      const nb = sel ? neighborhood(model, sel) : null;
      const schemes = model.nodes.filter((n) => n.type === 'scheme');
      const deg = (id: string) => model.adj.get(id)?.length ?? 0;
      let cands: { id: string; w: number }[] = schemes
        .slice()
        .sort((a, b) => deg(b.id) - deg(a.id))
        .slice(0, mobile && v.k < 1.5 ? 16 : schemes.length)
        .map((n) => ({ id: n.id, w: 1000 + deg(n.id) }));
      // Afastado: só os nomes dos esquemas. A partir de EXPAND_K, os nomes das
      // entidades entram aos poucos, cada uma no seu zoom (labelZoom).
      model.nodes.forEach((n) => {
        const z = labelZoom.get(n.id);
        if (z !== undefined && v.k >= z) cands.push({ id: n.id, w: 500 - z * 50 + deg(n.id) / 100 });
      });
      if (nb) {
        cands = cands.filter((c) => nb.has(c.id));
        nb.forEach((id) => {
          if (!cands.find((c) => c.id === id)) cands.push({ id, w: 0 });
        });
        cands.forEach((c) => {
          if (c.id === sel) c.w = 1e6;
        });
      }
      cands = cands.filter((c) => visible(c.id));
      cands.sort((a, b) => b.w - a.w);
      const items: LabelItem[] = [];
      for (const c of cands) {
        const [x, y] = scr(c.id);
        if (x < -20 || x > W + 20 || y < 0 || y > H + 20) continue;
        const n = model.byId.get(c.id)!;
        const hiddenN = n.type === 'scheme' && !expanded(n.id) ? layout.members.get(n.id)?.length ?? 0 : 0;
        items.push({
          id: c.id,
          x,
          y,
          r: baseRadius(n.type) * rs,
          text: n.type === 'scheme' ? shortName(n.label) : n.type === 'party' && n.party ? n.party : n.label,
          scheme: n.type === 'scheme',
          ct: hiddenN ? ` +${hiddenN}` : undefined,
          // Entidades com mais folga: menos rótulos, menos amontoado.
          pad: n.type === 'scheme' ? 2 : 6,
        });
      }
      const fs = mobile ? 12 : 13;
      for (const o of placeLabels(items, fs, mobile ? 7.4 : 7, [2, mobile ? 0 : 44, W - 2, H - 4])) {
        const tx = mk('text', { x: String(o.lx), y: String(o.ly), 'text-anchor': o.anchor, class: o.scheme ? '' : 'ent' }, gT);
        if (mobile) tx.setAttribute('style', 'font-size:12px');
        tx.textContent = o.text;
        if (o.ct) mk('tspan', { class: 'ct' }, tx).textContent = o.ct;
      }
    };

    const update = () => {
      const rs = Math.sqrt(Math.min(view.current.k, 3)) * (mobile ? 0.8 : 1);
      model.links.forEach((l, i) => {
        const el = lines[i];
        const vis = visible(l.source) && visible(l.target);
        el.style.display = vis ? '' : 'none';
        if (!vis) return;
        const a = scr(l.source), b = scr(l.target);
        el.setAttribute('x1', String(a[0]));
        el.setAttribute('y1', String(a[1]));
        el.setAttribute('x2', String(b[0]));
        el.setAttribute('y2', String(b[1]));
        el.classList.toggle('off', hiddenRef.current.has(l.status));
      });
      model.nodes.forEach((n) => {
        const el = shapes.get(n.id)!;
        const vis = visible(n.id);
        el.style.display = vis ? '' : 'none';
        if (!vis) return;
        const [x, y] = scr(n.id);
        placeShape(el, n.type, x, y, baseRadius(n.type) * rs);
      });
      halos.forEach((h, sid) => {
        const open = expanded(sid);
        h.style.display = open ? 'none' : '';
        if (open) return;
        const [x, y] = scr(sid);
        h.setAttribute('cx', String(x));
        h.setAttribute('cy', String(y));
        h.setAttribute('r', String(layout.ringR(sid) * k0 * view.current.k));
      });
      if (zoomTagRef.current) zoomTagRef.current.textContent = `${view.current.k.toLocaleString(LOCALE_INFO[locale].tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}×`;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(drawLabels);
    };
    const zoom = (f: number, cx = W / 2, cy = H / 2) => {
      const v = view.current;
      const k = Math.max(0.6, Math.min(MAX_ZOOM, v.k * f));
      const real = k / v.k;
      v.tx = cx - (cx - v.tx) * real;
      v.ty = cy - (cy - v.ty) * real;
      v.k = k;
      update();
    };
    const center = (id: string, k: number) => {
      const v = view.current;
      v.k = Math.max(v.k, k);
      const [x, y] = base.get(id)!;
      v.tx = W / 2 - x * v.k;
      v.ty = H / 2 - y * v.k;
      update();
    };
    const reset = () => {
      view.current = { k: 1, tx: 0, ty: 0 };
      update();
    };
    api.current = { update, center, zoom, reset };

    /* foco (hover/seleção) */
    const focus = (id: string | null) => {
      svg.classList.toggle('focus', !!id);
      const nb = id ? neighborhood(model, id) : new Set<string>();
      shapes.forEach((el, nid) => {
        el.classList.toggle('nb', nb.has(nid));
        el.classList.toggle('sel', nid === selRef.current);
      });
      model.links.forEach((l, i) => lines[i].classList.toggle('nb', !!id && (l.source === id || l.target === id)));
      halos.forEach((h, sid) => h.classList.toggle('nb', nb.has(sid)));
    };
    (svg as SVGSVGElement & { __focus?: typeof focus; __labels?: () => void }).__focus = focus;
    (svg as SVGSVGElement & { __labels?: () => void }).__labels = drawLabels;

    /* gestos: arrastar, pinça, clique/toque, roda */
    const pointers = new Map<number, [number, number]>();
    let start: { n: number; cx: number; cy: number; d: number; k: number; tx: number; ty: number; moved: boolean } | null = null;
    const snap = () => {
      const v = [...pointers.values()];
      const cx = v.reduce((a, p) => a + p[0], 0) / v.length;
      const cy = v.reduce((a, p) => a + p[1], 0) / v.length;
      const d = v.length === 2 ? Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) : 1;
      return { n: v.length, cx, cy, d, ...view.current, moved: false };
    };
    const hit = (clientX: number, clientY: number): string | null => {
      const r = svg.getBoundingClientRect();
      const x = clientX - r.left, y = clientY - r.top;
      let best: string | null = null;
      let bd = mobile ? 22 : 9;
      for (const n of model.nodes) {
        if (!visible(n.id)) continue;
        const [sx, sy] = scr(n.id);
        const d = Math.hypot(sx - x, sy - y) - (n.type === 'scheme' ? 6 : 0);
        if (d < bd) {
          bd = d;
          best = n.id;
        }
      }
      return best;
    };
    const onDown = (e: PointerEvent) => {
      svg.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      start = snap();
    };
    const onMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId) || !start) {
        // Passar o mouse: dica e destaque.
        if (e.pointerType === 'mouse' && !pointers.size) {
          const id = hit(e.clientX, e.clientY);
          if (id) {
            const n = model.byId.get(id)!;
            const sub = n.type === 'scheme' ? `${t.news.map.schemeKick(period(n.timeline) ?? '')}` : `${t.nodeType[n.type].label}${n.party && n.type !== 'party' ? ` · ${n.party}` : ''}`;
            cb.current.showTip(e.clientX, e.clientY, (
              <>
                <small>{sub}</small>
                {n.label}
                <br />
                <span className="mono">{t.news.map.links(model.adj.get(id)?.length ?? 0)}</span>
              </>
            ));
            focus(id);
            svg.style.cursor = 'pointer';
          } else {
            cb.current.hideTip();
            focus(selRef.current);
            svg.style.cursor = '';
          }
        }
        return;
      }
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      const cur = snap();
      const v = view.current;
      if (pointers.size === 1 && start.n === 1) {
        const dx = cur.cx - start.cx, dy = cur.cy - start.cy;
        if (Math.abs(dx) + Math.abs(dy) > 5) {
          start.moved = true;
          svg.classList.add('dragging');
          cb.current.hideTip();
        }
        if (start.moved) {
          v.tx = start.tx + dx;
          v.ty = start.ty + dy;
          update();
        }
      } else if (pointers.size === 2 && start.n === 2) {
        start.moved = true;
        const r = svg.getBoundingClientRect();
        const k = Math.max(0.6, Math.min(MAX_ZOOM, (start.k * cur.d) / start.d));
        const mx = start.cx - r.left, my = start.cy - r.top;
        v.tx = cur.cx - r.left - (mx - start.tx) * (k / start.k);
        v.ty = cur.cy - r.top - (my - start.ty) * (k / start.k);
        v.k = k;
        update();
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (start && !start.moved && pointers.size === 0) cb.current.onSelect(hit(e.clientX, e.clientY));
      svg.classList.remove('dragging');
      start = pointers.size ? { ...snap(), moved: true } : null;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    };
    const onKey = (e: KeyboardEvent) => {
      const id = (e.target as Element).getAttribute?.('data-id');
      if (id && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        cb.current.onSelect(id);
      }
    };
    const onLeave = () => {
      cb.current.hideTip();
      focus(selRef.current);
    };
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onUp);
    svg.addEventListener('pointerleave', onLeave);
    svg.addEventListener('wheel', onWheel, { passive: false });
    svg.addEventListener('keydown', onKey);

    // Botões de zoom (ficam fora do SVG, na barra da figura e no canto).
    const fig = figRef.current;
    const onZoomBtn = (e: Event) => {
      const b = (e.target as Element).closest('[data-zoom]');
      if (!b) return;
      const z = b.getAttribute('data-zoom');
      if (z === 'in') zoom(1.4);
      else if (z === 'out') zoom(1 / 1.4);
      else reset();
    };
    fig?.addEventListener('click', onZoomBtn);

    update();
    focus(selRef.current);
    return () => {
      cancelAnimationFrame(raf);
      svg.removeEventListener('pointerdown', onDown);
      svg.removeEventListener('pointermove', onMove);
      svg.removeEventListener('pointerup', onUp);
      svg.removeEventListener('pointercancel', onUp);
      svg.removeEventListener('pointerleave', onLeave);
      svg.removeEventListener('wheel', onWheel);
      svg.removeEventListener('keydown', onKey);
      fig?.removeEventListener('click', onZoomBtn);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, layout, height, mobile]);

  // Seleção: destaque, rótulos e centralização.
  useEffect(() => {
    selRef.current = selected;
    const svg = svgRef.current as (SVGSVGElement & { __focus?: (id: string | null) => void; __labels?: () => void }) | null;
    svg?.__focus?.(selected);
    // Esquema: aproxima menos (o anel dele abre com a seleção); entidade: mais.
    if (selected) api.current?.center(selected, model.byId.get(selected)?.type === 'scheme' ? 3 : 2.2);
    else api.current?.update();
  }, [selected, model]);

  // Filtro de status.
  useEffect(() => {
    hiddenRef.current = hidden;
    api.current?.update();
  }, [hidden]);

  // Redimensionar a janela: remonta com a nova largura.
  const [, force] = useState(0);
  useEffect(() => {
    let tmo: ReturnType<typeof setTimeout>;
    let w = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      clearTimeout(tmo);
      tmo = setTimeout(() => force((x) => x + 1), 200);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <>
      <svg ref={svgRef} className="net" role="img" aria-label={t.news.map.netAria(model.nodes.length, model.links.length)} />
      {!layout && <div className="placeholder overlay">{t.news.map.loading}</div>}
      <span className="zoomtag" ref={zoomTagRef} title={t.news.map.zoomLevel} />
      <div className="zoombtns">
        <button type="button" data-zoom="in" aria-label={t.news.map.zoomIn}>+</button>
        <button type="button" data-zoom="out" aria-label={t.news.map.zoomOut}>−</button>
        <button type="button" data-zoom="reset" aria-label={t.news.map.recenter}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" focusable="false" style={{ display: 'block', margin: '0 auto' }}>
            <path d="M2 6V2h4M12 2h4v4M16 12v4h-4M6 16H2v-4" />
          </svg>
        </button>
      </div>
    </>
  );
}

/* ---------------- linha do tempo ---------------- */
function Gantt({
  model,
  mobile,
  showTip,
  hideTip,
}: {
  model: Model;
  mobile: boolean;
  showTip: (x: number, y: number, html: React.ReactNode) => void;
  hideTip: () => void;
}) {
  const { t, locale, href } = useI18n();
  const router = useRouter();
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const rows = useMemo(() => {
    const list = model.nodes
      .filter((n) => n.type === 'scheme' && n.timeline)
      .map((n) => {
        const status: Partial<Record<LinkStatus, number>> = {};
        const ls = model.adj.get(n.id) ?? [];
        ls.forEach((l: GLink) => (status[l.status] = (status[l.status] ?? 0) + 1));
        return { n, status, links: ls.length, ents: new Set(ls.map((l) => otherEnd(l, n.id))).size };
      })
      .sort((a, b) => decimalYear(a.n.timeline!.start.date) - decimalYear(b.n.timeline!.start.date));
    return mobile ? list.reverse() : list;
  }, [model, mobile]);
  const missing = model.nodes.filter((n) => n.type === 'scheme' && !n.timeline).length;
  const go = (n: GraphNode) => router.push(href(schemePath(n.id)));

  if (!W) return <div ref={wrap} style={{ height: mobile ? 400 : H_DESKTOP }} />;

  const today = new Date();
  const nowY = today.getFullYear() + today.getMonth() / 12;
  const x0 = 1985, x1 = Math.max(2027.5, nowY + 1);
  const L = mobile ? 10 : Math.min(240, W * 0.3);
  const R = W - (mobile ? 26 : 40);
  const X = (y: number) => L + ((y - x0) / (x1 - x0)) * (R - L);
  const Y0 = mobile ? 40 : 70;
  const rh = mobile ? 38 : (H_DESKTOP - 30 - Y0) / Math.max(rows.length, 1);
  const H = mobile ? Y0 + rows.length * rh + 10 : H_DESKTOP;
  const B = mobile ? H : H_DESKTOP - 30;
  const ticks = mobile ? [1990, 2000, 2010, 2020] : [1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025];

  return (
    <div ref={wrap}>
      <svg className="gantt" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.news.map.timelineAria} style={mobile ? { marginTop: 8 } : undefined}>
        {(model.presidents ?? []).map((p, i) => {
          const a = X(decimalYear(p.start)), b = X(p.end ? decimalYear(p.end) : nowY);
          const w = b - a;
          return (
            <g key={p.id}>
              <rect x={a} y={Y0 - 8} width={w} height={B - Y0 + 8} fill={i % 2 ? 'var(--fig)' : 'var(--band)'} />
              {!mobile && w > 34 && (
                <text className="ax" x={(a + b) / 2} y={Y0 - 14} textAnchor="middle">
                  {w > 100 ? `${p.name} · ${p.party}` : p.name}
                </text>
              )}
            </g>
          );
        })}
        {ticks.map((y) => (
          <g key={y}>
            <line x1={X(y)} x2={X(y)} y1={Y0 - 8} y2={B} stroke="var(--dot)" strokeDasharray="2 3" />
            <text className="ax" x={X(y)} y={mobile ? 18 : B + 16} textAnchor="middle">
              {y}
            </text>
          </g>
        ))}
        {rows.map(({ n, status, links, ents }, i) => {
          const y = Y0 + i * rh;
          const tl = n.timeline!;
          const a = X(decimalYear(tl.start.date));
          const b = Math.max(X(decimalYear(tl.end.date)), a + 5);
          const bh = mobile ? 8 : Math.max(5, rh * 0.55);
          const by = mobile ? y + 21 : y + (rh - bh) / 2;
          let cx = a;
          const segs = STATUS_ORDER.filter((k) => status[k]).map((k) => {
            const w = ((b - a) * status[k]!) / links;
            const r = <rect key={k} x={cx} y={by} width={Math.max(w, 0.5)} height={bh} fill={`var(--s-${k})`} />;
            cx += w;
            return r;
          });
          const name = shortName(n.label);
          const maxCh = mobile ? Math.floor((W - L - 70) / 6.6) : Math.floor(L / 6.4);
          const label = name.length > maxCh ? `${name.slice(0, maxCh - 1)}…` : name;
          return (
            <g
              key={n.id}
              className="row"
              tabIndex={0}
              role="link"
              aria-label={`${n.label}, ${period(tl)}`}
              onClick={() => go(n)}
              onKeyDown={(e) => e.key === 'Enter' && go(n)}
              onPointerEnter={(e) =>
                !mobile &&
                showTip(e.clientX, e.clientY, (
                  <>
                    <small>
                      {fmtTimelineDate(tl.start.date, locale)} → {fmtTimelineDate(tl.end.date, locale)}
                    </small>
                    {n.label}
                    <br />
                    <span className="mono">
                      {t.news.map.entities(ents)} · {t.news.map.links(links)}
                    </span>
                  </>
                ))
              }
              onPointerLeave={hideTip}
            >
              <rect className="hit" x={0} y={y} width={W} height={rh} fill="transparent" />
              {mobile ? (
                <text x={L} y={y + 15} style={{ fill: 'var(--ink)', fontSize: 13 }}>
                  {label}
                  <tspan className="ax" dx={6}>
                    {period(tl)}
                  </tspan>
                </text>
              ) : (
                <text x={L - 10} y={y + rh * 0.72} textAnchor="end" fontSize={Math.min(12, rh * 0.78)}>
                  {label}
                </text>
              )}
              {segs}
              {!mobile && (
                <text className="ax" x={b + 6} y={y + rh * 0.72} fontSize={10}>
                  {ents}
                </text>
              )}
            </g>
          );
        })}
        {missing > 0 && !mobile && (
          <text className="ax" x={12} y={B + 16}>
            {t.news.map.noDates(missing)}
          </text>
        )}
      </svg>
    </div>
  );
}
