# AXIS PDF reports

Gerador reutilizável dos relatórios de Pré-Diagnóstico Comercial.

## Requisitos

- Python 3.10+
- `pip install -r backend/reports/requirements.txt`

## Uso

`python backend/reports/generate_reports.py backend/reports/homologation-cases.json --out dist/axis-pdfs`

O JSON de entrada deve conter uma lista de casos com `id`, `company`, `date`, `maturity`, `reliability`, `axes`, `executive`, `attention`, `directions` e `validation`. O gerador não recalcula maturidade: ele renderiza a saída já classificada pelo motor AXIS. A integração automática entre o motor e o gerador permanece como próxima etapa; não confundir esta homologação de relatórios com automação de ponta a ponta.

## Identidade visual

Cores AXIS: Midnight Navy `#0E233D`, Champagne Gold `#C5A059`, Deep Charcoal `#121212` e Light Flare `#F0EAD6`.

## Homologação

`homologation-cases.json` contém cinco casos de teste REAL-014 a REAL-018, com as classificações esperadas já validadas no motor. Os relatórios gerados são leituras preliminares, baseadas nas respostas do respondente, e não substituem auditoria comercial completa.
