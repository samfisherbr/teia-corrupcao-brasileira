/**
 * Rodapé de todas as páginas: links institucionais, idiomas (no celular a
 * faixa do topo não mostra os idiomas) e a nota sobre as fontes dos dados.
 */
import React from 'react';
import Link from 'next/link';
import { ConsentGate, ConsentSettingsButton } from '@/components/ConsentSettings';
import { LOCALES, LOCALE_INFO, localePath, type Locale } from '@/lib/i18n';
import { getMessages } from '@/messages';

export default function SiteFooter({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const href = (p: string) => localePath(locale, p);
  return (
    <footer className="wrap">
      <div className="site-foot">
        <span>{t.news.footer.sources}</span>
        <ul>
          <li>
            <Link href={href('/about')} prefetch={false}>
              {t.news.footer.about}
            </Link>
          </li>
          <li>
            <Link href={href('/guias')} prefetch={false}>
              {t.news.nav.guides}
            </Link>
          </li>
          <li>
            <Link href={href('/correcoes')} prefetch={false}>
              {t.common.correctionsAndUpdates}
            </Link>
          </li>
          <li>
            <Link href={href('/privacy')} prefetch={false}>
              {t.common.privacyPolicy}
            </Link>
          </li>
          <li>
            <Link href={href('/terms')} prefetch={false}>
              {t.common.termsOfUse}
            </Link>
          </li>
          <ConsentGate>
            <li>
              <ConsentSettingsButton>{t.common.consentSettings}</ConsentSettingsButton>
            </li>
          </ConsentGate>
          <li aria-label={t.language.label}>
            {LOCALES.map((l, i) => (
              <React.Fragment key={l}>
                {i > 0 && ' · '}
                <a href={localePath(l, '/')} hrefLang={LOCALE_INFO[l].tag} lang={LOCALE_INFO[l].tag}>
                  {LOCALE_INFO[l].name}
                </a>
              </React.Fragment>
            ))}
          </li>
        </ul>
      </div>
    </footer>
  );
}
