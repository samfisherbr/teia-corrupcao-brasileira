-- ============================================================================
-- SCHEMA DO CLOUDFLARE D1 — Teia da Corrupção
-- ============================================================================
-- Criar o banco do zero:
--   1. npx wrangler d1 create corruption_graph_db
--   2. ligue o banco ao projeto com o binding DB: o wrangler.toml já faz isso;
--      se criou um banco novo, troque o database_id lá pelo id que o passo 1 mostrar
--   3. npx wrangler d1 execute corruption_graph_db --remote --file=./schema.sql
--   4. rode os INSERTs da Fase 2 de cada dossiê aprovado (nodes antes de links)
--
-- Pode rodar este arquivo de novo sem risco: tudo usa IF NOT EXISTS.
--
-- Banco criado ANTES de 12/11/2026? As colunas image_credit, image_source_url
-- e reviewed_at não existem nele (IF NOT EXISTS não altera tabela existente):
-- rode uma vez migrations/0002_review_dates_and_credits.sql.
--
-- Banco criado ANTES de 13/11/2026? Faltam as tabelas de tradução
-- (node_translations, link_translations): rode este arquivo de novo ou
-- migrations/0003_translations.sql — os dois criam as tabelas se não existirem.
--
-- Banco criado ANTES de 22/11/2026? Falta a coluna links.amount_kind: rode uma
-- vez migrations/0007_amount_kind.sql.
--
-- Banco sem a tabela scheme_timelines (anterior à migração 0010)? Rode
-- migrations/0010_scheme_timelines.sql (cria a tabela e preenche os esquemas).
--
-- Banco sem a tabela presidents (anterior à migração 0011)? Rode
-- migrations/0011_presidents.sql. Sem ela o site usa a lista de reserva em
-- lib/infographics.ts.
--
-- Banco sem as tabelas dos dossiês (scheme_details, scheme_detail_translations,
-- scheme_sources, corrections, content_history — anteriores à migração 0012)?
-- Rode migrations/0012_scheme_details.sql (cria as tabelas e os gatilhos e
-- preenche os 36 dossiês e as correções de até 30/11/2026).
--
-- Fonte da verdade do formato dos dados. Se mudar algo aqui, mude também em
-- nos master prompts (bloco <schema>, mantidos fora do repositório), em types/graph.ts e em
-- lib/graphConfig.ts (cores/rótulos de status).
-- ============================================================================

-- Entidades do grafo (círculos).
CREATE TABLE IF NOT EXISTS nodes (
    id         TEXT PRIMARY KEY,
    label      TEXT NOT NULL,
    type       TEXT NOT NULL CHECK(type IN ('politician','party','scheme','company','operator')),
    party      TEXT,
    image_url  TEXT,
    summary    TEXT NOT NULL,
    -- Crédito da foto (autor + licença) e página de origem. Obrigatórios, na
    -- prática, para fotos sob licença Creative Commons (ex.: Wikimedia Commons).
    image_credit     TEXT,
    image_source_url TEXT
);

-- Vínculos entre entidades (linhas).
CREATE TABLE IF NOT EXISTS links (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    source      TEXT NOT NULL,
    target      TEXT NOT NULL,
    relation    TEXT NOT NULL,
    type        TEXT NOT NULL CHECK(type IN ('transaction','contract','process')),
    status      TEXT NOT NULL CHECK(status IN (
                    'confirmed',
                    'under_investigation',
                    'convicted_appealing',
                    'convicted_final',
                    'annulled',
                    'acquitted'
                )),
    amount      TEXT,
    amount_brl  INTEGER,
    amount_note TEXT,
    -- Natureza do valor; obrigatória quando há amount/amount_brl, NULL quando não há.
    --   bribe: propina/vantagem indevida · damage: prejuízo ou desvio estimado ·
    --   illicit_flow: dinheiro movimentado/lavado/remetido, caixa dois ·
    --   contract: valor de contrato/financiamento/verba (não é o desviado) ·
    --   recovery: acordo, multa, ressarcimento, bloqueio, apreensão · other
    amount_kind TEXT CHECK(amount_kind IS NULL OR amount_kind IN (
                    'bribe','damage','illicit_flow','contract','recovery','other')),
    year        INTEGER,
    source_url  TEXT NOT NULL,
    -- Data (AAAA-MM-DD) em que o status deste vínculo foi conferido pela
    -- última vez. Atualize junto com o status.
    reviewed_at TEXT,
    FOREIGN KEY(source) REFERENCES nodes(id),
    FOREIGN KEY(target) REFERENCES nodes(id)
);

