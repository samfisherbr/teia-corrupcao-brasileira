#!/usr/bin/env node
/**
 * ============================================================================
 * VERIFICADOR DAS TRADUÇÕES DOS DOSSIÊS — `npm run check:translations`
 * ============================================================================
 * Lê do D1 de produção (scheme_details e scheme_detail_translations) e lista,
 * por idioma:
 *   FALTANDO       dossiê sem tradução — aparece em português naquele idioma;
 *   DESATUALIZADA  o `reviewed_at` da tradução é diferente do `reviewed_at` do
 *                  português (o texto foi revisto depois de traduzido) — o
 *                  site mostra o português, com aviso, até a tradução ser
 *                  atualizada e receber o mesmo `reviewed_at`.
 * Só avisa (sai com código 0): tradução pendente não quebra o site. Precisa do
 * wrangler logado (scripts/d1.mjs). Para os textos de nós e vínculos, use
 * `npm run check:data`.
 * ============================================================================
 */
import { d1 } from './d1.mjs';

const base = new Map(d1('SELECT scheme_id, reviewed_at FROM scheme_details').map((r) => [r.scheme_id, r.reviewed_at]));
const rows = d1('SELECT scheme_id, lang, reviewed_at FROM scheme_detail_translations');
let pending = 0;
for (const [lang, name] of [['en', 'inglês'], ['es', 'espanhol']]) {
  const tr = new Map(rows.filter((r) => r.lang === lang).map((r) => [r.scheme_id, r.reviewed_at]));
  const missing = [...base.keys()].filter((id) => !tr.has(id));
  const stale = [...base].filter(([id, d]) => tr.has(id) && tr.get(id) !== d).map(([id, d]) => `${id} (pt ${d}, tradução ${tr.get(id)})`);
  console.log(`\n${name}: ${tr.size}/${base.size} dossiês traduzidos`);
  if (missing.length) console.log(`  FALTANDO (${missing.length}): ${missing.join(', ')}`);
  if (stale.length) console.log(`  DESATUALIZADA (${stale.length}): ${stale.join('; ')}`);
  pending += missing.length + stale.length;
}
console.log(pending ? `\n${pending} pendência(s): o site mostra o português nesses dossiês.` : '\nTudo em dia.');
