# AXIS — Pré-Diagnóstico Comercial V2

Nova plataforma digital de Pré-Diagnóstico Comercial AXIS.

## Objetivo
Evoluir experiência, inteligência da entrega e plataforma, preservando a metodologia validada na V1. A V1 permanece intacta.

## Estrutura
- `frontend/`: interface web responsiva.
- `backend/apps-script/`: API, integração com Sheets, motor e relatórios.
- `docs/`: arquitetura e decisões.

## Princípios
- Motor determinístico separado da interpretação por IA.
- IA não recalcula maturidade nem inventa evidências, causas ou impactos.
- Diferenciar fatos declarados, sinais, hipóteses e ausência de evidência.
- Testes sem envio automático de e-mails.
- Segredos somente nas propriedades do backend.

## Estado
Fundação inicial. Perguntas diagnósticas, regras e relatório serão migrados e validados com a matriz antes da ativação em produção.
