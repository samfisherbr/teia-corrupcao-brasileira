'use client';

/**
 * Navegação do dossiê:
 *   - telas largas: coluna esquerda fixa com as seções (a atual em destaque),
 *     "Ver na teia", compartilhar (copiar link, WhatsApp, Telegram, X) e,
 *     abaixo, o anúncio da coluna (AdUnit "rail");
 *   - telas estreitas: faixa de seções rolável e fixa sob o topo, e uma
 *     linha de compartilhar abaixo da assinatura (ShareLine).
 */
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/components/I18nProvider';
import AdUnit from '@/components/site/AdUnit';
import { ADSENSE_SLOTS } from '@/lib/site';
import { useGlassLens } from '@/components/site/useGlassLens';

export interface RailSection {
  id: string;
  label: string;
}

function useCurrentSection(sections: RailSection[]) {
  const [cur, setCur] = useState(sections[0]?.id);
  useEffect(() => {
    const onScroll = () => {
      let c = sections[0]?.id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < 160) c = s.id;
      }
      setCur(c);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [sections]);
  return cur;
}

const go = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

function useCopy(url: string) {
  const { t } = useI18n();
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setMsg(t.news.dossier.copied);
    } catch {
      setMsg(t.news.dossier.copyFailed);
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(''), 2500);
  };
  return { msg, copy };
}

function shareLinks(url: string, title: string, t: ReturnType<typeof useI18n>['t']) {
  const u = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  const s = t.dossier.share;
  return [
    { name: s.whatsapp, href: `https://wa.me/?text=${text}%20${u}` },
    { name: s.telegram, href: `https://t.me/share/url?url=${u}&text=${text}` },
    { name: s.x, href: `https://x.com/intent/post?text=${text}&url=${u}` },
  ];
}

export default function DossierRail({ sections, url, title, mapHref, schemeId }: { sections: RailSection[]; url: string; title: string; mapHref: string; schemeId: string }) {
  const { t } = useI18n();
  const d = t.news.dossier;
  const cur = useCurrentSection(sections);
  const { msg, copy } = useCopy(url);
  return (
    <nav className="toc" aria-label={d.tocLabel}>
      {sections.map((s) => (
        <button key={s.id} type="button" aria-current={cur === s.id} onClick={() => go(s.id)}>
          {s.label}
        </button>
      ))}
      <Link href={mapHref}>{d.seeOnMap}</Link>
      <div className="share">
        <b>{d.share}</b>
        <button type="button" className="copy" onClick={copy}>
          {d.copyLink}
        </button>
        <span className="status" role="status" aria-live="polite">
          {msg}
        </span>
        <span className="nets">
          {shareLinks(url, title, t).map((l) => (
            <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.name}
            </a>
          ))}
        </span>
      </div>
      <AdUnit slot={ADSENSE_SLOTS.dossierRail} variant="rail" name="dossier rail" slotKey={schemeId} />
    </nav>
  );
}

/** Faixa de seções (telas estreitas). */
export function SectionChips({ sections }: { sections: RailSection[] }) {
  const { t } = useI18n();
  const cur = useCurrentSection(sections);
  const bar = useRef<HTMLElement>(null);
  useGlassLens(bar, [cur]);
  useEffect(() => {
    bar.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [cur]);
  return (
    <nav className="tocchips" ref={bar} aria-label={t.news.dossier.tocLabel}>
      <span className="lens" aria-hidden="true" />
      {sections.map((s) => (
        <button key={s.id} type="button" aria-current={cur === s.id} onClick={() => go(s.id)}>
          {s.label}
        </button>
      ))}
    </nav>
  );
}

/** Compartilhar em uma linha (telas estreitas, abaixo da assinatura). */
export function ShareLine({ url, title, mapHref }: { url: string; title: string; mapHref: string }) {
  const { t } = useI18n();
  const { msg, copy } = useCopy(url);
  return (
    <div className="shareline">
      <button type="button" onClick={copy}>
        {t.dossier.share.copy}
      </button>
      {shareLinks(url, title, t).map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer">
          {l.name}
        </a>
      ))}
      <Link href={mapHref}>{t.news.dossier.seeOnMap}</Link>
      <span role="status" aria-live="polite">
        {msg}
      </span>
    </div>
  );
}

/** Coluna esquerda de páginas de texto (Como ler): seções + anúncio da coluna. */
export function PageRail({ sections, slot, adName, label }: { sections: RailSection[]; slot: string; adName: string; label: string }) {
  const cur = useCurrentSection(sections);
  return (
    <nav className="toc" aria-label={label}>
      {sections.map((s) => (
        <button key={s.id} type="button" aria-current={cur === s.id} onClick={() => go(s.id)}>
          {s.label}
        </button>
      ))}
      <AdUnit slot={slot} variant="rail" name={adName} />
    </nav>
  );
}
