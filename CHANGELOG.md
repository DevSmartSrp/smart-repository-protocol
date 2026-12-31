# Changelog

## 2026-12-31 — Perfil de efeitos e impacto (rascunho aditivo)

- Novo `docs/perfil-de-efeitos-e-impacto.md`: camada aditiva em regras
  locais EI-1 a EI-5 — efeitos declarados no contrato (vocabulário fechado
  `filesystem|network|clock|random|environment|process`, extensão
  `x-effects` enquanto não há campo oficial; ausência é "não declarado",
  nunca "nenhum efeito"), declaração de impacto incremental (alcançado,
  pulado e por quê), evidência reproduzível com comando de replay e
  veredito provado/limitado/amostrado/desconhecido, substituição declarada
  em evals com passe vacuoso reprovado, e registro de lacunas conhecidas.
- Um schema novo no grupo `effects-impact-profile` (`impact-report`):
  total de schemas normativos de 81 para 82 em `schemas/index.json` e
  `schemas/registry-manifest.json`. Registros de procedência da extração
  seguem descrevendo só os 78 schemas extraídos da especificação.
- Validador de referência confere `x-effects` quando presente num contrato
  e o campo opcional `impact_reports` numa System Change, sem código de
  erro novo (documento segue com 21 códigos) e sem quebrar registros
  existentes. Detecção por padrão é evidência, não prova de ausência.
- Contagens do documento intactas: 109 mecanismos e 152 regras, divergência
  152 × 153 sem harmonização. Perfil é rascunho aditivo; operação real
  ainda não provada.

## 2026-12-29 — Perfil de processo (rascunho aditivo)

- Novo `docs/perfil-de-processo.md`: camada de processo do SRP em regras
  locais PP-1 a PP-5 — portão de evidência para alegação de conclusão,
  consulta prévia declarada no contrato do agente (com racionalizações como
  conhecimento com procedência), System Change por estágios aprovados
  (intenção, design, plano, execução, verificação) com registro de plano,
  revisão em duas passadas com severidade e bloqueio por achado crítico, e
  evals executáveis de conformidade válidos em qualquer harness.
- Três schemas novos no grupo `process-profile` (`completion-claim`,
  `review-record`, `conformance-eval`): total de schemas normativos de 78
  para 81 em `schemas/index.json` e `schemas/registry-manifest.json`. Os
  registros de procedência da extração (`document-registry.json`,
  `document-bodies-index.json`) seguem descrevendo só os 78 schemas
  extraídos da especificação.
- Validador de referência confere os campos opcionais do perfil quando
  presentes numa System Change (`lifecycle`, `plan`, `completion_claims`,
  `reviews`), sem código de erro novo (documento segue com 21 códigos) e sem
  quebrar registros existentes. Templates ganham gatilhos de consulta prévia,
  portão de evidência, ciclo de vida/plano/alegação/revisões de exemplo e
  conhecimento de racionalizações.
- Contagens do documento intactas: 109 mecanismos e 152 regras, divergência
  152 × 153 sem harmonização, aguardando decisão de classificação. Perfil é
  rascunho aditivo; operação real ainda não provada.

## 2026-12-29 — SRP rodando no fork do T3 Code

- Fork público [DevSmartSrp/t3code](https://github.com/DevSmartSrp/t3code)
  (não oficial, opt-in, sem PR no upstream): main com o caso de estudo
  (`.srp/` do T3 Code a partir da documentação pública, validado) e branch
  `srp-generator` com o protocolo nativo — servidor injeta contratos,
  desconhecidos e limites no contexto do agente interno, a IA interna gera
  o `.srp/` de qualquer repositório com aprovação humana antes da escrita,
  preflight avisa ao tocar contrato sem System Change e o estado do projeto
  fica visível na interface.
- README deste repositório ganha a seção “Veja funcionando” apontando para o
  fork. Prova comparativa T3 puro × T3 com SRP é o próximo passo, com
  resultado publicado mesmo se o SRP não vencer.

## 0.1.0 — rascunho fundacional (protocolo aberto)

### 2026-12-23 — pacote público preparado

- SRP passa a ser publicado como protocolo aberto e público, revertendo o
  modelo fechado/proprietário anterior.
- Escopo do repositório: **somente o protocolo** — especificação/
  documentação, os 78 schemas normativos e o validador/CLI de referência
  com um exemplo mínimo. Testes, fixtures, relatórios de prova, checklist
  executável e código de implementação ficam fora.
- Licenciamento final para a publicação: SRP open-source, de
  Marcus Frossard Teixeira, com créditos de autoria exigidos —
  especificação/documentação CC BY 4.0; schemas e validador Apache-2.0;
  nome SRP e selo de conformidade reservados (ver `NOTICE` e
  `TRADEMARK.md`).
- SRP publicado como projeto independente, sem referência a empresa ou
  produto de origem no material público; exemplos usam a autoridade provisória da especificação
  (`srp.example.org`).
- A especificação integral está neste repositório em `site/index.html`,
  após a mesma auditoria de conteúdo público (ver `docs/README.md`).
- Divergência de contagens 152 × 153 mantida sinalizada, sem harmonização.
- Revisão final de apresentação: README abre com a ideia, exemplo concreto,
  para quem é, o que se ganha e o orquestrador mãe/CEO operacional; guia com
  pré-requisitos, resultados esperados, conferência de valores de exemplo,
  mensagens de erro exatas e checklist; templates em JSON legível.
- Guia de aplicação (`docs/como-aplicar.md`) e templates copiáveis
  (`templates/.srp/`) para qualquer pessoa aplicar o protocolo num
  repositório próprio; autoridade de exemplo unificada em
  `srp.example.org` em especificação, schemas, manifesto, validador,
  exemplo e templates, com hashes dos schemas regenerados.
- Validador de referência passa a ler o manifesto normativo em YAML ou
  JSON (exatamente um, mesma validação, Parte 0.7/D-09), conferir
  identidade/contratos/descoberta/conhecimento/System Changes e o
  contrato do agente declarado; exemplo `payment-api` convertido para
  o formato normativo.

### 2026-12-14 — base local/simulada provada

- A base local/simulada do protocolo foi provada fora deste repositório;
  evidência e relatórios não fazem parte do pacote público.
- Operação real (agente/modelo e custo reais, orquestrador/interface
  autenticados, nuvem, repositórios reais, operação continuada) permanece
  não provada.
