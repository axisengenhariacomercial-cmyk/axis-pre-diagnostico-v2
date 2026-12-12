# Controle de processamento e envio — AXIS V2

## Unidade de controle
Cada submissão é identificada pelo Token (coluna AE da aba de respostas). Um token novo representa uma nova solicitação, mesmo que CNPJ ou e-mail já tenham aparecido. CNPJ e e-mail não são chaves de bloqueio.

## Armazenamento e concorrência
O controle operacional é mantido em um Cloudflare Durable Object por token; não depende de uma aba adicional na planilha. O Durable Object serializa as operações de leitura, validação e gravação de estado.

A planilha mantém sua estrutura A:AE. O pipeline usa credencial Google com escopo somente leitura. O Worker usa a credencial de escrita para inserir respostas.

## Estados implementados
1. REGISTRO_EM_ANDAMENTO: token reivindicado antes da gravação.
2. PENDENTE: gravação confirmada; elegível ao pipeline.
3. PROCESSANDO: pipeline reivindicou a submissão.
4. RELATORIO_GERADO: PDF preliminar gerado e validado.
5. ENVIO_INICIADO: reservado para futura etapa de envio.
6. ENVIADO: reservado para confirmação futura do Gmail com ID da mensagem.
7. ERRO: falha comprovadamente anterior ao envio; retentativa exige retryApproved=true.
8. REVISAO_MANUAL: estado terminal; exige conferência humana e bloqueia retentativa automática.

## Regras
- A reivindicação inicial é atômica por token. Uma segunda requisição concorrente não inicia outra gravação.
- A consulta à coluna AE é uma salvaguarda adicional para tokens que já estejam na planilha.
- Se o token já existir na planilha, a nova ocorrência é marcada REVISAO_MANUAL e não entra na fila PENDENTE. Isso evita associar uma submissão duplicada a uma linha histórica.
- Se a gravação da planilha ou a confirmação do estado ficar incerta, o token é bloqueado para revisão; não reenviar automaticamente.
- O pipeline ignora tokens sem registro de controle e estados diferentes de PENDENTE. Assim, registros históricos anteriores à ativação não são processados por acidente.
- Apenas PROCESSANDO pode ir para ERRO, e somente com falha anterior ao envio comprovada.
- ERRO só pode voltar a PROCESSANDO com autorização explícita.
- ENVIADO e REVISAO_MANUAL são estados terminais.

## Limites atuais
- O pipeline gera somente PDF preliminar, com status DRAFT_REQUIRES_EDITORIAL_REVIEW.
- Não há integração Gmail ativa nem envio automático.
- Não há execução agendada. A primeira homologação deve ser manual e controlada.
- A publicação do Worker, a migração do Durable Object e os secrets ainda precisam ser verificados no ambiente Cloudflare.
