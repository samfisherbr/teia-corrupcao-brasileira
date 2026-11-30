#!/usr/bin/env node
/**
 * ============================================================================
 * GERA migrations/0012_scheme_details.sql (uso único, na migração para o D1)
 * ============================================================================
 *   node scripts/gen-scheme-details-seed.mjs
 *
 * Lê os arquivos TypeScript que eram a fonte dos dossiês (data/schemeDetails.ts,
 * .en.ts, .es.ts) e do registro de correções (data/corrections.ts) e escreve a
 * migração que cria as tabelas no D1 e as preenche. Depois que a migração foi
 * aplicada e os arquivos .ts saíram do repositório, este script não tem mais
 * uso: fica como registro de como os dados chegaram ao banco.
 *
 * Os INSERTs não sobrescrevem nada que já esteja no banco (INSERT OR IGNORE e
 * WHERE NOT EXISTS): rodar a migração de novo depois de uma edição no D1 não
 * traz o texto antigo de volta.
 * ============================================================================
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import ts from 'typescript';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = path.join(ROOT, 'migrations/0012_scheme_details.sql');

const DATE = (col) => `${col} GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'`;

/** Cabeçalho e tabelas. As mesmas definições ficam copiadas em schema.sql. */
const DDL = `-- ============================================================================
-- MIGRAÇÃO 0012 — textos dos dossiês e registro de correções no D1
-- ============================================================================
-- GERADA por scripts/gen-scheme-details-seed.mjs a partir de data/schemeDetails*.ts
-- e data/corrections.ts, que deixam de existir: daqui em diante o D1 é a única
-- fonte dos textos dos dossiês, das fontes, das traduções e das correções.
--
--   scheme_details              texto em português de cada dossiê (1 linha por esquema)
--   scheme_detail_translations  inglês e espanhol; vale só se reviewed_at = o do português
--   scheme_sources              fontes do dossiê, em ordem (position 1, 2, 3…)
--   corrections                 registro público de correções (/correcoes)
--   content_history             cópia automática (gatilhos) de cada linha alterada ou apagada
--
-- O título do dossiê NÃO fica aqui: é o label do nó (nodes.label) e, em inglês e
-- espanhol, o de node_translations. A linha do tempo continua em scheme_timelines.
--
-- Rodar:
--   npx wrangler d1 execute corruption_graph_db --remote --file=./migrations/0012_scheme_details.sql
-- Pode rodar de novo: CREATE ... IF NOT EXISTS e INSERTs que não sobrescrevem
-- linhas existentes (um texto já editado no D1 não volta ao antigo).
-- ============================================================================

CREATE TABLE IF NOT EXISTS scheme_details (
    scheme_id    TEXT PRIMARY KEY REFERENCES nodes(id),
    -- Data da primeira publicação no site; opcional e nunca muda.
    published_at TEXT CHECK(published_at IS NULL OR ${DATE('published_at')}),
    -- Data da última revisão do TEXTO. Mudá-la tira do ar as traduções até que
    -- recebam a mesma data (o site mostra o português, com aviso).
    reviewed_at  TEXT NOT NULL CHECK(${DATE('reviewed_at')}),
    context      TEXT NOT NULL CHECK(trim(context) <> ''),
    mechanism    TEXT NOT NULL CHECK(trim(mechanism) <> ''),
    -- Comece pela cifra principal ("R$ 6.200.000.000 (…)"): o infográfico lê a primeira cifra.
    impact       TEXT NOT NULL CHECK(trim(impact) <> ''),
    -- Termine com a situação do caso e a data da verificação.
    legal_status TEXT NOT NULL CHECK(trim(legal_status) <> '')
);

CREATE TABLE IF NOT EXISTS scheme_detail_translations (
    scheme_id    TEXT NOT NULL REFERENCES scheme_details(scheme_id),
    lang         TEXT NOT NULL CHECK(lang IN ('en','es')),
    -- reviewed_at do português que foi traduzido.
    reviewed_at  TEXT NOT NULL CHECK(${DATE('reviewed_at')}),
    context      TEXT NOT NULL CHECK(trim(context) <> ''),
    mechanism    TEXT NOT NULL CHECK(trim(mechanism) <> ''),
    impact       TEXT NOT NULL CHECK(trim(impact) <> ''),
    legal_status TEXT NOT NULL CHECK(trim(legal_status) <> ''),
    PRIMARY KEY (scheme_id, lang)
);

CREATE TABLE IF NOT EXISTS scheme_sources (
    scheme_id TEXT NOT NULL REFERENCES scheme_details(scheme_id),
    position  INTEGER NOT NULL CHECK(position >= 1),
    title     TEXT NOT NULL CHECK(trim(title) <> ''),
    url       TEXT NOT NULL CHECK(url GLOB 'http*://*'),
    PRIMARY KEY (scheme_id, position)
);

-- Só se acrescenta (a mais recente tem a maior data; na mesma data, o maior id).
-- Para corrigir uma entrada, identifique-a por (date, scheme_id, kind), nunca pelo id.
CREATE TABLE IF NOT EXISTS corrections (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    date       TEXT NOT NULL CHECK(${DATE('date')}),
    scheme_id  TEXT REFERENCES nodes(id),
    kind       TEXT NOT NULL CHECK(kind IN ('correcao','atualizacao','direito_de_resposta')),
    summary    TEXT NOT NULL CHECK(trim(summary) <> ''),
    summary_en TEXT,
    summary_es TEXT
);
CREATE INDEX IF NOT EXISTS idx_corrections_date ON corrections(date);

-- Histórico: o que havia antes de cada UPDATE ou DELETE nas tabelas de texto.
-- Substitui o histórico do git. Para ver o texto anterior de um dossiê:
--   SELECT changed_at, op, old FROM content_history
--    WHERE tbl = 'scheme_details' AND row_key = 'esquema_x' ORDER BY id DESC;
-- Atenção: INSERT OR REPLACE apaga e reinsere SEM acionar o gatilho de DELETE.
-- Edite com UPDATE (ou INSERT ... ON CONFLICT DO UPDATE).
CREATE TABLE IF NOT EXISTS content_history (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    tbl        TEXT NOT NULL,
    row_key    TEXT NOT NULL,
    op         TEXT NOT NULL CHECK(op IN ('update','delete')),
    changed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
    old        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_content_history_row ON content_history(tbl, row_key);
${historyTriggers()}`;

