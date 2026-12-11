Verificação independente e identificadores estruturados

Dois controles que valem para o Master Prompt, o monitoramento (Radar, Rotação, Auditoria) e a descoberta. Todo texto produzido segue também a regra de menção a pessoas. Este documento não muda status de vínculo nem escreve no banco.

## 1. Verificador independente (segundo agente)

Quando: antes de entregar qualquer dossiê, SQL ou relatório com proposta de mudança de status, de nome de pessoa ou de afirmação sobre estágio processual. Sem a verificação, o item não é entregue como pronto: vira pendência.

Quem: um agente diferente do autor, de preferência de modelo igual ou mais capaz (opus). Sem ferramenta de subagentes, o próprio autor faz a passagem em um segundo momento, relendo só a tabela de evidências e as páginas, sem olhar o rascunho de argumento, e declara no topo que a verificação foi do mesmo agente.

O verificador recebe só: (a) a lista de afirmações (uma por linha: texto exato do relation, summary, legalStatus ou trecho do relatório, nos idiomas entregues); (b) para cada uma, o URL citado e o status proposto; (c) a ficha de identificação das pessoas e empresas (seção 2). Não recebe o raciocínio do autor. Começa do zero, em modo somente leitura, com o bloco de segurança dos subagentes do Master Prompt.

Para cada afirmação, abre o URL citado (não outro) e devolve: trecho literal (até 60 palavras), data da página e um veredito entre:
- sustenta: a página diz isso, com este termo de estágio (investigado, indiciado, denunciado, réu, condenado em primeira instância, condenado com trânsito em julgado, absolvido, anulado) e este escopo;
- sustenta em parte: indique o que a página não traz (data, papel, escopo, valor);
- não sustenta ou não consta: a página não diz, diz outra coisa, ou o URL não abre.

Checagens obrigatórias em cada afirmação:
1. Termo exato do estágio igual ao da fonte; na dúvida, o mais conservador quanto à culpa. Delação aparece como alegação do colaborador; anulação por vício processual não é absolvição; prescrição não é inocência nem culpa.
2. A decisão vale para quem a página nomeia (nada atribuído a quem ela não alcança) e há andamento posterior que a altere?
3. Posição da defesa presente com o mesmo peso, ou a expressão "posição da defesa não localizada".
4. Menção a pessoas: toda pessoa ou descritor que individualize tem página aberta ligando a procedimento formal ou estágio documentado; senão, deve estar como "pessoa citada por [veículo], sem procedimento formal, não nomeada". Nenhum segredo de justiça. Esquemas e vínculos citados pelo nome, nunca por id.
5. Homônimos: a mesma página traz o segundo identificador que casa com a ficha (seção 2); sem isso, o veredito é "não sustenta".
6. Datas, valores e cifras iguais à página; cifras divergentes com quem apurou cada uma.
7. Tradução (en-GB, es-ES): mesmo termo jurídico e mesmo escopo do português; nada acrescentado.

Resultado: tabela afirmação → URL → trecho → veredito. Qualquer veredito diferente de "sustenta" bloqueia a afirmação: o autor corrige (ou rebaixa o status, ou retira o nome) e o verificador confere de novo só os itens alterados. Duas rodadas sem acordo: o item vira pendência para o Paulo, com os dois trechos. O resultado da verificação (número de afirmações, quantas corrigidas, pendências) entra em uma linha do relatório e não é gravado no banco.

## 2. Identificadores estruturados contra homônimos

Regra do Master Prompt: antes de ligar um nome a procedimento, processo ou decisão, a mesma página aberta traz um segundo identificador que casa com a pessoa do nó. Para parlamentares e candidatos, as bases abertas oficiais fornecem esse segundo identificador (nome civil completo, cargo, partido, UF, legislatura). Montar a ficha de identificação antes de buscar nos tribunais evita juntar processos de homônimos (exemplo: vários homônimos de um mesmo nome nos resultados do STJ).

Ficha de identificação (uso interno da sessão, nunca no banco nem em texto publicado): nome civil completo, cargo e casa legislativa, partido, UF, legislaturas ou eleições, e o id da base. Com a ficha, a busca em tribunal usa nome completo e confere papel, origem e corréus.

Fontes verificadas em 11/12/2026 (HTTP 200 por curl nesta sessão; são sites oficiais aceitos: Câmara, Senado e TSE):

