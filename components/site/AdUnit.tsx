'use client';

/**
 * Bloco de anúncio de display (AdSense) em duas variantes:
 *   rail   — 160×600 na coluna esquerda dos dossiês e da página Como ler,
 *            40px abaixo dos links de compartilhar e separado por um fio
 *            (evita cliques acidentais, regra do AdSense).
 *            Só é montado em telas ≥ 1100px, onde a coluna existe: o AdSense
 *            falha ("No slot size for availableWidth=0") se o <ins> nascer
 *            num elemento escondido.
 *   inline — responsivo, largura do texto; só em telas < 1100px (no lugar do
 *            rail, onde a coluna esquerda some).
 * O ID do bloco vem de ADSENSE_SLOTS (lib/site.ts, variáveis de build). Sem
 * ID: nada em produção; em desenvolvimento, um retângulo tracejado marca o
 * lugar. O rótulo "Publicidade" só aparece quando o anúncio é preenchido.
 * Script, consentimento e fila: components/AdSenseLoader.tsx.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ADSENSE_CLIENT } from '@/lib/site';
import { useI18n } from '@/components/I18nProvider';

const WIDE = '(min-width: 1101px)';

function useWide(): boolean | null {
  const [wide, setWide] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const up = () => setWide(mq.matches);
    up();
    mq.addEventListener('change', up);
    return () => mq.removeEventListener('change', up);
  }, []);
  return wide;
}

function Block({ slot, variant }: { slot: string; variant: 'rail' | 'inline' }) {
  const pushed = useRef(false);
  useEffect(() => {
    if (pushed.current) return; // StrictMode roda o efeito duas vezes em dev.
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error('AdSense error:', err);
    }
  }, []);
  return variant === 'rail' ? (
    <ins className="adsbygoogle" style={{ display: 'inline-block', width: 160, height: 600 }} data-ad-client={ADSENSE_CLIENT} data-ad-slot={slot} />
  ) : (
    <ins className="adsbygoogle" style={{ display: 'block' }} data-ad-client={ADSENSE_CLIENT} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
  );
}

export default function AdUnit({ slot, variant, name, slotKey }: { slot: string; variant: 'rail' | 'inline'; name: string; slotKey?: string }) {
  const { t } = useI18n();
  const wide = useWide();
  if (wide === null || (variant === 'rail') !== wide) return null;
  if (!slot) {
    if (process.env.NODE_ENV === 'production') return null;
    return (
      <div className={variant === 'rail' ? 'railad' : 'inad'}>
        <div className="adph" style={variant === 'rail' ? { width: 160, height: 600 } : { height: 120 }}>
          {t.news.ad.placeholder(name)}
        </div>
      </div>
    );
  }
  return (
    <aside className={variant === 'rail' ? 'railad' : 'inad'} aria-label={t.common.advertising}>
      <span className="adlabel">{t.common.advertising}</span>
      <Block key={slotKey} slot={slot} variant={variant} />
    </aside>
  );
}
