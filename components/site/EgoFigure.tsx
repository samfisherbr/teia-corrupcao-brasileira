/**
 * Figura do dossiê: o esquema no centro e as entidades em volta, cada uma
 * com a forma do seu tipo e a linha na cor do status jurídico mais avançado
 * dos seus vínculos com o caso. Embaixo, SEMPRE, a legenda das linhas
 * (todos os status, com a contagem de vínculos deste caso; os que não ocorrem
 * aparecem apagados) e a das formas presentes. Desenhada no servidor.
 */
import React from 'react';
import { NodeShape, TYPE_ORDER, TypeIcon } from '@/components/site/NodeShape';
import { STATUS_ORDER } from '@/lib/period';
import type { Messages } from '@/messages';
import type { LinkStatus, NodeType } from '@/types/graph';

export interface EgoEntity {
  id: string;
  label: string;
  type: NodeType;
  party: string | null;
  statuses: LinkStatus[];
}

const ORDER: NodeType[] = ['politician', 'party', 'operator', 'company'];

function shortLabel(e: EgoEntity): string {
  const nm = e.type === 'party' && e.party ? e.party : e.label.split(' - ')[0];
  if (nm.length <= 16) return nm;
  const w = nm.split(' ');
  return `${w[0]} ${w[w.length - 1]}`.slice(0, 16);
}

export default function EgoFigure({ entities, t }: { entities: EgoEntity[]; t: Messages }) {
  const ents = entities
    .map((e) => ({ ...e, st: e.statuses.slice().sort((a, b) => STATUS_ORDER.indexOf(a) - STATUS_ORDER.indexOf(b))[0] }))
    .sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type) || a.label.localeCompare(b.label));
  const counts: Partial<Record<LinkStatus, number>> = {};
  entities.forEach((e) => e.statuses.forEach((s) => (counts[s] = (counts[s] ?? 0) + 1)));
  const types = TYPE_ORDER.filter((ty) => ty === 'scheme' || ents.some((e) => e.type === ty));
  const label = ents.length <= 16;
  const cx = 150, cy = 135, R = label ? 80 : 108;
  return (
    <figure className="egofig">
      <svg viewBox="-30 0 360 270" role="img" aria-label={t.news.dossier.egoCaption(ents.length)}>
        {ents.map((e, i) => {
          const a = -Math.PI / 2 + (i / ents.length) * 2 * Math.PI;
          const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R * 0.92;
          const c = Math.cos(a);
          return (
            <g key={e.id} className={label ? undefined : 'eg-hov'}>
              <line x1={cx} y1={cy} x2={px} y2={py} stroke={`var(--s-${e.st})`} strokeWidth={1.8} />
              <NodeShape type={e.type} x={px} y={py} r={e.type === 'party' ? 5 : 4.4}>
                <title>{`${e.label} · ${t.status[e.st]}`}</title>
              </NodeShape>
              {label ? (
                <text
                  x={px + (c > 0.25 ? 9 : c < -0.25 ? -9 : 0)}
                  y={py + (Math.abs(c) <= 0.25 ? (Math.sin(a) > 0 ? 16 : -10) : 4)}
                  textAnchor={c > 0.25 ? 'start' : c < -0.25 ? 'end' : 'middle'}
                >
                  {shortLabel(e)}
                </text>
              ) : (
                <>
                  {/* Área de captura maior que a forma, para o cursor acertar nós pequenos. */}
                  <circle cx={px} cy={py} r={9} fill="transparent" />
                  <text className="eg-name" x={cx} y={14} textAnchor="middle">
                    {e.label.split(' - ')[0]}
                  </text>
                </>
              )}
            </g>
          );
        })}
        <NodeShape type="scheme" x={cx} y={cy} r={11} />
      </svg>
      <div className="egoleg">
        <ul className="leg" aria-label={t.news.dossier.legendLinks}>
          {STATUS_ORDER.slice().reverse().map((k) => (
            <li key={k}>
              <span className={`row${counts[k] ? '' : ' zero'}`} style={{ ['--c' as string]: `var(--s-${k})` }}>
                <span>{t.status[k]}</span>
                <span>{counts[k] ?? 0}</span>
              </span>
            </li>
          ))}
        </ul>
        <ul className="types" aria-label={t.news.dossier.legendTypes}>
          {types.map((ty) => (
            <li key={ty}>
              <TypeIcon type={ty} />
              <span className="lb">{t.nodeType[ty].label}</span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption>{t.news.dossier.egoCaption(ents.length)}</figcaption>
    </figure>
  );
}
