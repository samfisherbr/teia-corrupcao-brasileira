'use client';

/**
 * SIDERAILAD — anúncio vertical fixo (160×600, "Wide Skyscraper") na lateral
 * direita de Infográficos, Glossário e dossiês. Acompanha a rolagem (sticky).
 *
 * Só é montado em telas ≥ 1280px (breakpoint `xl`): abaixo disso não há
 * margem lateral e a coluna de texto ocuparia a tela toda. O bloco NÃO pode
 * ficar apenas escondido por CSS: o AdSense falha com "No slot size for
 * availableWidth=0" se o <ins> for criado dentro de um elemento oculto.
 *
 * Cada instância usa o slot de ADSENSE_SLOTS.sideRail (vazio → não desenha
 * nada). `slotKey` recria o bloco ao trocar de página/aba, pedindo anúncio novo.
 * Script, consentimento e fila: components/AdSenseLoader.tsx.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ADSENSE_CLIENT, ADSENSE_SLOTS } from '@/lib/site';
import { useI18n } from '@/components/I18nProvider';

const MIN_WIDTH_QUERY = '(min-width: 1280px)';

function SideRailBlock() {
  const pushedRef = useRef(false);
  const { t } = useI18n();

  useEffect(() => {
    if (pushedRef.current) return; // StrictMode roda o efeito duas vezes em dev.
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error('AdSense error:', err);
    }
  }, []);

  return (
    <aside aria-label={t.common.advertising} className="group sticky top-6 space-y-1">
      <span className="hidden group-has-[ins[data-ad-status=filled]]:block text-[10px] font-mono text-muted uppercase tracking-widest">{t.common.advertising}</span>
      <ins
        className="adsbygoogle"
        style={{ display: 'inline-block', width: 160, height: 600 }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={ADSENSE_SLOTS.sideRail}
      />
    </aside>
  );
}

export default function SideRailAd({ slotKey }: { slotKey?: string }) {
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(MIN_WIDTH_QUERY);
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  if (!ADSENSE_SLOTS.sideRail || !wide) return null;
  return (
    <div className="hidden xl:flex xl:col-start-3 xl:row-start-1 justify-center">
      <SideRailBlock key={slotKey} />
    </div>
  );
}
