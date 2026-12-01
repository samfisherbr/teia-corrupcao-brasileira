'use client';

/**
 * Botão de tema: automático → claro → escuro → automático. A escolha fica em
 * localStorage ("teia-theme") e vira o atributo data-theme no <html>; o script
 * inline de views/layout.tsx aplica a escolha antes da primeira pintura (sem
 * piscar). "Automático" remove o atributo e vale o tema do sistema.
 */
import React, { useSyncExternalStore } from 'react';
import { useI18n } from '@/components/I18nProvider';
import { THEME_KEY } from '@/lib/site';

export type ThemeChoice = 'auto' | 'light' | 'dark';
const ORDER: ThemeChoice[] = ['auto', 'light', 'dark'];

/** Escolha atual: o atributo no <html> (posto pelo script inicial ou pelo botão). */
function read(): ThemeChoice {
  const v = document.documentElement.getAttribute('data-theme');
  return v === 'light' || v === 'dark' ? v : 'auto';
}

export function applyTheme(v: ThemeChoice) {
  try {
    if (v === 'auto') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, v);
  } catch {
    /* armazenamento bloqueado: vale só nesta visita */
  }
  if (v === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', v);
  window.dispatchEvent(new Event('teia-theme'));
}

function subscribe(cb: () => void) {
  window.addEventListener('teia-theme', cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener('teia-theme', cb);
    window.removeEventListener('storage', cb);
  };
}

export default function ThemeToggle() {
  const { t } = useI18n();
  const choice = useSyncExternalStore(subscribe, read, () => 'auto' as ThemeChoice);
  const label = t.news.theme[choice];
  return (
    <button
      type="button"
      className="theme-btn"
      onClick={() => {
        const next = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
        applyTheme(next);
      }}
      aria-label={`${t.news.theme.label}: ${label}`}
    >
      <span className="pre">{t.news.theme.label}: </span>
      {label}
    </button>
  );
}
