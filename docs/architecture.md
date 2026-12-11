# Arquitetura AXIS V2

## Componentes
- GitHub Pages: hospedagem estática do formulário.
- Cloudflare Worker: endpoint público controlado, valida a submissão e grava no Google Sheets com credencial server-side.
- Google Sheets: armazenamento das respostas reais e matriz de interpretação.
- GitHub Actions: testes, consulta agendada à planilha e orquestração do processamento.
- Motor determinístico AXIS: classifica os eixos e maturidade.
- API OpenAI: interpreta os resultados e redige a análise, sem recalcular classificações.
- GitHub Actions: geração do PDF e integração com serviço de e-mail.

## Fluxo
1. Respondente preenche o formulário no GitHub Pages.
2. Frontend envia payload ao Cloudflare Worker.
3. Worker valida campos, origem e cabeçalhos da planilha.
4. Worker registra a resposta na aba configurada e devolve confirmação.
5. GitHub Actions consulta periodicamente respostas ainda não processadas.
6. Motor AXIS calcula maturidade e classificações.
7. A API OpenAI recebe resultados estruturados e evidências permitidas.
8. O pipeline valida a saída da IA, gera o PDF e envia o e-mail.
9. O processamento é marcado para evitar duplicidade.

## Segurança
- Service Account Google e chaves OpenAI/e-mail ficam somente em secrets.
- Nunca expor credenciais no JavaScript do navegador.
- CORS não substitui autenticação nem proteção antiabuso; ativar Turnstile e rate limiting antes de divulgação pública.
- O endpoint interno `/internal/processing` exige `Authorization: Bearer` com `PROCESSING_CONTROL_TOKEN`; aceita somente consulta e transições de estado, nunca reivindicação de token. O segredo deve existir no Cloudflare Worker e no GitHub Actions, sem ser versionado.
- O endpoint interno não é chamado pelo navegador e não deve ser exposto no frontend.
- Worker não contém nem executa o motor, a chamada OpenAI ou envio de relatório.
- GitHub Actions consulta a planilha por agendamento; não existe gatilho nativo instantâneo de nova linha do Sheets para Actions nesta arquitetura.

## Estado / pendências
- Worker e controle autenticado de processamento implementados na branch de homologação; publicação/configuração no Cloudflare não confirmada.
- O segredo `PROCESSING_CONTROL_TOKEN` ainda precisa ser configurado no Cloudflare e no GitHub Actions antes da execução real do pipeline.
- URL do Worker ainda não configurada em frontend/config.js.
- GID e cabeçalhos devem ser confirmados na planilha viva antes da primeira gravação.
- GitHub Pages workflow será configurado nesta branch de testes.
- Leitura somente leitura do Sheets, cliente do controle durável e orquestrador motor→PDF implementados e cobertos por testes. A execução real depende dos secrets e da publicação/configuração do Worker.
- Integração OpenAI e envio de e-mail continuam desativados; nenhum workflow agendado foi criado. PDFs são preliminares e exigem revisão editorial.
- Não substituir o Typeform nem mesclar na main até validação ponta a ponta.
