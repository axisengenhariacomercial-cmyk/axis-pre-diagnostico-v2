# Integração — Cloudflare Worker + Google Sheets

## Papel do Worker
O Worker `axis-pre-diagnostico-api` recebe o formulário, valida campos e cabeçalhos, reivindica o token no Durable Object e grava a resposta no Google Sheets. A Service Account fica em Cloudflare Secrets.

## Configuração confirmada
1. Worker: `axis-pre-diagnostico-api`.
2. Código: `worker/src/index.js` e módulos importados.
3. Secret `GOOGLE_SERVICE_ACCOUNT_JSON`: credencial da Service Account.
4. Secret `PROCESSING_CONTROL_TOKEN`: segredo compartilhado com o pipeline.
5. Binding `SUBMISSION_LOCK`, classe `SubmissionLock`, com migração declarada em `worker/wrangler.toml`.
6. Variáveis `ALLOWED_ORIGIN`, `GOOGLE_SHEETS_SPREADSHEET_ID` e `GOOGLE_SHEETS_GID`.
7. URL: `https://axis-pre-diagnostico-api.axisengenhariacomercial.workers.dev`.

## Frontend
O frontend aponta para a URL homologada do Worker por meio de `frontend/config.js`. Não alterar a URL sem validar o ambiente de destino.

## Controle interno
A rota `/internal/processing` exige `Authorization: Bearer` com `PROCESSING_CONTROL_TOKEN`. Ela atende consulta e transições de estado permitidas; não oferece reivindicação de submissão. Não chamar pelo navegador.

## Proteção antes de divulgação pública
CORS não autentica visitantes nem impede chamadas automatizadas fora do navegador. O Worker possui rate limiting por IP; avaliar Turnstile e reforço antiabuso antes de divulgação pública ampla.

## Integração com pipeline
- A planilha existente é preservada em A:AE; o pipeline usa acesso somente leitura.
- A coluna AE contém o Token.
- Uma submissão confirmada no Sheets passa para `PENDENTE` no Durable Object.
- O pipeline consulta estado e corte temporal antes de processar.
- O envio de relatórios é realizado pelo pipeline via Resend, não pelo Worker.

## Homologação
- O mapeamento A:AE e os cabeçalhos foram conferidos no ambiente real.
- Usar uma única submissão nova e controlada após definição autorizada do marco temporal.
- Confirmar token, linha, estado `PENDENTE` e `created_at`.
- Em timeout ou resposta incerta, consultar o token antes de repetir; não reenviar cegamente.
- Validar PDF e envio via Resend conforme `docs/runbook-homologacao.md`.

## Limites
A autenticação do domínio remetente no Resend não comprova, por si só, entrega de e-mail nem roteamento de mensagens recebidas. A homologação deve confirmar entrega, cópia, Reply-To e recebimento de resposta no Gmail institucional.
