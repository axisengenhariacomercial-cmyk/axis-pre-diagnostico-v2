# Arquitetura AXIS V2

- Frontend: experiência responsiva; sem segredos nem regras críticas.
- Backend Apps Script: validação, persistência e integrações.
- Motor determinístico: aplica as regras da matriz AXIS e calcula classificações.
- IA: interpreta evidências e resultados; não recalcula maturidade.
- Relatório: geração após validação; envio somente após aprovação explícita.

## Fluxo
1. Coleta e validação das respostas.
2. Registro com identificador único.
3. Execução do motor determinístico.
4. Interpretação executiva com limites de evidência.
5. Validação dos campos e da nomenclatura externa.
6. Geração do PDF.
7. Revisão e liberação do envio.

## Guardrails
Não inferir causa/impacto sem evidência; desconhecimento não é automaticamente fragilidade; maturidade não é desempenho; falhas interrompem a geração; testes não enviam e-mails; API keys ficam somente nas Script Properties.
