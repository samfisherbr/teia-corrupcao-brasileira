'use client';

/**
 * Página 404 (endereço inexistente, ou dossiê de esquema desconhecido), no
 * idioma do endereço. Aponta para os lugares onde o conteúdo realmente está.
 * O idioma vem do I18nProvider do layout (a mesma página serve aos três).
 */
import React from 'react';
import Link from 'next/link';
import { useI18n } from '@/components/I18nProvider';

export default function NotFound() {
  const { t, href } = useI18n();
  return (
    <div className="centerpage">
      <span className="eyebrow">{t.notFound.code}</span>
      <h1>{t.notFound.title}</h1>
      <p>{t.notFound.body}</p>
      <div className="acts">
        <Link href={href('/')} className="cta">
          {t.notFound.openGraph}
        </Link>
        <Link href={href('/esquemas')} className="cta">
          {t.notFound.seeSchemes}
        </Link>
      </div>
    </div>
  );
}
