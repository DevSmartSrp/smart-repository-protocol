# Documentação do SRP

## Especificação vigente

A especificação integral do SRP v0.1.0 — 38 registros numerados (31 partes
vigentes e 7 registros históricos, sem renumeração), incluindo Core Profile, perfis, schemas e exemplos — está neste próprio
repositório, em [`../site/index.html`](../site/index.html). É a fonte
vigente do protocolo: abra o arquivo no navegador para ler a especificação
completa. Em caso de divergência entre qualquer documento daqui e a
especificação, vale a especificação.

## Neste repositório

- [Especificação integral](../site/index.html) — o documento completo do
  protocolo v0.1.0, fonte vigente.
- [Schemas normativos](../schemas/) — os 82 schemas do protocolo, com índice
  (`index.json`) e registro de procedência (`registry-manifest.json`,
  `document-registry.json`, `document-bodies-index.json`).
- [Validador de referência](../validator/) — CLI determinístico e exemplo
  mínimo de uso.
- [Como aplicar o SRP](como-aplicar.md) — guia passo a passo do zero: manifesto, registros mínimos, validação, erros comuns e conformidade.
- [Perfil de processo](perfil-de-processo.md) — camada aditiva em rascunho (regras PP-1 a PP-5): portão de evidência, consulta prévia, System Change por estágios aprovados, revisão em duas passadas e evals de conformidade. Não altera as contagens documentadas (109 mecanismos, 152 regras; divergência 152 × 153 intacta).
- [Perfil de efeitos e impacto](perfil-de-efeitos-e-impacto.md) — camada aditiva em rascunho (regras EI-1 a EI-5): efeitos declarados no contrato (`x-effects`), declaração de impacto incremental, evidência reproduzível, substituição declarada em evals e registro de lacunas conhecidas. Não altera as contagens documentadas (109 mecanismos, 152 regras; divergência 152 × 153 intacta).
- [Templates](../templates/) — pasta `.srp/` mínima pronta para copiar e ajustar.

## Licença da documentação

O SRP é open-source, criado por Marcus Frossard Teixeira, com créditos de
autoria exigidos. Especificação e documentação sob CC BY 4.0 — ao
compartilhar, atribua a Marcus Frossard Teixeira, ligue a licença e indique
alterações (texto integral em `LICENSES/CC-BY-4.0.txt` na raiz); schemas e
validador sob Apache-2.0, preservando copyright, licença e `NOTICE` nas
redistribuições. Nome SRP e selo de conformidade reservados (ver `NOTICE` e
`TRADEMARK.md` na raiz).