Câmara dos Deputados, API de dados abertos, JSON, sem chave:
- Busca: `https://dadosabertos.camara.leg.br/api/v2/deputados?nome=NOME&itens=20` (filtros úteis: idLegislatura, siglaUf, siglaPartido; ordenarPor=nome). Devolve id, nome parlamentar, partido, UF, legislatura.
- Detalhe: `https://dadosabertos.camara.leg.br/api/v2/deputados/{id}` traz nomeCivil e ultimoStatus (partido, UF, situação).
- Legislaturas passadas: use o filtro idLegislatura (57 é a atual; 2023 a 2027).
- Limites: o serviço dá 504 "upstream request timeout" de forma intermitente (a mesma chamada funcionou na repetição); tente até 3 vezes com pausa. A busca por nome tem o campo `nome` do parlamentar, não o civil; use o detalhe para o nome civil. Cobre só quem exerceu mandato de deputado federal.

Senado Federal, dados abertos, JSON (envie `Accept: application/json`), sem chave:
- Em exercício: `https://legis.senado.leg.br/dadosabertos/senador/lista/atual`.
- Por legislatura: `https://legis.senado.leg.br/dadosabertos/senador/lista/legislatura/{n}` (resposta grande, cerca de 270 KB; filtre localmente).
- Detalhe: `https://legis.senado.leg.br/dadosabertos/senador/{CodigoParlamentar}` traz NomeCompletoParlamentar, partido e UF.
- Limite: não há busca por nome; baixe a lista e filtre.

TSE, dados abertos (CKAN) e arquivos de candidatos:
- Catálogo: `https://dadosabertos.tse.jus.br/api/3/action/package_show?id=candidatos-ANO` lista os arquivos do ano.
- Arquivo: `https://cdn.tse.jus.br/estatistica/sead/odsele/consulta_cand/consulta_cand_ANO.zip` (cerca de 5 MB em 2022; CSV por UF e BRASIL, separador `;`, codificação latin-1). Colunas úteis: NM_CANDIDATO, NM_URNA_CANDIDATO, SG_UF, DS_CARGO, SG_PARTIDO, DS_SIT_TOT_TURNO, DT_NASCIMENTO, DS_ELEICAO. No CSV o nome vem sem acento e em maiúsculas.
- Tamanho: o arquivo de 2022 tem cerca de 5 MB e o de 2024 (municipais) cerca de 78 MB, com um CSV por UF. Baixe cada ano no máximo uma vez por execução, em diretório próprio fora do repositório, leia só o CSV da UF do caso (o arquivo BRASIL só se a UF for desconhecida) e apague tudo ao final.
- Cobre quem se candidatou (eleito ou não), o que inclui prefeitos, governadores e vereadores, que Câmara e Senado não cobrem.
- PRIVACIDADE: o CSV traz CPF, título de eleitor e data de nascimento sem máscara. Nunca copie, grave, cite nem passe a subagente CPF, título, e-mail ou data de nascimento completa; filtre só as colunas listadas acima e descarte o arquivo ao final. O ano de nascimento serve de identificador quando necessário.
- Não use `divulgacandcontas.tse.jus.br` (a API responde 403 "Access Denied" a leitores automáticos); não tente contornar.

Como usar:
1. Para cada pessoa que receberá vínculo, monte a ficha pela base que cobre o cargo (Câmara, Senado, ou TSE para outros cargos e para quem foi só candidato).
2. Mais de um registro com o mesmo nome: liste todos e resolva pelo cargo, UF e partido da fonte que liga o nome ao procedimento. Se a fonte não traz nenhum desses dados, não ligue: pendência "homônimo não resolvido".
3. Quem não está em nenhuma base (empresário, servidor, operador) não tem ficha: o segundo identificador é o do processo (número, papel, corréus) ou da empresa (CNPJ, razão social) na página da fonte.
4. As bases confirmam identidade, nunca procedimento: aparecer na lista de deputados ou de candidatos não liga ninguém a investigação.
5. Texto que nomeia a pessoa usa o nome que a fonte do procedimento usa. A ficha serve para conferir, não para acrescentar dado pessoal ao dossiê.
6. Se o host recusar (403, 504 persistente) ou a rede do ambiente bloquear, registre "ficha não montada: [motivo]" e trate o homônimo como não resolvido.

FIM DO DOCUMENTO verificacao_e_homonimos
