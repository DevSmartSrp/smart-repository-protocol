# Perfil de processo do SRP

Este documento define o **perfil de processo**: a camada do SRP que governa
*como o trabalho sobre um repositório é conduzido e provado* — consulta antes
da ação, mudança por estágios aprovados, revisão em duas passadas e alegação
de conclusão sustentada por evidência executada. O restante do protocolo
governa *o que o repositório declarou*: identidade, contratos, conhecimento
com procedência, desconhecidos formais e limites de autorização. As duas
camadas se completam; nenhuma substitui a outra.

SRP — Smart Repository Protocol, criado por Marcus Frossard Teixeira.
Documentação sob CC BY 4.0; schemas, templates e validador sob Apache-2.0,
com créditos exigidos (ver `NOTICE` na raiz).

## Estado e impacto nas contagens

- Este perfil é **aditivo e em rascunho**. Ele não reescreve nem substitui a
  especificação integral v0.1.0 em [`../site/index.html`](../site/index.html),
  que continua sendo a fonte vigente do protocolo. Em caso de divergência
  entre este documento e a especificação, vale a especificação, e a
  divergência deve ser registrada — nunca harmonizada em silêncio.
- As regras abaixo usam numeração **local ao perfil** (`PP-1` a `PP-5`, com
  sub-regras `PP-n.m`). Elas **não alteram** as contagens documentadas do
  protocolo: a especificação continua contando **109 mecanismos e 152
  regras**, e a divergência conhecida **152 × 153** (a mesma regra de chaves
  de IA por usuário como decisão D-11 numa contagem e como mecanismo MEC-110
  na outra) permanece **intacta, sem harmonização**, aguardando decisão de
  classificação. Promover regras `PP-*` a mecanismos ou regras numeradas do
  documento é decisão futura registrada, não efeito deste perfil.
- O que muda mecanicamente neste pacote: três schemas novos no grupo
  `process-profile` (`completion-claim`, `review-record`,
  `conformance-eval`), levando o total de schemas normativos de **78 para
  81**, e o validador de referência passa a conferir os registros opcionais
  deste perfil quando presentes numa System Change. Nenhum código de erro
  novo foi criado: o documento continua com **21 códigos** e o validador
  reutiliza os códigos existentes do seu subconjunto.
- Adotar o perfil é declarar conformidade exata, como em qualquer perfil do
  SRP: **perfil, versão, nível e escopo** (especificação, Parte 0.19). Quem
  adota declara, por exemplo, "perfil de processo, rascunho PP-1 a PP-5,
  registros validados localmente" — sem dizer "oficial" ou "certificado".

Princípios do protocolo que este perfil operacionaliza:

- **Descobrir não é autorizar.** Ler contratos, desconhecidos e limites não
  concede permissão para alterar.
- **Silêncio nunca aprova.** Aprovação é ato registrado, com quem e quando.
- **Provar antes de expandir.** Afirmação sem evidência executada é hipótese
  declarada, não conclusão.
- **Uma única verdade.** O registro declarado no repositório é a fonte; relato
  em conversa cita o registro, não o substitui.
- **Desconhecido formal.** O que a evidência não cobre entra declarado, com
  dono e condição de resolução.

## PP-1 — Portão de evidência para alegação de conclusão

Nenhuma alegação de que um trabalho está concluído, corrigido ou conforme
vale sem referência a evidência de verificação **executada e fresca**.

- **PP-1.1** Toda alegação de conclusão é um registro
  (`schemas/completion-claim.schema.json`) com: a afirmação exata, o objeto a
  que ela se refere, pelo menos uma referência de evidência e a cobertura
  declarada — o que a evidência cobre e o que ela **não** cobre.
- **PP-1.2** Evidência é saída de verificação executada: comando rodado com
  saída lida e código de saída conferido, diff inspecionado, relatório do
  validador, artefato produzido. A evidência é citada por referência
  localizável (caminho, identidade ou registro), nunca resumida de memória.