/** Gatilhos AFTER UPDATE / AFTER DELETE que copiam a linha antiga (JSON) para content_history. */
function historyTriggers() {
  const tables = {
    scheme_details: { key: 'OLD.scheme_id', cols: ['scheme_id', 'published_at', 'reviewed_at', 'context', 'mechanism', 'impact', 'legal_status'] },
    scheme_detail_translations: { key: "OLD.scheme_id || '/' || OLD.lang", cols: ['scheme_id', 'lang', 'reviewed_at', 'context', 'mechanism', 'impact', 'legal_status'] },
    scheme_sources: { key: "OLD.scheme_id || '/' || OLD.position", cols: ['scheme_id', 'position', 'title', 'url'] },
    corrections: { key: 'CAST(OLD.id AS TEXT)', cols: ['id', 'date', 'scheme_id', 'kind', 'summary', 'summary_en', 'summary_es'] },
    scheme_timelines: {
      key: 'OLD.scheme_id',
      cols: ['scheme_id', 'start_date', 'start_basis', 'start_source_url', 'start_note', 'end_date', 'end_basis', 'end_source_url', 'end_note', 'exposed_date', 'exposed_basis', 'exposed_source_url', 'exposed_note'],
    },
  };
  const out = [];
  for (const [tbl, { key, cols }] of Object.entries(tables)) {
    const json = `json_object(${cols.map((c) => `'${c}', OLD.${c}`).join(', ')})`;
    for (const op of ['update', 'delete']) {
      out.push(
        `\nCREATE TRIGGER IF NOT EXISTS trg_${tbl}_history_${op} AFTER ${op.toUpperCase()} ON ${tbl}\n` +
          `BEGIN\n  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('${tbl}', ${key}, '${op}', ${json});\nEND;`
      );
    }
  }
  return out.join('\n');
}

