-- ============================================================================
-- VERIFICAÇÃO DOS DADOS — rodar depois de inserir ou corrigir um dossiê:
-- Precisa das colunas da migração 0002 (migrations/0002_review_dates_and_credits.sql).
--   npm run check:data
-- Cada consulta devolve uma linha com o nome da checagem e quantos problemas
-- achou (uma consulta por checagem: o D1 limita o número de UNION ALL). Tudo deve dar 0 (as linhas "aviso:" podem ser > 0).
-- As duas checagens de amount_kind precisam da migração 0007 (migrations/0007_amount_kind.sql);
-- num banco sem a coluna o wrangler aborta nelas e o relatório não sai.
-- As checagens de tradução precisam da migração 0003 (migrations/0003_translations.sql).
-- "tradução desatualizada" = o texto em português mudou depois de traduzido;
-- o site mostra o português nesses itens até a tradução ser regravada.
-- ============================================================================
SELECT 'nós sem nenhum vínculo' AS checagem, COUNT(*) AS problemas
  FROM nodes WHERE id NOT IN (SELECT source FROM links UNION SELECT target FROM links);
SELECT 'vínculos apontando para id inexistente' AS checagem, COUNT(*) AS problemas
  FROM links WHERE source NOT IN (SELECT id FROM nodes) OR target NOT IN (SELECT id FROM nodes);
SELECT 'ids fora do padrão a-z 0-9 _' AS checagem, COUNT(*) AS problemas
  FROM nodes WHERE id GLOB '*[^a-z0-9_]*';
SELECT 'vínculos com fonte que não é http(s)' AS checagem, COUNT(*) AS problemas
  FROM links WHERE source_url NOT LIKE 'http://%' AND source_url NOT LIKE 'https://%';
SELECT 'vínculos com texto NULL ou N/A no lugar de vazio' AS checagem, COUNT(*) AS problemas
  FROM links WHERE amount IN ('NULL', 'N/A', '') OR amount_note IN ('NULL', 'N/A', '');
SELECT 'políticos sem vínculo com esquema' AS checagem, COUNT(*) AS problemas
  FROM nodes n WHERE n.type = 'politician' AND NOT EXISTS (
    SELECT 1 FROM links l JOIN nodes s ON s.type = 'scheme' AND s.id IN (l.source, l.target)
     WHERE n.id IN (l.source, l.target));
SELECT 'vínculos repetidos (mesmo source, target, type, status e ano)' AS checagem, COUNT(*) AS problemas
  FROM (SELECT 1 FROM links GROUP BY source, target, type, status, COALESCE(year, -1) HAVING COUNT(*) > 1);
SELECT 'índice único idx_links_unique ausente (rode a migração 0005)' AS checagem, 1 - COUNT(*) AS problemas
  FROM sqlite_master WHERE type = 'index' AND name = 'idx_links_unique';
SELECT 'aviso: mesma pessoa ligada ao mesmo partido em mais de um vínculo (confira se são períodos distintos)' AS checagem, COUNT(*) AS problemas
  FROM (SELECT 1 FROM links l JOIN nodes p ON p.id = l.target AND p.type = 'party'
         JOIN nodes s ON s.id = l.source AND s.type = 'politician'
        GROUP BY l.source, l.target HAVING COUNT(*) > 1);
SELECT 'textos com quebra de linha ou espaço no meio de palavra' AS checagem, COUNT(*) AS problemas
  FROM links WHERE relation LIKE '%' || char(10) || '%' OR amount_note LIKE '%' || char(10) || '%'
                OR relation GLOB '* [çãõáéíóúâêô]*[a-z]*' AND relation GLOB '*[a-z] [çãõ]*';
SELECT 'valores (amount) fora do formato brasileiro' AS checagem, COUNT(*) AS problemas
  FROM links WHERE amount GLOB '*,[0-9][0-9][0-9]*' OR amount GLOB '*$ $*';
SELECT 'vínculos com valor sem amount_kind (migração 0007)' AS checagem, COUNT(*) AS problemas
  FROM links WHERE (amount IS NOT NULL OR amount_brl IS NOT NULL) AND amount_kind IS NULL;
SELECT 'vínculos com amount_kind mas sem valor' AS checagem, COUNT(*) AS problemas
  FROM links WHERE amount_kind IS NOT NULL AND amount IS NULL AND amount_brl IS NULL;
SELECT 'aviso: vínculos sem data de conferência (reviewed_at)' AS checagem, COUNT(*) AS problemas
  FROM links WHERE reviewed_at IS NULL;
