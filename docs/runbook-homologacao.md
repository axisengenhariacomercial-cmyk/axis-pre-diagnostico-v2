# Runbook — Homologação ponta a ponta AXIS V2

## Objetivo e limites
Validar uma submissão controlada desde o formulário até a geração de um PDF preliminar. Não publicar em produção, não mesclar a PR, não ativar OpenAI, não enviar e-mails e não processar registros históricos.

## Pré-condições técnicas
- Branch: homologacao/real-020-pipeline.
- CI verde no commit que será homologado.
- Worker de homologação publicado com código da branch.
- Binding SUBMISSION_LOCK e migração Durable Object aplicados.
- Limite por IP validado: até 10 tentativas por janela de 10 minutos; bloqueio temporário após exceder.
- Turnstile ainda não implementado; o rate limit reduz abuso simples, mas não substitui desafio anti-bot antes de exposição pública.
- Secrets no Cloudflare: GOOGLE_SERVICE_ACCOUNT_JSON e PROCESSING_CONTROL_TOKEN.
- Secrets/variáveis no executor manual: GOOGLE_SERVICE_ACCOUNT_JSON, GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SHEETS_GID, PROCESSING_CONTROL_ENDPOINT, PROCESSING_CONTROL_TOKEN.
- Conta de serviço com acesso à planilha. O pipeline usa escopo somente leitura.
- GID e cabeçalhos A:AE conferidos visualmente na aba correta.
- Diretório de artefatos restrito à homologação.

## Etapa 1 — validar Cloudflare
1. Confirmar nome e URL do Worker.
2. Conferir variáveis não secretas de worker/wrangler.toml.
3. Conferir binding Durable Object e migração aplicada.
4. Confirmar existência dos dois secrets sem copiar ou exibir seus valores.
5. Confirmar que /internal/processing rejeita chamada sem Bearer token e responde a uma consulta autenticada.
6. Não alterar rota de produção nem frontend público nesta etapa.

## Etapa 2 — validar planilha sem escrita
1. Confirmar spreadsheet e GID por interface autorizada.
2. Conferir os 31 cabeçalhos A:AE, em ordem.
3. Confirmar que a coluna AE contém tokens e que os registros históricos não têm estado PENDENTE no Durable Object.
4. Não editar, excluir ou reorganizar linhas.

## Etapa 3 — submissão de teste autorizada
1. Usar o formulário de homologação e identificar a empresa/resposta como teste.
2. Submeter uma única vez.
3. Confirmar uma linha nova, token na coluna AE e estado PENDENTE.
4. Repetir apenas se o teste exigir explicitamente validação de duplicidade; confirmar que o token existente não gera outra linha e termina em REVISAO_MANUAL.
5. Em caso de timeout ou estado incerto, parar e encaminhar para revisão manual.

## Etapa 4 — processamento sem envio
1. Executar manualmente node backend/pipeline/process-pending-submissions.js no ambiente configurado.
2. Confirmar transições PENDENTE → PROCESSANDO → RELATORIO_GERADO.
3. Confirmar que o PDF está em DRAFT_REQUIRES_EDITORIAL_REVIEW.
4. Verificar conteúdo, classificação, três páginas, assinatura PDF e nome do arquivo.
5. Confirmar que não houve chamada OpenAI nem Gmail.
6. Confirmar que linhas históricas e tokens sem estado PENDENTE foram ignorados.

## Critérios de aprovação
- Uma submissão autorizada gera exatamente uma linha.
- Um token repetido não cria outro ciclo elegível.
- Nenhum registro histórico é processado.
- O PDF corresponde à linha e ao resultado do motor.
- O estado final é RELATORIO_GERADO.
- Nenhum e-mail foi enviado.
- Logs e artefatos não contêm credenciais ou tokens secretos.

## Parada obrigatória
Interromper se houver divergência de cabeçalhos, falha de autenticação, estado inesperado, duplicidade ambígua, erro de geração, conteúdo inconsistente ou qualquer indício de envio externo. Não tentar retomar um token em REVISAO_MANUAL.

## Aprovações posteriores
A homologação bem-sucedida não autoriza merge, publicação, ativação de OpenAI, Gmail ou agendamento. Cada mudança de escopo exige aprovação explícita.
