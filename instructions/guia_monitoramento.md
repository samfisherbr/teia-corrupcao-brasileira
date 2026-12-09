# Guia de monitoramento por caso

Arquivo de apoio das tarefas agendadas Radar, Rotação e Auditoria (ver instructions/prompt_monitoramento.md no repositório; estado em estadoRadar.md). Uma consulta por caso, nunca juntando vários casos. "Verificação rápida" indica caso sem pendência conhecida.

Regra do dono do projeto (2026-11-25): quando o processo terminar por morte do réu ou por prescrição (extinção da punibilidade) e o status gravado ainda mostrar condenação, proponha o status `confirmed`, com a explicação no relation, e não `under_investigation`. Vale para as propostas de UPDATE do Radar, da Rotação e da Auditoria.

Regras v14 (2026-12-09, Master Prompt v14, Descoberta v2.12, monitoramento v7.4):
- Menção a pessoas: nomeie ou identifique (nome, apelido, iniciais, cargo ou descritor que individualize) só quem uma página aberta liga a procedimento formal em curso ou a estágio processual documentado. Pessoa citada sem procedimento vira "pessoa citada por [veículo], sem procedimento formal, não nomeada", nunca o nome. Os nomes da tabela abaixo são termos de busca de casos já gravados; não os copie para relatórios, e confira cada um na auditoria retroativa de menções (um nome sem procedimento formal documentado sai da tabela).
- Permanência (regra de 09/12/2026, ver <permanencia> do master_prompt): quem foi formalmente investigado, indiciado ou denunciado fica, mesmo com arquivamento, absolvição ou anulação, com o status atual; só sai ou não entra quem nunca teve procedimento formal documentado. Esquemas, vínculos e nós são citados pelo nome, nunca por id ou número.
- Segredo de justiça: não replique conteúdo sob sigilo, mesmo que um veículo o tenha divulgado; processo que passou a correr sob sigilo vira recomendação de retirada do conteúdo derivado.
- Esquema sem pessoas, mesmo de um só nó, é aceito (ato oficial público mais fatos documentados); a decisão de adicionar é do dono do projeto, caso a caso. Marque o caso "sem nomes divulgados" e busque o desfecho por nome da operação, órgão, vara e número do procedimento.

| nº | Caso | Termos de busca | Onde procurar o desfecho | Pendência herdada |
|---|---|---|---|---|
| 1 | PC Farias / Collor | "Collor" "PC Farias" | STF | verificação rápida (trânsito em julgado) |
| 2 | Anões do Orçamento | "Anões do Orçamento" "João Alves" | STF, Justiça Federal DF | verificação rápida |
| 3 | Sivam / Grampos do Planalto | "Sivam" "Júlio César Gomes dos Santos" | MPF, STJ | desfecho do inquérito no MPF não localizado |
| 4 | Compra da Reeleição | "compra de votos reeleição" "Ronivon Santiago" | STF, MPF | defesas de João Maia e Zila Bezerra |
| 5 | TRT-SP / Lalau e Luiz Estevão | "Luiz Estevão" "Nicolau dos Santos Neto" | STJ, STF, TRF-3 | situação de Estevão após 2021; execução cível |
| 6 | Grampos do BNDES | "grampos do BNDES" "Ricardo Sérgio" "Opportunity" | TRF-1, STJ | apelação da ação de improbidade (julgada improcedente em 04/03/2009) |
| 7 | Mensalão Mineiro | "mensalão mineiro" "Marcos Valério" "Clésio Andrade" "Walfrido Mares Guia" | STF, Justiça Eleitoral de MG, TJMG | desfecho após remessa de 29/06/2021; condenações de Valério, Paz e Hollerbach |
| 8 | Sudam/Sudene | "Sudam" "Jader Barbalho" "Itelvino Pisoni" "Lunus" | TRF-1, STJ | recursos dos corréus da sentença de 2013 |
| 9 | Banestado | "Banestado" "Alberto Youssef" "Dario Messer" | TRF-4, STJ | verificação rápida |
| 10 | Santo André / Celso Daniel | "Celso Daniel" "Sérgio Gomes da Silva" "Ronan Maria Pinto" | TJSP, STJ, STF | verificação rápida |
| 11 | Operação Vampiro | "Operação Vampiro" "Delúbio" "Luiz Cláudio Gomes" | Justiça Federal DF (10ª Vara), TRF-1 | sentenças da ação penal (segredo de justiça) |
| 12 | Waldomiro Diniz | "Waldomiro Diniz" "Carlinhos Cachoeira" "Gtech" | TJ-RJ, STJ | verificação rápida |
| 13 | Dólares na Cueca | "dólares na cueca" "José Adalberto Vieira" "José Guimarães" | TRF-5 | recursos das multas de 2014 e embargos infringentes |
| 14 | Mensalão (AP 470) | "mensalão" "Pedro Corrêa" "Marcos Valério" "Valdemar" | STF (execução penal) | situação de Pedro Corrêa; regime de Valério |
| 15 | Sanguessugas | "sanguessugas" "Vedoin" "Ronildo Medeiros" "Magno Malta" | TRF-1, STJ, STF | desfecho; status de improbidade |
| 16 | Navalha | "Operação Navalha" "Zuleido Veras" "Silas Rondeau" | STJ, TRF-1, TRF-5 | desfecho após 2019 (arquivamento no TRF-5, recurso do MPF ao STJ) |
| 17 | Caixa de Pandora | "Caixa de Pandora" "Arruda" "Durval Barbosa" | TJDFT, STJ, TSE | condenações de improbidade; decisão do TJDFT de out/2026 |
| 18 | Porto Seguro | "Porto Seguro" "Rosemary Noronha" "Paulo Vieira" | TRF-3, STJ | ação de improbidade de 2014 (21ª Vara Federal SP) |
| 19 | Trensalão | "trensalão" "Robson Marinho" "Siemens" "Alstom" | TJSP, TRF-3, STJ | liminar da Alstom contra a condenação do Cade |
| 20 | Lava Jato | "Lava Jato" "Eduardo Cunha" "Renato Duque" "Odebrecht" | STF, STJ, TRF-4, JF Curitiba | julgamento de Duque (destaque de Gilmar, nov/2025) |
| 21 | Zelotes | "Operação Zelotes" "CARF" "Mauro Marcondes" | TRF-1, JF DF | — |
| 22 | Greenfield | "Greenfield" "fundos de pensão" "Geddel" "Vaccari" | JF DF, TRF-1 | absolvições nas ações penais (fonte de tribunal) |
| 23 | JBS / Rocha Loures | "Rocha Loures" "JBS" "Temer" "Aécio" | STF, TRF-1, TRF-3 | sentença na ação da mala; rescisão da delação de Joesley |
| 24 | Cadeia Velha | "Cadeia Velha" "Picciani" "Albertassi" | TRF-2, TJRJ | processo na Justiça estadual desde 2022 |
| 25 | Rachadinhas / Queiroz | "rachadinha" "Flávio Bolsonaro" "Queiroz" | STJ, STF, TJRJ | possível nova investigação do MP-RJ |
| 26 | Laranjas do PSL | "laranjas PSL" "Marcelo Álvaro Antônio" "Bivar" | TJMG, TSE | arquivamento no STF (data) |
| 27 | Operação Placebo | "Operação Placebo" "Witzel" "Pastor Everaldo" "Mário Peixoto" | STJ, TRF-2, TJRJ | situação de Witzel após o fim do mandato |
| 28 | Orçamento Secreto / RP9 | "orçamento secreto" "emendas" "Valdemar" "Arthur Lira" "Dino" | STF (ADPFs 850, 851, 854, 1014; Pet 14.949), PF | Operação Transparência; acareação Lira × José Rocha |
| 29 | Bolsolão do MEC | "Milton Ribeiro" "pastores" "Arilton Moura" | STF, TRF-1, JF DF | MPF pediu retomada do inquérito (ago/2024) |
| 30 | Venire e Joias | "caso das joias" "Operação Venire" "Mauro Cid" "Bolsonaro" | STF (Moraes), PGR | pedido de arquivamento da PGR (mar/2026) sem decisão |
| 31 | Banco Master / INSS (dois nós: esquema_banco_master_inss e esquema_inss_sem_desconto) | "Banco Master" "Vorcaro" "Compliance Zero" "BRB" "Sem Desconto" "Careca do INSS" | STF (Fachin é o relator), PF, PGR, CPMI do INSS | prazo de 15 dias da PGR (decisão de 04/11/2026); delação de João Carlos Mansur (homologada em 06/11/2026) |