SELECT 'aviso: fotos sem crédito (image_credit)' AS checagem, COUNT(*) AS problemas
  FROM nodes WHERE image_url IS NOT NULL AND image_url NOT IN ('', 'NULL') AND image_credit IS NULL;
SELECT 'aviso: nós sem tradução para o inglês' AS checagem, COUNT(*) AS problemas
  FROM nodes n WHERE NOT EXISTS (SELECT 1 FROM node_translations t WHERE t.node_id = n.id AND t.lang = 'en');
SELECT 'aviso: nós sem tradução para o espanhol' AS checagem, COUNT(*) AS problemas
  FROM nodes n WHERE NOT EXISTS (SELECT 1 FROM node_translations t WHERE t.node_id = n.id AND t.lang = 'es');
SELECT 'aviso: vínculos sem tradução para o inglês' AS checagem, COUNT(*) AS problemas
  FROM links l WHERE NOT EXISTS (SELECT 1 FROM link_translations t WHERE t.link_id = l.id AND t.lang = 'en');
SELECT 'aviso: vínculos sem tradução para o espanhol' AS checagem, COUNT(*) AS problemas
  FROM links l WHERE NOT EXISTS (SELECT 1 FROM link_translations t WHERE t.link_id = l.id AND t.lang = 'es');
SELECT 'aviso: traduções de nós desatualizadas (português mudou)' AS checagem, COUNT(*) AS problemas
  FROM node_translations t JOIN nodes n ON n.id = t.node_id
 WHERE t.source_text <> n.label || char(10) || COALESCE(n.summary, '');
SELECT 'aviso: traduções de vínculos desatualizadas (português mudou)' AS checagem, COUNT(*) AS problemas
  FROM link_translations t JOIN links l ON l.id = t.link_id
 WHERE t.source_text <> l.relation || char(10) || COALESCE(l.amount, '') || char(10) || COALESCE(l.amount_note, '');
SELECT 'aviso: traduções órfãs (nó ou vínculo não existe mais)' AS checagem, (
    SELECT COUNT(*) FROM node_translations WHERE node_id NOT IN (SELECT id FROM nodes)
  ) + (
    SELECT COUNT(*) FROM link_translations WHERE link_id NOT IN (SELECT id FROM links)
  ) AS problemas;

-- Linha do tempo (migração 0010). Antes dela, estas duas consultas dão "no such table".
SELECT 'esquemas sem linha do tempo (scheme_timelines)' AS checagem, COUNT(*) AS problemas
  FROM nodes n WHERE n.type = 'scheme' AND NOT EXISTS (SELECT 1 FROM scheme_timelines t WHERE t.scheme_id = n.id);
SELECT 'linhas do tempo de nó que não é esquema' AS checagem, COUNT(*) AS problemas
  FROM scheme_timelines t JOIN nodes n ON n.id = t.scheme_id WHERE n.type <> 'scheme';

-- Linha do tempo: formato e ordem (as CHECK da tabela cobrem o formato dos
-- campos; aqui, o que elas não pegam). Antes da migração 0010: "no such table".
SELECT 'linha do tempo: start depois de end (comparando mês/dia quando ambos têm)' AS checagem, COUNT(*) AS problemas
  FROM scheme_timelines
 WHERE substr(start_date, 1, 4) > substr(end_date, 1, 4)
    OR (length(start_date) = length(end_date) AND start_date > end_date);
SELECT 'linha do tempo: exposed não posterior a end' AS checagem, COUNT(*) AS problemas
  FROM scheme_timelines
 WHERE exposed_date IS NOT NULL AND (substr(exposed_date, 1, 4) < substr(end_date, 1, 4)
    OR (length(exposed_date) = length(end_date) AND exposed_date <= end_date));
SELECT 'linha do tempo: exposed com end que não é documented_end' AS checagem, COUNT(*) AS problemas
  FROM scheme_timelines WHERE exposed_date IS NOT NULL AND end_basis <> 'documented_end';

-- Dossiês (migração 0012). Antes dela, estas consultas dão "no such table".
SELECT 'aviso: esquemas sem dossiê escrito (scheme_details; a página mostra só o resumo)' AS checagem, COUNT(*) AS problemas
  FROM nodes n WHERE n.type = 'scheme' AND NOT EXISTS (SELECT 1 FROM scheme_details d WHERE d.scheme_id = n.id);
SELECT 'dossiês de nó que não é esquema' AS checagem, COUNT(*) AS problemas
  FROM scheme_details d JOIN nodes n ON n.id = d.scheme_id WHERE n.type <> 'scheme';