- **PP-1.3** Relato de agente não é evidência. O relatório de quem executou —
  humano ou agente, inclusive subagente — é uma alegação a conferir; o que
  prova é o diff, a saída do comando e o registro. Quem alega conclusão com
  base em relato de terceiro confere a evidência primária antes de alegar.
- **PP-1.4** Evidência velha não sustenta alegação nova. Se o objeto mudou
  depois da verificação, a verificação roda de novo; "deveria passar",
  "passava antes" e "a correção é óbvia" são formas de alegação sem prova e
  devem ser tratadas como desconhecido formal até a execução.
- **PP-1.5** A cobertura declarada delimita a alegação. Teste que passa prova
  o comportamento exercitado, não o sistema inteiro; validador conforme prova
  a forma dos registros conferidos, não operação real. Alegar além da
  cobertura é declaração falsa de conformidade, mesmo com evidência verdadeira.
- **PP-1.6** Comportamento novo sem verificação que o exercite é afirmação
  sem prova. Quando a verificação é um teste, o registro guarda o ciclo: a
  falha observada antes da correção e a passagem depois dela, quando esse
  ciclo fizer parte da evidência alegada.

## PP-2 — Consulta prévia declarada no contrato do agente

Antes de agir sobre um repositório, o agente consulta o que o repositório
declarou. A consulta é gatilho declarado no `agent-contract`, não boa vontade.

- **PP-2.1** O contrato do agente declara gatilhos de consulta prévia
  (`consult_before_acting`): antes de qualquer ação sobre o repositório —
  inclusive responder pergunta de esclarecimento, explorar código ou propor
  mudança — o agente consulta os contratos declarados, os desconhecidos
  formais e os limites de autorização aplicáveis à ação.
- **PP-2.2** Consultar não autoriza. Descobrir um contrato, um limite ou um
  caminho de alteração não concede permissão para alterar; autorização é ato
  separado, registrado e auditável, nos termos do contrato do agente.
- **PP-2.3** Se a consulta revela desconhecido formal que afeta a ação,
  conhecimento vencido ou sem procedência, ou referência que não resolve para
  registro declarado, o agente para e pergunta ou registra o desconhecido —
  não preenche a lacuna por inferência silenciosa.
- **PP-2.4** As formas conhecidas de fugir deste portão são conhecimento
  declarado do repositório, com procedência e confiança: racionalizações do
  tipo "é só uma pergunta, não precisa consultar", "a mudança é pequena
  demais para declarar", "já sei como este repositório funciona", "consulto
  depois de começar" e "o prazo não permite o processo". Nomear a
  racionalização no registro é o que permite reconhecê-la quando ela aparece;
  o template traz um exemplo em
  `templates/.srp/knowledge/racionalizacoes-exemplo.json`.
- **PP-2.5** A consulta prévia é proporcional ao risco declarado: leitura
  exploratória consulta limites e desconhecidos; alteração em contrato
  público consulta também consumidores declarados e exige System Change
  (PP-3). Proporcionalidade não é dispensa: o gatilho dispara sempre, o que
  varia é a profundidade registrada.

## PP-3 — System Change por estágios aprovados

Mudança declarada não salta da intenção direto para o diff. A System Change
tem ciclo de vida por estágios, cada um com aprovação registrada.

- **PP-3.1** Os estágios, nesta ordem, são: `intent` (intenção), `design`
  (desenho da solução), `plan` (plano executável), `execution` (execução) e
  `verification` (verificação). Cada estágio registrado declara estado
  (`pending`, `approved`, `rejected` ou `skipped` com justificativa) e, quando
  aprovado, quem aprovou (`approved_by`) e quando (`approved_at`).
- **PP-3.2** A ordem é obrigatória: estágio posterior não é aprovado antes
  dos anteriores. Em particular, `execution` não é aprovada antes de
  `design` e `plan` aprovados, e `verification` não é aprovada sem
  referências de evidência (PP-1) ligadas ao estágio.