## Consulta processual (processos e decisões)

Procedimento completo: instructions/consulta_tribunais.md no repositório. Processos já mapeados por caso: claude/processos.md (watchlist; as tarefas só leem). Resumo das rotas testadas em 25/11/2026:
- Automatizáveis: STF (portal, pelo Firecrawl), STJ (API da consulta processual, por curl, com decisões em PDF), TRF-3 2º grau (API JSON, pelo Firecrawl), TRF-4 jurisprudência (eproc-jur, por curl, com inteiro teor), DataJud do CNJ (por curl, só por número, para todos os tribunais).
- Não automatizáveis (captcha, desafio anti-robô ou robots.txt; não contornar): consulta processual do TRF-4 (consulta.trf4.jus.br), TRF-1 (app.trf1.jus.br), TRF-3 legado e 1º grau, JFSP. Para eles: DataJud por número, tribunal superior ou imprensa aceita.
- Busca por nome no TRF-4 e no TRF-1 omite ações criminais (total ou parcialmente): em matéria penal, consulte por número.

## Páginas de listagem dos órgãos oficiais (notícias)

Testadas em 13/11/2026. Abra uma vez por execução; siga só links que a página mostra; nunca construa URL de matéria.

Legíveis por leitura direta:
- STF: https://noticias.stf.jus.br/
- PF: https://www.gov.br/pf/pt-br/assuntos/noticias
- TSE: https://www.tse.jus.br/comunicacao/noticias
- CGU: https://www.gov.br/cgu/pt-br/assuntos/noticias
- TRF2: https://www.trf2.jus.br/ (listagem: https://www.trf2.jus.br/trf2/comunicacao)
- TRF3: https://www.trf3.jus.br/ (mais notícias: https://web.trf3.jus.br/noticias/Noticiar/ExibirUltimasNoticias)
- TRF4: https://www.trf4.jus.br/trf4/controlador.php?acao=noticia_portal
- TRF5: https://www.trf5.jus.br/index.php/noticias
- Câmara: https://www.camara.leg.br/noticias

Não carregam por leitura direta (conteúdo montado por JavaScript): notícias do STJ e do MPF. Para elas, WebSearch com allowed_domains stj.jus.br ou mpf.mp.br. Os endereços antigos deste guia (stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias, mpf.mp.br/sala-de-imprensa/noticias, mpf.mp.br/o-mpf) davam 404. Isso vale só para as notícias: os processos e decisões do STJ se consultam pela API (seção acima).

Barrados para leitura automatizada (não contornar; procurar a decisão na imprensa aceita ou pelas rotas da consulta processual): portal do TRF1 (robots.txt) e TCU (página "Acesso Bloqueado").