-- Torna `INSERT OR IGNORE INTO links` idempotente: rodar o mesmo dossiê duas
-- vezes não duplica vínculos. COALESCE porque o SQLite trata NULLs como
-- diferentes entre si dentro de um índice único. O status faz parte da chave
-- porque a história processual de uma pessoa num caso é gravada em vínculos
-- separados, e dois estágios podem cair no mesmo ano (investigado e absolvido).
-- Banco que já existia sem este índice (o de produção, até a migração 0005):
-- ver migrations/0005_dedupe_links_and_unique_index.sql, que remove as cópias
-- antes de criá-lo. Sem o índice, INSERT OR IGNORE NÃO ignora nada.
CREATE UNIQUE INDEX IF NOT EXISTS idx_links_unique
    ON links(source, target, type, status, COALESCE(year, -1));

-- CONVENÇÃO: migrações e seeds identificam vínculos pela chave natural acima
-- (source, target, type, status, COALESCE(year, -1)), nunca pelo id autoincremento,
-- que só vale no banco onde nasceu (ver migrations/README.md). O CI reprova o contrário.

-- Índices de apoio (não fazem parte do prompt; só aceleram consultas por ponta).
CREATE INDEX IF NOT EXISTS idx_links_source ON links(source);
CREATE INDEX IF NOT EXISTS idx_links_target ON links(target);

-- Traduções (inglês e espanhol) dos textos de nodes e links. O português fica
-- nas tabelas acima; aqui, só os textos traduzidos. Explicação completa e
-- exemplos de INSERT em migrations/0003_translations.sql.
CREATE TABLE IF NOT EXISTS node_translations (
    node_id     TEXT NOT NULL,
    lang        TEXT NOT NULL CHECK(lang IN ('en','es')),
    label       TEXT,
    summary     TEXT,
    source_text TEXT NOT NULL,
    PRIMARY KEY (node_id, lang)
);

CREATE TABLE IF NOT EXISTS link_translations (
    link_id     INTEGER NOT NULL,
    lang        TEXT NOT NULL CHECK(lang IN ('en','es')),
    relation    TEXT,
    amount      TEXT,
    amount_note TEXT,
    source_text TEXT NOT NULL,
    PRIMARY KEY (link_id, lang)
);

-- Linha do tempo de cada esquema: quando começou e quando parou (ou foi
-- descoberto). Uma linha por nó `scheme`. É a única cópia (não há mais campo
-- `timeline` em arquivo TypeScript). `npm run check:data` confere a ordem.
-- Âncoras: start.basis = documented_start (a fonte diz), first_known_act (ato
-- ilícito mais antigo datado) ou enabling_act (nomeação, contrato ou norma que
-- o tornou possível, quando nenhuma fonte data o primeiro ato). Sem fim
-- documentado, end = o PRIMEIRO ATO OFICIAL PÚBLICO (operação/prisão/inquérito
-- público, CPI instalada, órgão de controle, decisão judicial); reportagem
-- sozinha e inquérito sigiloso não contam (cite-o em *_note). exposed só existe
-- se o esquema parou antes de ser descoberto.
-- Datas 'AAAA', 'AAAA-MM' ou 'AAAA-MM-DD' (a precisão que a fonte permite).
--   start_*   quando o esquema começou a operar
--   end_*     quando a atividade parou; sem data documentada, o primeiro ato
--             oficial público (operação, CPI, órgão de controle, decisão)
--   exposed_* opcional: primeiro ato oficial, quando veio DEPOIS do fim
-- *_note é justificativa interna em português (não aparece no site).
CREATE TABLE IF NOT EXISTS scheme_timelines (
    scheme_id          TEXT PRIMARY KEY REFERENCES nodes(id),
    start_date         TEXT NOT NULL CHECK(start_date GLOB '[0-9][0-9][0-9][0-9]'
                                        OR start_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]'
                                        OR start_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
    start_basis        TEXT NOT NULL CHECK(start_basis IN ('documented_start','first_known_act','enabling_act')),
    start_source_url   TEXT NOT NULL CHECK(start_source_url GLOB 'http*://*'),
    start_note         TEXT,
    end_date           TEXT NOT NULL CHECK(end_date GLOB '[0-9][0-9][0-9][0-9]'
                                        OR end_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]'
                                        OR end_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
    end_basis          TEXT NOT NULL CHECK(end_basis IN ('documented_end','police_investigation','parliamentary_inquiry','oversight','court_ruling')),
    end_source_url     TEXT NOT NULL CHECK(end_source_url GLOB 'http*://*'),
    end_note           TEXT,
    exposed_date       TEXT CHECK(exposed_date IS NULL
                                  OR exposed_date GLOB '[0-9][0-9][0-9][0-9]'
                                  OR exposed_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]'
                                  OR exposed_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
    exposed_basis      TEXT CHECK(exposed_basis IS NULL OR exposed_basis IN ('police_investigation','parliamentary_inquiry','oversight','court_ruling')),
    exposed_source_url TEXT CHECK(exposed_source_url IS NULL OR exposed_source_url GLOB 'http*://*'),
    exposed_note       TEXT,
    -- Ordem pelo ano (datas de precisões diferentes no mesmo ano: o
    -- npm run check:data confere o resto).
    CHECK(substr(start_date, 1, 4) <= substr(end_date, 1, 4)),
    CHECK(exposed_date IS NULL OR substr(exposed_date, 1, 4) >= substr(end_date, 1, 4)),
    -- O trio exposed_* vem completo ou não vem.
    CHECK((exposed_date IS NULL) = (exposed_basis IS NULL) AND (exposed_date IS NULL) = (exposed_source_url IS NULL))
);