- **PP-3.3** Silêncio nunca aprova estágio. Estágio sem aprovação registrada
  está pendente, mesmo que o trabalho correspondente já tenha sido feito —
  trabalho feito sem estágio aprovado é divergência a registrar, não
  aprovação retroativa silenciosa.
- **PP-3.4** O registro de plano (`plan` na System Change) é executável por
  quem não tem o contexto da conversa: passos pequenos e ordenados, cada um
  com caminhos exatos de arquivo, contratos afetados por identidade e a
  evidência esperada ao concluir o passo. Plano é conhecimento declarado no
  repositório, não texto solto de conversa.
- **PP-3.5** O estágio `intent` registra o problema e o resultado esperado
  antes da solução; o estágio `design` registra a solução escolhida e as
  alternativas descartadas, em pedaços aprovavéis, antes do plano. Entendimento
  devolvido para correção é parte do estágio, não cortesia.
- **PP-3.6** Estado inicial verificado é pré-condição declarada da execução:
  antes de executar, o estado de partida (build, testes, validação) é
  conferido e a evidência registrada, para que falha preexistente não seja
  atribuída à mudança nem escondida por ela.
- **PP-3.7** O ciclo de vida é opcional para compatibilidade: System Change
  sem `lifecycle` continua válida como antes. Quem declara `lifecycle`
  submete-se às regras PP-3.1 a PP-3.3 na validação mecânica.

## PP-4 — Revisão em duas passadas, com severidade e bloqueio

Trabalho que alega conclusão passa por revisão registrada em duas passadas
independentes: conformidade com o que foi especificado e qualidade do que foi
feito.

- **PP-4.1** A primeira passada (`spec`) confere o resultado contra a
  intenção, o design e o plano aprovados: o que foi pedido é o que foi
  entregue, sem falta e sem excesso não declarado.
- **PP-4.2** A segunda passada (`quality`) confere a qualidade do resultado:
  correção, simplicidade, aderência aos contratos e padrões declarados do
  repositório e ausência de dano colateral.
- **PP-4.3** Cada passada é um registro de revisão
  (`schemas/review-record.schema.json`) com revisor, data, objeto revisado e
  achados. Cada achado declara severidade — `critical`, `major` ou `minor` —
  e estado (`open` ou `resolved`).
- **PP-4.4** Achado `critical` em aberto **bloqueia formalmente**: a System
  Change não é conforme enquanto ele existir, e a alegação de conclusão
  (PP-1) não pode ser feita sobre o objeto bloqueado. Bloqueio é estado do
  registro, não opinião do revisor; só sai por resolução registrada do
  achado, com evidência.
- **PP-4.5** Executor e revisor são papéis declarados. Quem executou não é o
  único revisor do próprio trabalho quando o contrato do repositório exige
  revisão independente; contexto fresco do revisor é qualidade declarada do
  registro, não detalhe de implementação.
- **PP-4.6** Revisão sem achados também é registro: passada executada, objeto,
  revisor e veredito. Ausência de registro de revisão nunca significa
  "revisado e aprovado".

## PP-5 — Evals executáveis de conformidade

Conformidade com o protocolo se prova por comportamento executável, não só por
forma de registro.

- **PP-5.1** Cada regra do protocolo que governa comportamento de agente ou de
  ferramenta pode ter evals de conformidade
  (`schemas/conformance-eval.schema.json`): cenário declarado, estímulo,
  comportamento esperado, comportamento proibido e evidência exigida para
  julgar o resultado.
- **PP-5.2** Schema válido prova a forma; eval executado prova o
  comportamento. Uma implementação que valida registros mas ignora o portão
  de evidência (PP-1) ou a consulta prévia (PP-2) não é conforme ao perfil de
  processo, mesmo com todos os schemas verdes.
- **PP-5.3** Regra do protocolo vale em qualquer harness ou não entra: eval
  de conformidade declara portabilidade — a regra é formulada sem depender de
  ferramenta, modelo ou ambiente específico, e os harnesses em que foi
  verificada são registrados como evidência, não como premissa.
