/**
 * Imagem de compartilhamento (Open Graph, 1200×630) — a "capa" que aparece
 * quando um link do site é colado no WhatsApp, X, Telegram etc.
 *
 * Usada por app/[locale]/opengraph-image.tsx (página inicial e páginas fixas)
 * e por app/[locale]/esquemas/[slug]/opengraph-image.tsx (uma por dossiê, com
 * o título). Os textos chegam prontos, no idioma da página.
 * Visual do jornal (app/globals.css, tema claro): papel #f4efe6, tinta
 * #1b1915, vermelho de manchete #b3122e, títulos em Fraunces 800 e a teia do
 * favicon (public/icon.svg) à direita. Limitações do next/og: só flexbox, sem
 * classes Tailwind, todo <div> com mais de um filho precisa de display:flex.
 */
import { ImageResponse } from 'next/og';
import { SITE_DOMAIN, SITE_NAME } from '@/lib/site';
import { FRAUNCES_800, NEWSREADER_400, PLEX_MONO_500 } from '@/lib/ogFonts';

export const OG_SIZE = { width: 1200, height: 630 };

const PAPER = '#f4efe6';
const INK = '#1b1915';
const INK2 = '#4a453c';
const MUTED = '#6e665a';
const ACCENT = '#b3122e';

const DISPLAY = 'Fraunces, "Iowan Old Style", Georgia, serif';
const MONO = '"IBM Plex Mono", monospace';
const BODY = 'Newsreader, Georgia, serif';

/** A teia do favicon (public/icon.svg), sem o quadrado de fundo. */
function Web({ size }: { size: number }) {
  const nodes: [number, number][] = [[32, 11], [50.2, 21.5], [50.2, 42.5], [32, 53], [13.8, 42.5], [13.8, 21.5]];
  const hex = nodes.map(([x, y]) => `${x},${y}`).join(' ');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {nodes.map(([x, y]) => (
        <line key={`${x}-${y}`} x1={32} y1={32} x2={x} y2={y} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      ))}
      <polygon points={hex} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <polygon points="32,20.5 42,26.2 42,37.8 32,43.5 22,37.8 22,26.2" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      {nodes.map(([x, y]) => (
        <circle key={`n${x}-${y}`} cx={x} cy={y} r={3.6} fill={INK} />
      ))}
      <circle cx={32} cy={32} r={7.5} fill={ACCENT} stroke={PAPER} strokeWidth={2.5} />
    </svg>
  );
}

export function renderOgImage({ eyebrow, title, footer }: { eyebrow: string; title: string; footer: string }) {
  // Títulos longos diminuem para caber em até ~4 linhas.
  const fontSize = title.length > 70 ? 54 : title.length > 40 ? 66 : 80;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          padding: '48px 64px 44px',
          backgroundColor: PAPER,
          color: INK,
          fontFamily: BODY,
        }}
      >
        {/* Cabeçalho: nome do jornal e rótulo, sobre o fio duplo da primeira página */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 16,
          }}
        >
          <div style={{ display: 'flex', fontFamily: DISPLAY, fontWeight: 800, fontSize: 34, letterSpacing: -0.5 }}>
            {SITE_NAME}
          </div>
          <div style={{ display: 'flex', fontFamily: MONO, fontSize: 21, letterSpacing: 2, textTransform: 'uppercase', color: ACCENT }}>
            {eyebrow}
          </div>
        </div>
        {/* O fio duplo do jornal (o next/og não tem border: double) */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', height: 4, backgroundColor: INK }} />
          <div style={{ display: 'flex', height: 3 }} />
          <div style={{ display: 'flex', height: 1.5, backgroundColor: INK }} />
        </div>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', paddingTop: 20, paddingBottom: 20 }}>
          <div
            style={{
              display: 'flex',
              flex: 1,
              fontFamily: DISPLAY,
              fontWeight: 800,
              fontSize,
              lineHeight: 1.04,
              letterSpacing: -1.5,
            }}
          >
            {title}
          </div>
          <div style={{ display: 'flex', width: 300, marginLeft: 40, justifyContent: 'center' }}>
            <Web size={290} />
          </div>
        </div>
        {/* Rodapé: fio fino, frase e endereço */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            paddingTop: 16,
            borderTop: `1px solid ${INK}`,
          }}
        >
          <div style={{ display: 'flex', fontSize: 27, color: INK2, maxWidth: 800, lineHeight: 1.2 }}>{footer}</div>
          <div style={{ display: 'flex', fontFamily: MONO, fontSize: 21, color: MUTED }}>{SITE_DOMAIN}</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Fraunces', data: FRAUNCES_800, weight: 800, style: 'normal' },
        { name: 'IBM Plex Mono', data: PLEX_MONO_500, weight: 500, style: 'normal' },
        { name: 'Newsreader', data: NEWSREADER_400, weight: 400, style: 'normal' },
      ],
    }
  );
}
