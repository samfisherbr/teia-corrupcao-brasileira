'use client';

/**
 * Tela de erro de qualquer página (erro inesperado ao renderizar). Sem ela, o
 * visitante veria uma tela em branco. "Tentar novamente" refaz só a parte
 * que falhou; se o erro persistir, os links levam a páginas que não dependem
 * do grafo.
 */
import React, { useEffect } from 'react';
import { useI18n } from '@/components/I18nProvider';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t, href } = useI18n();
  useEffect(() => {
    console.error('[app/error]', error);
  }, [error]);

  return (
    <div className="centerpage">
      <h1>{t.error.title}</h1>
      <p>{t.error.body}</p>
      {error.digest && <code className="datel">ref.: {error.digest}</code>}
      <div className="acts">
        <button type="button" onClick={reset} className="cta" style={{ border: 0 }}>
          {t.common.tryAgain}
        </button>
        {/* <a> comum (recarrega tudo): o roteador do Next pode estar no estado que causou o erro. */}
        <a href={href('/esquemas')} className="cta">
          {t.error.seeSchemes}
        </a>
      </div>
    </div>
  );
}