- **PP-5.4** Eval que falha é achado com severidade (PP-4), não ruído: ou a
  implementação corrige, ou a regra é revista por decisão registrada. Eval
  aposentado é marcado como tal, nunca apagado em silêncio.
- **PP-5.5** Resultado de eval é alegação de conclusão sujeita ao PP-1:
  referência à execução, cobertura declarada e limites. Eval local ou
  simulado não prova operação real, e essa distinção é mantida em qualquer
  texto público.

## Registros e schemas do perfil

| Registro | Schema | Onde vive |
|---|---|---|
| Alegação de conclusão | `schemas/completion-claim.schema.json` | embutido em `completion_claims` da System Change, ou registro próprio |
| Registro de revisão | `schemas/review-record.schema.json` | embutido em `reviews` da System Change, ou registro próprio |
| Eval de conformidade | `schemas/conformance-eval.schema.json` | registro próprio, citado por identidade ou caminho |
| Ciclo de vida e plano | campos `lifecycle` e `plan` da System Change | `.srp/changes/*.json` |
| Gatilhos de consulta prévia | campo `consult_before_acting` | `.srp/agent-contract.yaml` |
| Racionalizações conhecidas | objeto de conhecimento comum | `.srp/knowledge/*.json` |

Os três schemas seguem as convenções do pacote: JSON Schema draft 2020-12,
`$id` no formato `urn:srp:srp.example.org:schema:{nome}@0.1.0`, objetos
fechados (`additionalProperties: false`) e grupo `process-profile` em
`schemas/index.json`.

## O que o validador de referência confere

Quando os campos do perfil estão presentes numa System Change, o validador
confere, de forma determinística e sem rede nem modelo de IA:

- `lifecycle`: estágios apenas do conjunto fechado, sem duplicidade, na
  ordem PP-3.1; estágio aprovado declara `approved_by` e `approved_at`;
  estágio posterior aprovado com anterior pendente ou rejeitado é erro;
  `execution` aprovada exige `design` e `plan` aprovados; `verification`
  aprovada exige referências de evidência no estágio.
- `plan`: passos com caminhos exatos, contratos afetados por identidade
  canônica e evidência esperada declarada por passo.
- `completion_claims`: cada alegação declara afirmação, pelo menos uma
  referência de evidência e cobertura (o que cobre e o que não cobre).
- `reviews`: passada `spec` ou `quality`, achados com severidade
  `critical`, `major` ou `minor`; achado `critical` em aberto é erro que
  bloqueia a conformidade (PP-4.4).

Registros sem esses campos continuam válidos: o perfil é aditivo e não quebra
repositório existente. O validador continua sendo conferência estrutural do
subconjunto implementado — não é a suíte oficial de conformidade, não executa
evals (PP-5) e não prova que a evidência citada é verdadeira, apenas que ela
foi declarada na forma exigida. Conferir a evidência primária continua sendo
dever de quem alega e de quem revisa (PP-1.3, PP-4).

## Limites declarados

- Este perfil é rascunho aditivo: ainda não faz parte da especificação
  integral v0.1.0 nem das contagens de mecanismos e regras do documento
  (109 mecanismos, 152 regras; divergência 152 × 153 intacta).
- Os schemas novos são normativos dentro do perfil, mas os registros de
  procedência da extração do documento (`schemas/document-registry.json` e
  `schemas/document-bodies-index.json`) continuam descrevendo apenas os 78
  schemas extraídos da especificação — eles não foram reescritos para fingir
  que os schemas do perfil vieram do documento. O índice
  (`schemas/index.json`) e o registro de schemas
  (`schemas/registry-manifest.json`) refletem os 81 schemas do pacote.
- Nenhum código de erro novo: o documento segue com 21 códigos e o validador
  reutiliza os códigos existentes do seu subconjunto para as violações do
  perfil.
- Operação real do perfil — agentes e harnesses reais obedecendo aos portões
  em repositórios reais, de forma continuada — ainda não foi provada. O que
  está provado é a forma dos registros e a conferência mecânica local pelo
  validador de referência.
