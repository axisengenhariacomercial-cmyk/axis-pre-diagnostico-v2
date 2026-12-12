# Ponte segura — Cloudflare Worker + Google Sheets

## Papel do Worker
O Worker recebe o formulário, valida campos e cabeçalhos, reivindica um token no Durable Object e grava a resposta na planilha. A chave privada da Service Account fica exclusivamente nos Secrets do Cloudflare.

## Configuração do Worker
1. Worker: axis-pre-diagnostico-bridge.
2. Código: worker/src/index.js e módulos importados.
3. Variáveis não secretas: conforme worker/wrangler.toml.
4. Secret GOOGLE_SERVICE_ACCOUNT_JSON: JSON integral da Service Account, cadastrado diretamente no Cloudflare.
5. Secret PROCESSING_CONTROL_TOKEN: segredo forte compartilhado com o ambiente de execução do pipeline; nunca versionar.
6. Confirmar binding SUBMISSION_LOCK e aplicar a migração Durable Object declarada em worker/wrangler.toml.
7. Confirmar ALLOWED_ORIGIN e a URL HTTPS do Worker.

## Frontend
Configurar window.AXIS_API_URL em frontend/config.js somente com a URL homologada do Worker. Não apontar produção para um Worker ainda não validado.

## Controle interno
A rota /internal/processing exige Authorization: Bearer com PROCESSING_CONTROL_TOKEN. Aceita apenas consulta e transições permitidas; não aceita reivindicação de token. Não chamar pelo navegador.

## Proteção antes de divulgação pública
CORS não autentica visitantes nem impede chamadas automatizadas fora do navegador. Antes de divulgação pública, implementar validação server-side do Cloudflare Turnstile e rate limiting. Até lá, usar apenas testes controlados.

## Teste de homologação
- Confirmar aba, GID e os 31 cabeçalhos A:AE na planilha real.
- Usar submissão de teste explicitamente autorizada.
- Confirmar criação de um único registro e estado PENDENTE.
- Repetir o mesmo token e confirmar bloqueio/REVISAO_MANUAL, sem nova linha nem novo processamento.
- Executar pipeline manualmente com envio desativado.
- Validar PDF, classificação, integridade e estado RELATORIO_GERADO.
- Confirmar que registros históricos sem estado PENDENTE são ignorados.

## Limites
- Worker grava respostas; não executa motor, OpenAI ou Gmail.
- Pipeline Google usa escopo somente leitura.
- Não existe agendamento ativo.
- O mapeamento e cabeçalhos devem ser confirmados na planilha viva antes do primeiro teste.
- Nenhum envio externo é permitido nesta fase.
