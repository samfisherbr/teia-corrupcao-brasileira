'use client';

/**
 * ============================================================================
 * useHistoryLayers — liga o gesto/botão "voltar" do navegador às "camadas"
 * de tela que são só estado do React (Infográficos/Glossário, painel de
 * detalhes e cada passo de navegação dentro do painel).
 * ============================================================================
 * `depth` = quantas camadas estão abertas agora. Cada camada nova empilha uma
 * entrada no histórico (window.history.pushState, que o Next integra ao router);
 * quando o usuário volta, `onUndo(n)` desfaz n camadas. Se as camadas fecham por
 * outro caminho (botão X, seta Voltar, toque no fundo), as entradas sobrando
 * são removidas com history.go(-n), para o "voltar" do celular não ficar preso.
 * "Avançar" não é suportado: a entrada é descartada na hora.
 */

import { useEffect, useRef } from 'react';

interface LayerState {
  teiaDepth?: number;
}

export function useHistoryLayers(depth: number, onUndo: (steps: number) => void) {
  const pushed = useRef(0); // camadas que têm entrada no histórico
  const ignorePop = useRef(0); // popstates causados por nossos próprios history.go
  const undoRef = useRef(onUndo);
  useEffect(() => {
    undoRef.current = onUndo;
  });

  // Reconcilia o histórico com a profundidade atual da interface.
  useEffect(() => {
    if (depth > pushed.current) {
      for (let d = pushed.current + 1; d <= depth; d++) {
        window.history.pushState({ teiaDepth: d } satisfies LayerState, '', window.location.href);
      }
      pushed.current = depth;
    } else if (depth < pushed.current) {
      const extra = pushed.current - depth;
      pushed.current = depth;
      ignorePop.current += 1;
      window.history.go(-extra);
    }
  }, [depth]);

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      if (ignorePop.current > 0) {
        ignorePop.current -= 1;
        return;
      }
      if (pushed.current === 0) return; // nada nosso aberto: o Next cuida da navegação
      const target = (e.state as LayerState | null)?.teiaDepth ?? 0;
      if (target < pushed.current) {
        const steps = pushed.current - target;
        pushed.current = target;
        undoRef.current(steps);
      } else if (target > pushed.current) {
        // "Avançar" para uma camada já desfeita: volta de novo.
        ignorePop.current += 1;
        window.history.go(pushed.current - target);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
}
