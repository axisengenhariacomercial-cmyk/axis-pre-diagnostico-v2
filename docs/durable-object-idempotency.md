# Decisão técnica — controle atômico por submissão

**Status:** implementado no Worker e integrado ao pipeline AXIS V2.  
**Escopo:** branch `integracao/main-axis-v2`, PR #2.

## Decisão
Usar um Cloudflare Durable Object por token de submissão como autoridade do estado do processamento. O identificador do objeto é derivado do token. Requisições para o mesmo token são serializadas; tokens diferentes permanecem independentes.

O Google Sheets permanece como origem das respostas em A:AE. Não é usado como mecanismo de exclusão mútua.

## Contrato implementado
- Reivindicação atômica do token na entrada do formulário.
- Consulta do estado por token.
- Transições condicionadas ao estado esperado.
- Persistência de status e datas de criação/atualização.
- Endpoint interno autenticado para consulta e transições do pipeline.

## Fluxo
1. O Worker recebe a submissão e reivindica o token.
2. Grava a linha na planilha.
3. Após confirmação da gravação, marca o token como `PENDENTE`.
4. O pipeline consulta o estado antes de processar.
5. Antes do envio, persiste `ENVIO_INICIADO`; após confirmação do Resend, persiste `ENVIADO`.
6. Resultado ambíguo após iniciar envio é encaminhado para `REVISAO_MANUAL`, sem retentativa automática.

## Proteção contra histórico
O pipeline exige `PROCESSING_STARTS_AT` em ISO 8601 com fuso explícito. Compara o marco com `created_at` persistido no Durable Object. Somente tokens `PENDENTE` criados no marco ou depois dele são elegíveis. Registros históricos anteriores ao marco não são processados.

## Guardrails
- Não alterar a aba de respostas A:AE.
- Não processar submissões anteriores ao marco temporal.
- Não repetir envio de resultado ambíguo; reconciliar com o Resend e encaminhar para revisão.
- Não fazer merge em `main`, deploy ou ativação operacional sem aprovação explícita.