-- Presidentes da República (faixa do gráfico de linha do tempo). Ver migrations/0011_presidents.sql.
CREATE TABLE IF NOT EXISTS presidents (
    id         TEXT PRIMARY KEY CHECK(id GLOB '[a-z0-9_]*'),
    name       TEXT NOT NULL,
    -- Sigla do partido na posse (texto livre; não é chave para a tabela nodes).
    party      TEXT NOT NULL,
    term_start TEXT NOT NULL CHECK(term_start GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
    -- NULL = ainda no cargo.
    term_end   TEXT CHECK(term_end IS NULL OR term_end GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
    CHECK(term_end IS NULL OR term_end >= term_start)
);

-- Textos dos dossiês, fontes, traduções e registro de correções: a ÚNICA fonte
-- (antes ficavam em data/schemeDetails*.ts e data/corrections.ts). Regras de
-- conteúdo no cabeçalho de migrations/0012_scheme_details.sql. Os gatilhos de
-- histórico precisam da tabela scheme_timelines, criada acima.
CREATE TABLE IF NOT EXISTS scheme_details (
    scheme_id    TEXT PRIMARY KEY REFERENCES nodes(id),
    -- Data da primeira publicação no site; opcional e nunca muda.
    published_at TEXT CHECK(published_at IS NULL OR published_at GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
    -- Data da última revisão do TEXTO. Mudá-la tira do ar as traduções até que
    -- recebam a mesma data (o site mostra o português, com aviso).
    reviewed_at  TEXT NOT NULL CHECK(reviewed_at GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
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
    reviewed_at  TEXT NOT NULL CHECK(reviewed_at GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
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
    date       TEXT NOT NULL CHECK(date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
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

CREATE TRIGGER IF NOT EXISTS trg_scheme_details_history_update AFTER UPDATE ON scheme_details
BEGIN
  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('scheme_details', OLD.scheme_id, 'update', json_object('scheme_id', OLD.scheme_id, 'published_at', OLD.published_at, 'reviewed_at', OLD.reviewed_at, 'context', OLD.context, 'mechanism', OLD.mechanism, 'impact', OLD.impact, 'legal_status', OLD.legal_status));
END;

CREATE TRIGGER IF NOT EXISTS trg_scheme_details_history_delete AFTER DELETE ON scheme_details
BEGIN
  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('scheme_details', OLD.scheme_id, 'delete', json_object('scheme_id', OLD.scheme_id, 'published_at', OLD.published_at, 'reviewed_at', OLD.reviewed_at, 'context', OLD.context, 'mechanism', OLD.mechanism, 'impact', OLD.impact, 'legal_status', OLD.legal_status));
END;

CREATE TRIGGER IF NOT EXISTS trg_scheme_detail_translations_history_update AFTER UPDATE ON scheme_detail_translations
BEGIN
  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('scheme_detail_translations', OLD.scheme_id || '/' || OLD.lang, 'update', json_object('scheme_id', OLD.scheme_id, 'lang', OLD.lang, 'reviewed_at', OLD.reviewed_at, 'context', OLD.context, 'mechanism', OLD.mechanism, 'impact', OLD.impact, 'legal_status', OLD.legal_status));
END;

CREATE TRIGGER IF NOT EXISTS trg_scheme_detail_translations_history_delete AFTER DELETE ON scheme_detail_translations
BEGIN
  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('scheme_detail_translations', OLD.scheme_id || '/' || OLD.lang, 'delete', json_object('scheme_id', OLD.scheme_id, 'lang', OLD.lang, 'reviewed_at', OLD.reviewed_at, 'context', OLD.context, 'mechanism', OLD.mechanism, 'impact', OLD.impact, 'legal_status', OLD.legal_status));
END;

CREATE TRIGGER IF NOT EXISTS trg_scheme_sources_history_update AFTER UPDATE ON scheme_sources
BEGIN
  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('scheme_sources', OLD.scheme_id || '/' || OLD.position, 'update', json_object('scheme_id', OLD.scheme_id, 'position', OLD.position, 'title', OLD.title, 'url', OLD.url));
END;

CREATE TRIGGER IF NOT EXISTS trg_scheme_sources_history_delete AFTER DELETE ON scheme_sources
BEGIN
  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('scheme_sources', OLD.scheme_id || '/' || OLD.position, 'delete', json_object('scheme_id', OLD.scheme_id, 'position', OLD.position, 'title', OLD.title, 'url', OLD.url));
END;

CREATE TRIGGER IF NOT EXISTS trg_corrections_history_update AFTER UPDATE ON corrections
BEGIN
  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('corrections', CAST(OLD.id AS TEXT), 'update', json_object('id', OLD.id, 'date', OLD.date, 'scheme_id', OLD.scheme_id, 'kind', OLD.kind, 'summary', OLD.summary, 'summary_en', OLD.summary_en, 'summary_es', OLD.summary_es));
END;

CREATE TRIGGER IF NOT EXISTS trg_corrections_history_delete AFTER DELETE ON corrections
BEGIN
  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('corrections', CAST(OLD.id AS TEXT), 'delete', json_object('id', OLD.id, 'date', OLD.date, 'scheme_id', OLD.scheme_id, 'kind', OLD.kind, 'summary', OLD.summary, 'summary_en', OLD.summary_en, 'summary_es', OLD.summary_es));
END;

CREATE TRIGGER IF NOT EXISTS trg_scheme_timelines_history_update AFTER UPDATE ON scheme_timelines
BEGIN
  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('scheme_timelines', OLD.scheme_id, 'update', json_object('scheme_id', OLD.scheme_id, 'start_date', OLD.start_date, 'start_basis', OLD.start_basis, 'start_source_url', OLD.start_source_url, 'start_note', OLD.start_note, 'end_date', OLD.end_date, 'end_basis', OLD.end_basis, 'end_source_url', OLD.end_source_url, 'end_note', OLD.end_note, 'exposed_date', OLD.exposed_date, 'exposed_basis', OLD.exposed_basis, 'exposed_source_url', OLD.exposed_source_url, 'exposed_note', OLD.exposed_note));
END;

CREATE TRIGGER IF NOT EXISTS trg_scheme_timelines_history_delete AFTER DELETE ON scheme_timelines
BEGIN
  INSERT INTO content_history (tbl, row_key, op, old) VALUES ('scheme_timelines', OLD.scheme_id, 'delete', json_object('scheme_id', OLD.scheme_id, 'start_date', OLD.start_date, 'start_basis', OLD.start_basis, 'start_source_url', OLD.start_source_url, 'start_note', OLD.start_note, 'end_date', OLD.end_date, 'end_basis', OLD.end_basis, 'end_source_url', OLD.end_source_url, 'end_note', OLD.end_note, 'exposed_date', OLD.exposed_date, 'exposed_basis', OLD.exposed_basis, 'exposed_source_url', OLD.exposed_source_url, 'exposed_note', OLD.exposed_note));
END;

-- ============================================================================
-- CONSULTAS DE VERIFICAÇÃO (rodar manualmente, ex.: após inserir um dossiê)
-- ============================================================================

-- Regra de ouro — nós sem nenhum vínculo (devem ser 0):
-- SELECT id FROM nodes WHERE id NOT IN (SELECT source FROM links UNION SELECT target FROM links);

-- Referências fantasma — links apontando para ids inexistentes (devem ser 0):
-- SELECT * FROM links WHERE source NOT IN (SELECT id FROM nodes) OR target NOT IN (SELECT id FROM nodes);

-- Políticos sem vínculo com partido ou sem vínculo com esquema:
-- SELECT n.id FROM nodes n WHERE n.type = 'politician' AND (
--   NOT EXISTS (SELECT 1 FROM links l JOIN nodes p ON p.id IN (l.source, l.target) AND p.type = 'party'
--               WHERE n.id IN (l.source, l.target))
--   OR NOT EXISTS (SELECT 1 FROM links l JOIN nodes s ON s.id IN (l.source, l.target) AND s.type = 'scheme'
--               WHERE n.id IN (l.source, l.target)));

-- Ids fora do padrão ^[a-z0-9_]+$ (acentos, espaços, hífen, maiúsculas):
-- SELECT id FROM nodes WHERE id GLOB '*[^a-z0-9_]*';
