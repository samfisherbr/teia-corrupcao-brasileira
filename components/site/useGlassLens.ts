'use client';

import { useLayoutEffect, type RefObject } from 'react';

/**
 * Lente de vidro deslizante das barras do celular (rodapé e faixa de seções):
 * mede o item ativo e publica --lens-x/--lens-w/--lens-o no elemento da barra.
 * O CSS anima transform/width (com a "borracha" do cubic-bezier). O primeiro
 * posicionamento é sem animação, para a lente não vir de 0 ao carregar.
 */
export function useGlassLens(ref: RefObject<HTMLElement | null>, deps: readonly unknown[]) {
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const place = () => {
      const cur = bar.querySelector<HTMLElement>('[aria-current="page"], [aria-current="true"]');
      if (!cur) {
        bar.style.setProperty('--lens-o', '0');
        return;
      }
      bar.style.setProperty('--lens-x', `${cur.offsetLeft}px`);
      bar.style.setProperty('--lens-w', `${cur.offsetWidth}px`);
      bar.style.setProperty('--lens-o', '1');
    };
    place();
    const raf = requestAnimationFrame(() => bar.classList.add('lens-ready'));
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null;
    ro?.observe(bar);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
