# Publicação da AXIS V2 — preparação da integração

## Serviços
- Repositório: GitHub, branch `testes-motor-iniciais`.
- Hospedagem da interface e da API: Vercel.
- Armazenamento das respostas: planilha Google Sheets existente.

## Configuração do Google
1. Criar ou selecionar um projeto no Google Cloud.
2. Ativar a Google Sheets API.
3. Criar uma Service Account e gerar uma chave JSON.
4. Copiar o e-mail da Service Account (campo `client_email` do JSON).
5. Compartilhar a planilha existente com esse e-mail, concedendo permissão de Editor.
6. Guardar o JSON da chave em local seguro. Não enviar a chave pelo chat, não colocá-la no repositório e não incluí-la no frontend.

## Configuração do Vercel
1. Criar um projeto Vercel e importar o repositório `axisengenhariacomercial-cmyk/axis-pre-diagnostico-v2`.
2. Selecionar a branch `testes-motor-iniciais` para o ambiente de teste.
3. Usar a configuração de projeto sem framework, com diretório de saída `frontend`. O arquivo `vercel.json` já define esse diretório.
4. Cadastrar as variáveis de ambiente:
   - `GOOGLE_SHEETS_SPREADSHEET_ID`: ID da planilha existente.
   - `GOOGLE_SHEETS_GID`: `1488469812`.
   - `GOOGLE_SERVICE_ACCOUNT_JSON`: conteúdo integral do JSON da Service Account.
5. Fazer o deploy de preview e testar uma submissão controlada.

## Antes do teste real
- Confirmar que a Service Account foi compartilhada como Editor da planilha.
- Confirmar que a aba com o gid informado contém os 31 cabeçalhos mapeados em `google-sheets-mapping.md`.
- Fazer uma submissão identificada como teste e conferir se foi adicionada ao final, sem alterar registros anteriores.
- Não substituir nem cancelar o Typeform até a gravação e a experiência ponta a ponta estarem aprovadas.

## Segurança e repetição
- A chave Google existe somente nas variáveis de ambiente do backend.
- A API valida os cabeçalhos antes de gravar.
- O token da submissão é reutilizado em tentativas de reenvio; a API verifica a coluna Token antes de acrescentar outra linha.
- A confirmação ao respondente só aparece após a API confirmar a gravação.