SELECT 'dossiês sem nenhuma fonte (scheme_sources)' AS checagem, COUNT(*) AS problemas
  FROM scheme_details d WHERE NOT EXISTS (SELECT 1 FROM scheme_sources s WHERE s.scheme_id = d.scheme_id);
SELECT 'fontes com posição fora da sequência 1..N' AS checagem, COUNT(*) AS problemas
  FROM (SELECT scheme_id FROM scheme_sources GROUP BY scheme_id HAVING MIN(position) <> 1 OR MAX(position) <> COUNT(*));
SELECT 'aviso: impact que não começa por cifra (R$ ou US$; esperado só onde não há cifra oficial)' AS checagem, COUNT(*) AS problemas
  FROM scheme_details WHERE impact NOT LIKE 'R$ %' AND impact NOT LIKE 'US$ %';
SELECT 'datas de dossiê no futuro (reviewed_at ou published_at depois de hoje)' AS checagem, COUNT(*) AS problemas
  FROM scheme_details WHERE reviewed_at > date('now') OR published_at > date('now');
SELECT 'published_at depois de reviewed_at' AS checagem, COUNT(*) AS problemas
  FROM scheme_details WHERE published_at IS NOT NULL AND published_at > reviewed_at;
SELECT 'textos de dossiê com quebra de linha' AS checagem, COUNT(*) AS problemas
  FROM scheme_details WHERE context LIKE '%' || char(10) || '%' OR mechanism LIKE '%' || char(10) || '%'
                         OR impact LIKE '%' || char(10) || '%' OR legal_status LIKE '%' || char(10) || '%';
SELECT 'aviso: dossiês sem tradução em inglês' AS checagem, COUNT(*) AS problemas
  FROM scheme_details d WHERE NOT EXISTS (SELECT 1 FROM scheme_detail_translations t WHERE t.scheme_id = d.scheme_id AND t.lang = 'en');
SELECT 'aviso: dossiês sem tradução em espanhol' AS checagem, COUNT(*) AS problemas
  FROM scheme_details d WHERE NOT EXISTS (SELECT 1 FROM scheme_detail_translations t WHERE t.scheme_id = d.scheme_id AND t.lang = 'es');
SELECT 'aviso: traduções de dossiê desatualizadas (reviewed_at diferente do português)' AS checagem, COUNT(*) AS problemas
  FROM scheme_detail_translations t JOIN scheme_details d ON d.scheme_id = t.scheme_id WHERE t.reviewed_at <> d.reviewed_at;
SELECT 'correções apontando para esquema inexistente' AS checagem, COUNT(*) AS problemas
  FROM corrections WHERE scheme_id IS NOT NULL AND scheme_id NOT IN (SELECT id FROM nodes);
SELECT 'correções com data no futuro' AS checagem, COUNT(*) AS problemas FROM corrections WHERE date > date('now');
SELECT 'aviso: correções sem tradução (summary_en ou summary_es)' AS checagem, COUNT(*) AS problemas
  FROM corrections WHERE summary_en IS NULL OR summary_es IS NULL;
SELECT 'gatilhos de histórico ausentes (rode a migração 0012)' AS checagem, 10 - COUNT(*) AS problemas
  FROM sqlite_master WHERE type = 'trigger' AND name LIKE 'trg_%_history_%';

-- Para LISTAR os itens (em vez de contar), rode à parte, trocando 'en' por 'es' se quiser:
--   SELECT n.id FROM nodes n LEFT JOIN node_translations t ON t.node_id = n.id AND t.lang = 'en'
--    WHERE t.node_id IS NULL OR t.source_text <> n.label || char(10) || COALESCE(n.summary, '');
--   SELECT l.id, l.source, l.target FROM links l LEFT JOIN link_translations t ON t.link_id = l.id AND t.lang = 'en'
--    WHERE t.link_id IS NULL
--       OR t.source_text <> l.relation || char(10) || COALESCE(l.amount, '') || char(10) || COALESCE(l.amount_note, '');

-- Presidentes (migração 0011). Antes dela, estas consultas dão "no such table".
-- Mais de um presidente "no cargo" (term_end NULL) — deve ser 0 linhas:
-- SELECT id FROM presidents WHERE term_end IS NULL AND (SELECT COUNT(*) FROM presidents WHERE term_end IS NULL) > 1;
-- Mandatos que se sobrepõem — deve ser 0 linhas:
-- SELECT a.id, b.id FROM presidents a JOIN presidents b ON a.id < b.id AND a.term_start < COALESCE(b.term_end, '9999-12-31') AND b.term_start < COALESCE(a.term_end, '9999-12-31');
