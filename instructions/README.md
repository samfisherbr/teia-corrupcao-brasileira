# Instruções das tarefas agendadas

- `guia_monitoramento.md`: cópia do guia de monitoramento por caso (as tarefas leem a cópia dos arquivos do projeto; mantenha as duas iguais).
- `politica_correcao_e_remocao.md`: procedimento de retificação, direito de resposta e remoção (rascunho, com placeholders).
- `fontes_datadas.md`: busca com filtro de data (tbs), feeds RSS e listagens oficiais confirmados, e formato do arquivo de páginas lidas (claude/arquivoLeituras_AAAA-MM.md, na pasta privada do projeto, nunca no repositório). Lido por Radar, Rotação, Auditoria e Discovery.
- `prompt_monitoramento.md`: Radar, Rotação e Auditoria. `prompt_descoberta.md`: Discovery.
- `verificacao_e_homonimos.md`: protocolo do verificador independente (segundo agente) e fichas de identificação por APIs oficiais da Câmara, do Senado e do TSE, contra homônimos.
- Estas cópias são as autorizadas. As tarefas leem a versão da branch `main` pelo URL raw.
- Altere só por pull request; cada arquivo começa com seu título e termina com `FIM DO DOCUMENTO <nome>`, sem número de versão.
- Não ponha aqui segredos, limites de créditos nem plano de ferramentas pagas: isso fica no prompt privado de cada tarefa.
- `master_prompt.md`: corpo completo do Master Prompt, lido pelo projeto a cada caso. Contém a conta e o id do banco D1 (identificadores, sem credenciais); o repositório é público. A instrução curta colada nas configurações do projeto manda ler este arquivo e conferir a versão (primeira linha) e a última linha `FIM DO DOCUMENTO master_prompt v...`.

## Manutenção dos prompts

- Se uma saída de Radar, Rotação, Auditoria ou Descoberta parecer rasa, suba o esforço do modelo (e use Opus) antes de acrescentar regra ao prompt. Regra nova só com data, motivo e caso que a originou.
- Antes de podar ou consolidar qualquer checagem (por exemplo a releitura de vínculo não confirmado no Master Prompt), rode o Radar em 3 a 5 casos já resolvidos, com um erro plantado (homônimo ou estágio errado) que o verificador deve derrubar, e compare achados e custo antes e depois. Sem o erro plantado, o teste não mostra se a remoção é segura.
- Regras de culpa, menção a pessoas, aprovação e escrita no banco não entram em poda por custo.
- Relatório da auditoria de prompts de 12/12/2026: arquivo da pasta de projeto auditoria/prompt_audit_2026-12-12.md.
