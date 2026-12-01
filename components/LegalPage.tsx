/**
 * Moldura comum das páginas Sobre, Termos e Privacidade: título, linha de
 * apoio e o corpo (o cabeçalho e o rodapé do site vêm do layout).
 * O corpo de cada idioma fica em content/legal/<página>.<idioma>.tsx.
 */
import React from 'react';
import type { Locale } from '@/lib/i18n';

export default function LegalPage({
  title,
  subtitle,
  children,
}: {
  /** Mantidos por compatibilidade com as páginas que chamam (não são mais usados). */
  locale?: Locale;
  path?: string;
  icon?: React.ReactNode;
  title: string;
  /** Linha abaixo do título (subtítulo ou "Última atualização: …"). */
  subtitle: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="textpage">
      <h1>{title}</h1>
      <div className="sub">{subtitle}</div>
      {children}
    </div>
  );
}