/** Transpila os .ts de data/ para um diretório temporário e importa. */
async function loadData() {
  const dir = mkdtempSync(path.join(tmpdir(), 'scheme-details-seed-'));
  try {
    const mods = {};
    for (const name of ['schemeDetails', 'schemeDetails.en', 'schemeDetails.es', 'corrections']) {
      const src = readFileSync(path.join(ROOT, `data/${name}.ts`), 'utf8');
      const { outputText } = ts.transpileModule(src, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      });
      const file = path.join(dir, `${name}.mjs`);
      writeFileSync(file, outputText);
      mods[name] = await import(pathToFileURL(file).href);
    }
    return {
      pt: mods.schemeDetails.SCHEME_DETAILS,
      en: mods['schemeDetails.en'].SCHEME_DETAILS_EN,
      es: mods['schemeDetails.es'].SCHEME_DETAILS_ES,
      corrections: mods.corrections.CORRECTIONS,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Literal SQL: NULL ou texto entre aspas simples com '' escapado. */
const q = (v) => (v === undefined || v === null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);

const { pt, en, es, corrections } = await loadData();
const lines = [];
const push = (s) => lines.push(s);

push(DDL);
push('');
push('-- ============================================================================');
push('-- DADOS (gerados de data/schemeDetails*.ts e data/corrections.ts)');
push('-- ============================================================================');

for (const [id, d] of Object.entries(pt)) {
  push('');
  push(`-- ${id}`);
  push(
    `INSERT OR IGNORE INTO scheme_details (scheme_id, published_at, reviewed_at, context, mechanism, impact, legal_status)\n` +
      `VALUES (${[id, d.publishedAt, d.reviewedAt, d.context, d.mechanism, d.impact, d.legalStatus].map(q).join(', ')});`
  );
  for (const [lang, all] of [['en', en], ['es', es]]) {
    const t = all[id];
    if (!t) continue;
    push(
      `INSERT OR IGNORE INTO scheme_detail_translations (scheme_id, lang, reviewed_at, context, mechanism, impact, legal_status)\n` +
        `VALUES (${[id, lang, t.reviewedAt, t.context, t.mechanism, t.impact, t.legalStatus].map(q).join(', ')});`
    );
  }
  // Fontes: só se o dossiê ainda não tiver nenhuma (lista inteira ou nada).
  if (d.sources.length) {
    // VALUES com várias linhas, não UNION ALL: o D1 limita os termos de um SELECT composto.
    const rows = d.sources.map((s, i) => `(${q(id)}, ${i + 1}, ${q(s.title)}, ${q(s.url)})`).join(',\n  ');
    push(
      `INSERT INTO scheme_sources (scheme_id, position, title, url)\n` +
        `SELECT column1, column2, column3, column4 FROM (VALUES\n  ${rows})\n` +
        ` WHERE NOT EXISTS (SELECT 1 FROM scheme_sources WHERE scheme_id = ${q(id)});`
    );
  }
}

// Correções: o arquivo vai da mais recente para a mais antiga; insere ao
// contrário para que, na mesma data, o id maior seja a mais recente.
push('');
push('-- Registro de correções (da mais antiga para a mais recente).');
for (const c of [...corrections].reverse()) {
  const vals = [c.date, c.scheme, c.kind, c.summary, c.translations?.en, c.translations?.es].map(q);
  push(
    `INSERT INTO corrections (date, scheme_id, kind, summary, summary_en, summary_es)\n` +
      `SELECT ${vals.join(', ')}\n` +
      ` WHERE NOT EXISTS (SELECT 1 FROM corrections WHERE date = ${vals[0]} AND COALESCE(scheme_id, '') = COALESCE(${vals[1]}, '') AND kind = ${vals[2]} AND summary = ${vals[3]});`
  );
}
push('');

writeFileSync(OUT, lines.join('\n'));

// Relatório: o título deixa de existir no dossiê (vem de nodes.label e
// node_translations.label). Lista os títulos para comparar com o banco.
const titles = Object.keys(pt).map((id) => ({ id, pt: pt[id].title, en: en[id]?.title ?? null, es: es[id]?.title ?? null }));
writeFileSync(path.join(tmpdir(), 'scheme-details-titles.json'), JSON.stringify(titles, null, 2));
const nTr = (all) => Object.keys(all).filter((id) => pt[id]).length;
console.log(
  `migrations/0012_scheme_details.sql: ${Object.keys(pt).length} dossiês, ${nTr(en)} en, ${nTr(es)} es, ` +
    `${Object.values(pt).reduce((n, d) => n + d.sources.length, 0)} fontes, ${corrections.length} correções.`
);
const orphans = [...Object.keys(en), ...Object.keys(es)].filter((id) => !pt[id]);
if (orphans.length) console.warn(`Traduções sem dossiê em português (ignoradas): ${[...new Set(orphans)].join(', ')}`);
