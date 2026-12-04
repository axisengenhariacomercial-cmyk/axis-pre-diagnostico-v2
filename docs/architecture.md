# Arquitetura AXIS V2

## Componentes
- **Frontend:** formulário web responsivo, sem segredos nem credenciais privadas.
- **Hospedagem estática:** publica a interface a partir do repositório GitHub.
- **API server-side:** recebe e valida a submissão; autentica-se com o Google e grava na planilha existente.
- **Google Sheets:** armazenamento inicial das respostas brutas, preservando a planilha e o histórico atuais.
- **Motor determinístico:** aplica as regras da matriz AXIS e calcula classificações.
- **IA:** interpreta evidências e resultados; não recalcula maturidade.
- **Relatório:** geração após validação; envio somente após aprovação explícita.

## Fluxo de coleta
1. Respondente preenche o formulário.
2. Frontend valida os campos obrigatórios e envia o payload para a API.
3. API valida formato, campos e tamanho do payload.
4. API registra a submissão na planilha Google Sheets existente.
5. API retorna sucesso somente após confirmação da gravação.
6. Frontend apresenta confirmação ao respondente apenas após sucesso; em caso de falha, mantém as respostas preenchidas e informa que o envio não foi concluído.

## Integração Google Sheets
- Reutilizar a planilha atual indicada pelo responsável do projeto.
- Preservar a aba e a ordem atual das colunas; não apagar nem reordenar dados existentes.
- Mapear os campos do formulário para os cabeçalhos reais antes de ativar a escrita.
- O export atual contém cabeçalhos duplicados para e-mail profissional e prioridade dos desafios. O mapeamento deve tratar essas duplicidades explicitamente, sem deslocar colunas.
- Registrar data/hora de submissão e identificador único, evitando duplicação em reenvios.
- A API deve usar credencial server-side. Nunca expor service account, token OAuth ou chave privada no frontend.
- Não utilizar Google Apps Script.

## Hospedagem e segredos
- GitHub é o repositório e fluxo de versionamento; não é, por si só, o backend.
- A interface pode ser publicada em hospedagem estática.
- A API precisa de hospedagem com suporte a funções server-side.
- Credenciais e IDs sensíveis devem ser configurados como variáveis de ambiente no serviço de backend.
- O provedor definitivo de hospedagem da API ainda precisa ser escolhido/configurado.

## Fluxo completo futuro
1. Coleta e validação das respostas.
2. Registro com identificador único na planilha.
3. Execução do motor determinístico.
4. Interpretação executiva com limites de evidência.
5. Validação dos campos e da nomenclatura externa.
6. Geração do PDF.
7. Revisão e liberação do envio.

## Guardrails
- Não inferir causa/impacto sem evidência.
- Desconhecimento não é automaticamente fragilidade.
- Maturidade não é desempenho.
- Falhas de gravação interrompem a confirmação de envio.
- Testes não enviam e-mails.
- Segredos permanecem somente no backend.
- A V1 permanece intacta.
