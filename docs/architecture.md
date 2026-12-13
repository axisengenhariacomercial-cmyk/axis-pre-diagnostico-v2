# Arquitetura AXIS V2

## Componentes
- GitHub Pages: formulário estático.
- Cloudflare Worker: valida submissões e grava respostas no Google Sheets.
- Cloudflare Durable Object: controle durável e serializado do ciclo por token.
- Google Sheets: respostas originais, preservadas no intervalo A:AE.
- GitHub Actions: testes automatizados; o processamento real ainda depende de execução manual/configuração operacional.
- Motor determinístico AXIS: classifica eixos e maturidade conforme a matriz oficial.
- Gerador de PDF: produz relatório preliminar para revisão editorial.

## Fluxo implementado
1. Respondente envia o formulário ao Worker.
2. Worker valida origem, campos e cabeçalhos.
3. Worker reivindica atomicamente o token no Durable Object.
4. Worker verifica a coluna Token como salvaguarda adicional e grava a linha na planilha.
5. Após confirmar a gravação, o Durable Object passa o token para PENDENTE.
6. O pipeline lê a planilha em modo somente leitura e consulta o estado do token.
7. Somente tokens PENDENTE avançam para PROCESSANDO.
8. O motor classifica a submissão e o gerador cria um PDF preliminar.
9. O estado passa para RELATORIO_GERADO. O PDF permanece DRAFT_REQUIRES_EDITORIAL_REVIEW.

## Estados e proteção
- REGISTRO_EM_ANDAMENTO: token reivindicado; gravação ainda não confirmada.
- PENDENTE: linha gravada e elegível ao processamento.
- PROCESSANDO: execução exclusiva do pipeline.
- RELATORIO_GERADO: PDF preliminar validado.
- ENVIO_INICIADO / ENVIADO: estados previstos para uma futura integração Gmail, ainda não ativada.
- ERRO: falha comprovadamente anterior ao envio; retentativa exige autorização explícita.
- REVISAO_MANUAL: estado terminal para situações ambíguas, duplicidade detectada ou necessidade de conferência.
- O Durable Object serializa as transições por token. A coluna Token na planilha é uma segunda salvaguarda, não substitui o controle atômico.

## Segurança
- Service Account e PROCESSING_CONTROL_TOKEN ficam em secrets, nunca no repositório ou frontend.
- O endpoint interno /internal/processing exige Bearer token e permite apenas get/transition; não permite claim.
- A chave Google usada pelo pipeline tem escopo somente leitura. O Worker usa escopo de escrita para registrar submissões.
- CORS não substitui autenticação nem proteção antiabuso. Turnstile e rate limiting ainda são necessários antes da divulgação pública.
- O processamento não deve ler ou processar registros históricos sem controle PENDENTE. Tokens desconhecidos são ignorados.

## Situação operacional
- Código do Worker, Durable Object, endpoint interno, cliente Google Sheets read-only, cliente de controle e orquestrador motor→PDF implementados e testados na branch de homologação.
- Publicação do Worker, migração do Durable Object e configuração dos secrets no Cloudflare não foram confirmadas.
- PROCESSING_CONTROL_TOKEN e credenciais Google do pipeline precisam ser configurados nos ambientes apropriados antes do teste real.
- Não existe workflow agendado ou disparo automático ativo.
- OpenAI e Gmail permanecem desativados. Nenhum relatório é enviado.
- A PR permanece em rascunho; não mesclar em main nem publicar em produção sem aprovação explícita.
