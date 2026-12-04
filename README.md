# AXIS — Pré-Diagnóstico Comercial V2

Nova plataforma digital de Pré-Diagnóstico Comercial AXIS.

## Objetivo
Evoluir a experiência de coleta, a inteligência da entrega e a plataforma, preservando a metodologia validada na V1. A V1 permanece intacta.

## Estrutura
- `frontend/`: interface web responsiva e questionário.
- `backend/engine/`: motor determinístico e testes.
- `api/` (a implementar): endpoint seguro para receber submissões e gravá-las na planilha Google Sheets existente.
- `docs/`: arquitetura, mapeamentos e decisões técnicas.
- `supabase/`: não utilizado nesta arquitetura inicial.

## Arquitetura de coleta
- O código e versionamento ficam no GitHub.
- A interface será publicada em hospedagem estática.
- O envio será feito por um endpoint server-side seguro, em hospedagem com suporte a funções/API.
- As respostas brutas continuarão na planilha Google Sheets já utilizada pela AXIS.
- Nenhuma credencial Google ou chave privada poderá ficar no JavaScript do navegador.
- Não utilizar Google Apps Script.

## Princípios
- Motor determinístico separado da interpretação por IA.
- IA não recalcula maturidade nem inventa evidências, causas ou impactos.
- Diferenciar fatos declarados, sinais, hipóteses e ausência de evidência.
- Testes sem envio automático de e-mails.
- Segredos somente em variáveis de ambiente protegidas no backend.

## Estado
- Questionário V2 migrado provisoriamente do CSV de respostas do Typeform.
- Motor determinístico com testes iniciais automatizados.
- Estrutura da planilha atual identificada; integração de escrita ainda não implementada.
- Alternativas e lógicas condicionais do questionário ainda precisam ser conferidas com a definição original do Typeform antes da substituição definitiva.
