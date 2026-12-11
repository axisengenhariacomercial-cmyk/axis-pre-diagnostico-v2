# Ponte segura — Cloudflare Worker + Google Sheets

## Papel do Worker
O Worker recebe a submissão do formulário estático, valida os campos, autentica-se no Google Sheets com uma Service Account e grava a resposta na aba configurada. A chave privada fica exclusivamente nos Secrets do Cloudflare, nunca no navegador ou no GitHub.

## 1. Preparar o Google Cloud
1. Ative a Google Sheets API em um projeto Google Cloud.
2. Crie uma Service Account e gere uma chave JSON.
3. Compartilhe a planilha AXIS com o e-mail client_email da Service Account como Editor.
4. Guarde o JSON em local seguro. Não faça commit dele nem o envie pelo chat.

## 2. Criar o Worker
1. No Cloudflare, crie um Worker chamado axis-pre-diagnostico-bridge.
2. Publique o conteúdo de worker/src/index.js.
3. Configure as variáveis não secretas conforme worker/wrangler.toml.
4. Cadastre GOOGLE_SERVICE_ACCOUNT_JSON como Secret, colando o JSON integral da Service Account.
5. Ajuste ALLOWED_ORIGIN para a URL real do GitHub Pages.
6. Copie a URL HTTPS do Worker.

## 3. Configurar o frontend
Edite frontend/config.js e defina window.AXIS_API_URL como a URL completa do Worker, sem barra final. O frontend chamará /submissions nessa origem.

## 4. Proteção antes da divulgação pública
CORS restringe origens de navegador, mas não autentica visitantes nem impede chamadas automatizadas fora do navegador. Antes de divulgar o formulário publicamente, habilite Cloudflare Turnstile e validação server-side do token, além de regras de rate limiting. A versão inicial deve ser usada apenas em testes controlados.

## 5. Teste controlado
- Confirmar a aba pelo GID e conferir os 31 cabeçalhos exatos.
- Enviar uma resposta identificada como teste.
- Verificar se a nova linha foi acrescentada sem alterar registros anteriores.
- Reenviar a mesma submissão e conferir que o Token evita duplicação.
- Testar origem não autorizada, payload inválido e falha de autenticação.

## Observações
- O Worker apenas recebe e grava a submissão. Ele não executa o motor, não chama a OpenAI e não envia relatórios.
- O GitHub Actions fará a leitura periódica da planilha e o processamento posterior. Não há gatilho instantâneo nativo entre uma nova linha no Sheets e o GitHub Actions nesta arquitetura.
- O mapeamento de cabeçalhos foi inferido do export histórico e precisa ser confirmado na planilha viva antes do primeiro teste de escrita.
## Limitação conhecida — idempotência concorrente

A versão atual consulta a coluna Token e, em seguida, faz append em duas chamadas distintas ao Google Sheets. Isso evita duplicações em reenvios sequenciais comuns, mas **não é uma operação atômica**: duas requisições simultâneas com o mesmo token podem passar pela consulta antes de qualquer append. Portanto, essa proteção não é suficiente para produção sob concorrência. Antes da divulgação pública, implementar exclusão mútua/registro único no servidor (por exemplo, Cloudflare Durable Object ou outro armazenamento com operação condicional atômica) e cobrir o cenário com teste concorrente. Não considerar CORS ou a checagem atual de token como garantia de idempotência forte.
