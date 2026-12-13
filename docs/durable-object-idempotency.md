# Decisão técnica — controle atômico por submissão

**Status:** aprovado para implementação em homologação; ainda não implantado.
**Escopo:** AXIS V2, branch `homologacao/real-020-pipeline`.

## Decisão

Usar um **Cloudflare Durable Object por token de submissão** como autoridade do estado do processamento. O identificador do objeto será derivado do token (por exemplo, `idFromName(token)`). Requisições para o mesmo token chegam à mesma instância e são serializadas pelo Durable Object; tokens diferentes permanecem independentes.

O Google Sheets continua sendo a origem das respostas e pode receber uma aba espelho chamada `Controle de Processamento`, mas não será o mecanismo de exclusão mútua. A leitura seguida de append no Sheets não é atômica e não pode garantir exclusividade sob concorrência.

## Contrato mínimo do Durable Object

- `claim(token, metadata)`: cria o registro inicial ou retorna o estado existente; apenas uma chamada pode adquirir a reivindicação inicial.
- `transition(token, expectedStatus, nextStatus, metadata)`: alteração condicionada ao estado atual; rejeita transições concorrentes ou inválidas.
- `get(token)`: consulta o estado persistido.
- Persistir token, status, datas de criação/atualização, contador de tentativas, falha comprovadamente anterior ao envio, referência do PDF, ID Gmail e último erro.
- Não oferecer operação genérica de sobrescrita de estado.
- Não liberar automaticamente um token em `ENVIO_INICIADO`; resultado ambíguo de Gmail exige `REVISAO_MANUAL`.

## Fluxo operacional

1. A entrada identifica o token estável da submissão.
2. O pipeline consulta/reivindica o estado no Durable Object antes de processar.
3. Somente o vencedor da reivindicação segue para motor e geração do PDF.
4. Cada etapa persiste a transição usando o estado esperado; conflito interrompe a execução.
5. Antes do Gmail, persistir `ENVIO_INICIADO`.
6. Após confirmação do Gmail, persistir `ENVIADO` e o `gmailMessageId`.
7. Timeout ou falha após iniciar a chamada Gmail vai para `REVISAO_MANUAL`, nunca para retentativa automática.

## Proteção contra histórico

O pipeline também deverá exigir `PROCESSING_CUTOFF` (ISO 8601) e ignorar submissões anteriores ao marco, exceto tokens de teste explicitamente autorizados. O corte precisa ser definido e registrado antes de qualquer execução agendada.

## Implantação pendente

1. Criar o Durable Object class e binding no Worker.
2. Adicionar a migration correspondente em `worker/wrangler.toml`.
3. Testar concorrência com múltiplas requisições simultâneas para o mesmo token e tokens distintos.
4. Validar persistência após reinicialização/novo deploy.
5. Integrar o pipeline ao contrato de estados.
6. Só então avaliar o espelho na aba `Controle de Processamento`.

A criação do namespace/binding e o deploy dependem do ambiente Cloudflare e devem ser feitos/confirmados no ambiente de homologação. Não presumir que o binding exista apenas porque o código foi versionado.

## Guardrails

- Não enviar e-mails reais durante testes.
- Envio desativado por padrão.
- Não processar respostas históricas.
- Não alterar a aba de respostas A:AE.
- Não fazer merge em `main`, deploy de produção ou ativação de Gmail sem aprovação explícita.
