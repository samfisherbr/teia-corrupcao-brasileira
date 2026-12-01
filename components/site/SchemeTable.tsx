/**
 * Tabela do índice cronológico (página inicial e /esquemas). No celular as
 * linhas viram blocos (app/site.css). Sem hooks: serve ao servidor e ao
 * navegador (o filtro de /esquemas é um componente do navegador).
 */
import React from 'react';
import Link from 'next/link';
import StatusBar from '@/components/site/StatusBar';
import type { Messages } from '@/messages';

export interface SchemeRow {
  id: string;
  href: string;
  title: string;
  period: string | null;
  entities: number;
  status: Record<string, number>;
}

export default function SchemeTable({ rows, t }: { rows: SchemeRow[]; t: Messages }) {
  const tb = t.news.table;
  return (
    <div className="tablewrap">
      <table className="idx">
        <thead>
          <tr>
            <th>{tb.period}</th>
            <th>{tb.scheme}</th>
            <th style={{ textAlign: 'right' }}>{tb.entities}</th>
            <th>{tb.status}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="per">{r.period ?? tb.noDate}</td>
              <td className="nm">
                <Link href={r.href} prefetch={false}>
                  {r.title}
                </Link>
              </td>
              <td className="n" data-unit={tb.entitiesUnit}>
                {r.entities}
              </td>
              <td>
                <StatusBar status={r.status} labels={t.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
