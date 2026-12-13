# Controle de processamento e envio — AXIS V2

## Unidade de controle
Cada submissão é identificada pelo Token (coluna AE). Um token novo representa uma nova solicitação, mesmo que CNPJ ou e-mail já tenham aparecido. CNPJ e e-mail não são chaves de bloqueio.

## Armazenamento e concorrência
O controle operacional é mantido em um Cloudflare Durable Object por token. O Durable Object serializa leitura e transições de estado. A planilha mantém sua estrutura A:AE; o pipeline usa credencial Google somente leitura e o Worker usa credencial de escrita para inserir respostas.

## Estados implementados
1. `REGISTRO_EM_ANDAMENTO`: token reivindicado antes da gravação.
2. `PENDENTE`: gravação confirmada; aguardando pipeline.
3. `PROCESSANDO`: pipeline reivindicou a submissão.
4. `RELATORIO_GERADO`: PDF gerado e validado.
5. `ENVIO_INICIADO`: chamada ao provedor de envio iniciada.
6. `ENVIADO`: envio confirmado pelo Resend.
7. `ERRO`: falha comprovadamente anterior ao envio; retentativa exige autorização explícita.
8. `REVISAO_MANUAL`: estado de segurança para resultado ambíguo; bloqueia retentativa automática.

## Regras
- A reivindicação inicial é atômica por token.
- A consulta à coluna AE é salvaguarda adicional contra duplicidade.
- Se o token já existir na planilha, a ocorrência duplicada é encaminhada para revisão e não cria nova linha.
- Se a gravação ou confirmação de estado ficar incerta, o token é bloqueado para revisão; não reenviar automaticamente.
- O pipeline ignora tokens sem registro de controle e estados diferentes de `PENDENTE`.
- O pipeline exige `PROCESSING_STARTS_AT` e compara o marco UTC com `created_at` do Durable Object. Submissões anteriores ao marco não são elegíveis.
- Apenas falha comprovadamente anterior à chamada de envio pode ir para `ERRO`; a retentativa requer autorização.
- Falha/timeout após início de envio com resultado não confirmado vai para `REVISAO_MANUAL`; reconciliar no Resend antes de qualquer ação.
- `ENVIADO` e `REVISAO_MANUAL` não são reprocessados automaticamente.

## Operação
O workflow está configurado para execução agendada a cada cinco minutos e também permite disparo manual. Ambos exigem `PROCESSING_STARTS_AT`; enquanto a variável estiver ausente, a execução encerra antes do processamento. O envio via Resend está implementado; não presumir homologação de entrega até concluir o teste controlado.
