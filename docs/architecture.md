# Arquitetura AXIS V2

## Componentes
- GitHub Pages: formulário estático.
- Cloudflare Worker `axis-pre-diagnostico-api`: valida submissões, reivindica tokens e grava respostas no Google Sheets.
- Cloudflare Durable Object `SubmissionLock`: estado durável e serializado por token.
- Google Sheets: respostas originais preservadas em A:AE.
- GitHub Actions: testes automatizados e workflow de processamento de novas submissões.
- Pipeline Node.js: consulta planilha em modo somente leitura, valida estado e corte temporal, executa motor AXIS, tradução executiva, geração de PDF e envio via Resend.
- Resend: envio do relatório ao respondente, com cópia e Reply-To institucionais.

## Fluxo implementado
1. Respondente envia o formulário ao Worker.
2. Worker valida origem, campos e cabeçalhos, reivindica o token no Durable Object e grava a linha na planilha.
3. Após confirmar a gravação, o Durable Object passa o token para `PENDENTE`.
4. O pipeline consulta os registros da planilha e o estado de cada token no Durable Object.
5. Só considera tokens `PENDENTE` cujo `created_at` seja igual ou posterior a `PROCESSING_STARTS_AT`.
6. O pipeline executa análise determinística, valida a tradução executiva e o status editorial, gera PDF de três páginas e envia por Resend.
7. O ciclo de estado esperado é `PENDENTE → PROCESSANDO → RELATORIO_GERADO → ENVIO_INICIADO → ENVIADO`.

## Estados e proteção
- `REGISTRO_EM_ANDAMENTO`: token reivindicado; gravação ainda não confirmada.
- `PENDENTE`: linha gravada e aguardando processamento.
- `PROCESSANDO`: execução exclusiva do pipeline.
- `RELATORIO_GERADO`: PDF gerado e validado.
- `ENVIO_INICIADO`: chamada de envio iniciada.
- `ENVIADO`: envio confirmado pelo Resend.
- `ERRO`: falha comprovadamente anterior ao envio; retentativa exige autorização explícita.
- `REVISAO_MANUAL`: estado de segurança para resultado ambíguo ou necessidade de conferência.
- A coluna Token (AE) é salvaguarda adicional; não substitui a exclusão mútua do Durable Object.

## Corte temporal
`PROCESSING_STARTS_AT` é obrigatório e deve ser ISO 8601 com fuso explícito em UTC. O pipeline compara esse marco com `created_at` do Durable Object, não com o texto de data da planilha. Registros anteriores ao marco, tokens desconhecidos e estados diferentes de `PENDENTE` são ignorados. A variável permanece ausente até autorização para iniciar a operação.

## Segurança
- Credenciais e tokens ficam em GitHub Secrets/Cloudflare Secrets, nunca no repositório ou frontend.
- O endpoint interno `/internal/processing` exige Bearer token e permite consulta/transições autorizadas.
- A credencial Google do pipeline usa escopo somente leitura; o Worker usa escopo de escrita para registrar submissões.
- CORS não substitui autenticação nem proteção antiabuso. Revisar rate limiting/Turnstile antes de divulgação pública ampla.

## Situação operacional
- Worker, binding Durable Object, endpoint interno e secrets foram configurados no ambiente Cloudflare conforme conferências realizadas.
- O workflow de processamento está versionado e agenda execução a cada cinco minutos; no branch de PR, o agendamento não opera como workflow do branch padrão. O processamento falha de forma fechada enquanto `PROCESSING_STARTS_AT` estiver ausente.
- O envio real via Resend está implementado, mas a homologação ponta a ponta ainda precisa validar destinatário, PDF, entrega, cópia e resposta ao Reply-To.
- PR #2 permanece em rascunho. Não mesclar, publicar ou ativar sem autorização explícita.
