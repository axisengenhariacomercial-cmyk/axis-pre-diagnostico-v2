# AXIS — Pré-Diagnóstico Comercial V2

Plataforma digital de Pré-Diagnóstico Comercial AXIS. A V1 permanece intacta.

## Componentes
- frontend/: formulário web responsivo publicado no GitHub Pages.
- worker/: ponte segura Cloudflare Worker para registrar submissões no Google Sheets.
- backend/engine/: motor determinístico AXIS e testes.
- .github/workflows/: testes automatizados e publicação do frontend.
- docs/: arquitetura, mapeamento e instruções operacionais.

## Fluxo planejado
1. O respondente preenche o formulário hospedado no GitHub Pages.
2. O Cloudflare Worker valida e registra as respostas na planilha Google Sheets existente.
3. GitHub Actions consulta periodicamente novas respostas.
4. O motor determinístico calcula a maturidade e classifica os eixos.
5. A camada de Tradução Executiva da IA reescreve somente os textos de origem aprovados, sem interpretar nem alterar resultados.
6. GitHub Actions gera o PDF e aciona o envio por e-mail.

## Guardrails
- A IA atua exclusivamente como Tradução Executiva: melhora a redação, sem interpretar, inferir, recomendar ou inventar conteúdo.
- Classificações, maturidade, confiabilidade e demais resultados do motor são imutáveis e inseridos diretamente pelo sistema no relatório.
- A validação estrutural da resposta da IA não comprova fidelidade semântica; os cinco casos reais devem ser homologados por comparação antes da liberação.
- Ausência de informação não é automaticamente fragilidade.
- O motor é determinístico e separado da interpretação textual.
- Segredos Google/OpenAI/e-mail ficam em secrets, nunca no frontend ou no repositório.
- Não utilizar Google Apps Script, Vercel ou Supabase.
- Não substituir o Typeform nem publicar a versão definitiva antes dos testes ponta a ponta.

## Estado atual
- Formulário V2 migrado provisoriamente do CSV histórico.
- Motor e testes iniciais existentes.
- Worker de integração Sheets criado; ainda depende da configuração Cloudflare e da confirmação dos cabeçalhos da planilha viva.
- Frontend ainda depende da URL do Worker em frontend/config.js.
- Integração OpenAI, geração PDF, e-mail e leitura agendada ainda não implementadas.
