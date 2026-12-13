# Runbook — Homologação ponta a ponta AXIS V2

## Objetivo
Validar o fluxo real de uma nova submissão: formulário → Worker → Google Sheets → Durable Object → pipeline → tradução executiva → PDF de três páginas → envio via Resend.

A regra operacional é processar somente submissões cujo registro no Durable Object esteja em `PENDENTE` e cujo `created_at` seja igual ou posterior a `PROCESSING_STARTS_AT`. Registros anteriores ao marco ficam fora do processamento automático. Não alterar nem reprocessar registros históricos.

## Ambiente e referências confirmadas
- Repositório: `axisengenhariacomercial-cmyk/axis-pre-diagnostico-v2`.
- PR de integração: #2, branch `integracao/main-axis-v2`, base `main`.
- Worker: `axis-pre-diagnostico-api`.
- URL do Worker: `https://axis-pre-diagnostico-api.axisengenhariacomercial.workers.dev`.
- Endpoint interno de controle: `/internal/processing` (autenticado por Bearer token).
- Durable Object: binding `SUBMISSION_LOCK`, classe `SubmissionLock`.
- Planilha: ID e GID definidos no workflow; mapeamento A:AE já conferido.
- E-mail remetente: `AXIS Engenharia Comercial <diagnostico@axisengenhariacomercial.com.br>`.
- Cópia e Reply-To: `axisengenhariacomercial@gmail.com`.
- Provedor de envio: Resend.

## Etapa 1 — conferir o corte temporal
1. Definir `PROCESSING_STARTS_AT` em UTC, no formato ISO 8601 explícito, por exemplo `2026-12-14T15:00:00Z`.
2. O marco deve representar o início autorizado da operação automática; não usar uma data retroativa.
3. O pipeline consulta o `created_at` armazenado no Durable Object para cada token, e não a data textual da planilha.
4. Só entram no processamento registros em `PENDENTE` com `created_at >= PROCESSING_STARTS_AT`.
5. Tokens em outros estados, sem registro de controle ou anteriores ao marco são ignorados.

## Etapa 2 — validar uma nova submissão controlada
1. Antes de iniciar, confirmar que o marco temporal está definido e que o CI está verde no commit que será validado.
2. Submeter uma única resposta nova pelo formulário publicado, usando um endereço de e-mail controlado pela AXIS para receber o teste.
3. Confirmar o retorno de sucesso do formulário, o token, a nova linha na planilha e o estado `PENDENTE` no Durable Object.
4. Confirmar que o `created_at` do token é posterior ou igual ao marco.
5. Não repetir a submissão em caso de timeout ou resposta incerta; consultar o token e o estado antes de qualquer nova ação.

## Etapa 3 — validar processamento e envio
1. Executar o workflow de processamento somente após confirmar que a submissão de teste é a única nova submissão elegível.
2. O workflow lê a planilha e o estado do Durable Object, aplica o corte temporal e processa somente registros elegíveis.
3. O pipeline valida a tradução executiva e o status editorial antes de gerar o PDF.
4. O fluxo esperado é `PENDENTE → PROCESSANDO → RELATORIO_GERADO → ENVIO_INICIADO → ENVIADO`.
5. O Resend envia para o e-mail informado na submissão, com cópia para `axisengenhariacomercial@gmail.com` e Reply-To nesse mesmo Gmail.
6. Conferir o identificador retornado pelo Resend, o estado final `ENVIADO`, a chegada do e-mail e o PDF anexado.
7. Conferir se uma resposta ao e-mail chega à caixa `axisengenhariacomercial@gmail.com`.

## Etapa 4 — validar PDF e conteúdo
- PDF abre corretamente e possui exatamente três páginas.
- Nome da empresa e dados apresentados correspondem à submissão de teste.
- Os três direcionamentos determinísticos, um por eixo, estão presentes.
- `operation_analysis` e `next_step` aparecem no documento.
- Conteúdo está coerente com as respostas e com o contrato de tradução validada.
- Link de WhatsApp e identidade visual estão corretos.

## Critérios de aprovação
- Uma nova submissão gera uma única linha e um único token.
- Apenas submissões `PENDENTE` criadas a partir do marco temporal são elegíveis.
- Registros anteriores ao marco não são processados nem recebem e-mail.
- Uma submissão concluída não é enviada novamente em execuções posteriores.
- O e-mail chega ao destinatário de teste com cópia, Reply-To e PDF corretos.
- O estado final é `ENVIADO`, com identificador do Resend registrado.
- Respostas ao Reply-To chegam ao Gmail institucional.

## Parada obrigatória
Interromper se houver divergência de dados, token/estado inesperado, duplicidade ambígua, PDF inconsistente, erro de autenticação ou resultado de envio não confirmado. Se o envio já tiver sido iniciado e o resultado for ambíguo, o pipeline encaminha para `REVISAO_MANUAL`; reconciliar no Resend antes de qualquer ação. Não repetir automaticamente.

## Publicação e ativação
A aprovação desta homologação não executa nem autoriza merge ou deploy. A ativação do processamento automático exige definir o marco temporal correto e autorização explícita. O workflow agendado executa a cada cinco minutos e usa o mesmo corte temporal.
