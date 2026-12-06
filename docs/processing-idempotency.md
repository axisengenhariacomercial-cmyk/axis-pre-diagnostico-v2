# Controle de processamento e envio — AXIS V2

## Decisão funcional

Cada submissão inédita do formulário é uma nova solicitação de pré-diagnóstico e pode gerar um novo relatório, inclusive quando o CNPJ ou e-mail já apareceu em submissões anteriores.

A unidade de processamento é a submissão, identificada pelo campo `Token` (coluna AE da aba `Respostas Reais`).

- Mesmo token: a submissão já conhecida; não criar um segundo ciclo.
- Token novo, mesmo CNPJ/e-mail: criar um novo ciclo de diagnóstico e um novo relatório.
- CNPJ e e-mail nunca serão usados como chave de bloqueio de reenvio.
- Respostas históricas existentes antes da ativação da automação não serão enviadas retroativamente. O marco inicial de ativação deverá ser registrado na configuração do pipeline.

## Preservação da planilha

Não alterar a estrutura de 31 colunas A:AE da aba `Respostas Reais`. O controle operacional ficará em uma aba separada, denominada `Controle de Processamento`, para não quebrar o Worker que grava as respostas.

Campos mínimos sugeridos para o controle:
- `token` (chave única)
- `company_name`
- `cnpj`
- `respondent_email`
- `submitted_at`
- `status`
- `attempt_count`
- `report_file_id` ou referência do artefato
- `gmail_message_id`
- `last_error`
- `created_at`
- `updated_at`

A criação da aba e seus cabeçalhos deve ser validada na planilha real antes da ativação.

## Estados do ciclo

1. `PENDENTE`: submissão nova, ainda não reivindicada.
2. `PROCESSANDO`: um único worker reivindicou o token.
3. `RELATORIO_GERADO`: PDF criado e validado.
4. `ENVIO_INICIADO`: tentativa de envio iniciada; não iniciar outra tentativa automaticamente.
5. `ENVIADO`: Gmail confirmou o envio e o identificador da mensagem foi registrado.
6. `ERRO`: falha conhecida antes do envio, passível de nova tentativa controlada.
7. `REVISAO_MANUAL`: resultado do envio incerto (por exemplo, timeout após a requisição); bloquear reenvio automático até conferência.

## Regras de idempotência e concorrência

- Verificar o token antes de qualquer processamento.
- Criar/reivindicar o registro de controle de forma atômica ou com mecanismo equivalente de exclusão mútua; duas execuções concorrentes não podem processar o mesmo token.
- Verificar novamente o token/status imediatamente antes do envio.
- Um token em `ENVIADO`, `ENVIO_INICIADO` ou `REVISAO_MANUAL` não pode ser enviado automaticamente novamente.
- Uma falha comprovadamente anterior à chamada de envio pode voltar a `PENDENTE` ou `ERRO` para nova tentativa controlada.
- Uma resposta com token novo é independente de envios anteriores do mesmo CNPJ/e-mail.
- Não tratar timeout/erro de rede após iniciar o envio como prova de que o Gmail não enviou. Encaminhar para `REVISAO_MANUAL`.
- Registrar o ID da mensagem retornado pelo Gmail sempre que disponível.

## Histórico e marco de ativação

No primeiro lançamento, registrar um `PROCESSING_CUTOFF` (data/hora ISO 8601) ou uma lista explícita de tokens elegíveis. Somente submissões posteriores ao marco, ou explicitamente autorizadas para teste, entram na fila. Isso impede que a primeira execução dispare relatórios para a base histórica.

## Segurança e operação

- Credenciais Google, tokens OAuth e chave OpenAI somente em secrets do ambiente de execução.
- Não armazenar tokens OAuth ou conteúdo de credenciais na planilha.
- Destinatário do relatório deve vir do e-mail informado na própria submissão, após validação.
- Testes iniciais devem usar destinatário de homologação e modo de envio desativado por padrão.
- Ativar envio real somente após validação ponta a ponta e aprovação explícita.

## Dependências antes da produção

1. Auditar e alinhar o motor determinístico à Matriz de Interpretação oficial.
2. Confirmar a leitura da aba `Respostas Reais` e a localização do token na planilha viva.
3. Criar e validar a aba `Controle de Processamento`.
4. Implementar reivindicação exclusiva de tokens e estados acima.
5. Implementar relatório/PDF e validar conteúdo com casos reais autorizados.
6. Configurar OAuth Gmail para `axisengenhariacomercial@gmail.com`.
7. Executar homologação sem disparos externos; depois teste controlado e aprovação de produção.

## Fora de escopo nesta etapa

- Não reenviar relatórios antigos.
- Não bloquear novas submissões da mesma empresa.
- Não alterar a aba de respostas nem o formulário para implementar o controle.
- Não publicar alterações na branch `main`.
