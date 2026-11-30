/**
 * Consulta de leitura ao D1 de produção pelo wrangler (usado por
 * export-translations, check-translations e check-links). Precisa do wrangler
 * logado na conta do projeto (ou CLOUDFLARE_API_TOKEN). Só para SELECT.
 */
import { spawnSync } from 'node:child_process';

export const DB = 'corruption_graph_db';

/** Roda um SELECT no D1 remoto e devolve as linhas. */
export function d1(sql) {
  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const r = spawnSync(npx, ['wrangler', 'd1', 'execute', DB, '--remote', '--json', '--command', sql], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    shell: process.platform === 'win32',
  });
  if (r.error) throw new Error(`não consegui rodar o wrangler: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`wrangler falhou (código ${r.status}): ${(r.stderr || r.stdout).slice(-500)}`);
  // O wrangler pode imprimir avisos antes do JSON: tenta cada linha que começa com '['.
  let parsed;
  for (const m of r.stdout.matchAll(/^\[/gm)) {
    try {
      parsed = JSON.parse(r.stdout.slice(m.index));
      break;
    } catch {
      /* não era o JSON; tenta a próxima linha */
    }
  }
  if (!parsed) throw new Error(`resposta do wrangler sem JSON: ${r.stdout.slice(-300)}`);
  if (!parsed[0]?.success) throw new Error(`consulta falhou: ${JSON.stringify(parsed[0]).slice(0, 300)}`);
  return parsed[0].results;
}
