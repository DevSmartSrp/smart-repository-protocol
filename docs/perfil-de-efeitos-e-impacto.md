# Perfil de efeitos e impacto do SRP

Este documento define o **perfil de efeitos e impacto**: a camada do SRP que
declara *o que o código sob um contrato pode fazer ao mundo* e *o que uma
verificação alcançou, pulou e como pode ser repetida*. Ele complementa o
[perfil de processo](perfil-de-processo.md), que governa como o trabalho é
conduzido e provado; este governa a declaração de capacidades e de alcance.

SRP — Smart Repository Protocol, criado por Marcus Frossard Teixeira.
Documentação sob CC BY 4.0; schemas, templates e validador sob Apache-2.0,
com créditos exigidos (ver `NOTICE` na raiz).

## Estado e impacto nas contagens

- Perfil **aditivo e em rascunho**. Não reescreve nem substitui a
  especificação integral v0.1.0 em [`../site/index.html`](../site/index.html),
  que continua a fonte vigente. Divergência entre este documento e a
  especificação vale a especificação, e a divergência é registrada — nunca
  harmonizada em silêncio.
- Regras com numeração **local ao perfil** (`EI-1` a `EI-5`). Não alteram as
  contagens documentadas: **109 mecanismos e 152 regras**, divergência
  **152 × 153** intacta, aguardando decisão de classificação.
- Mecanicamente: um schema novo (`impact-report`, grupo
  `effects-impact-profile`), total de schemas normativos de **81 para 82**;
  validador confere o campo opcional `impact_reports` numa System Change
  quando presente. Nenhum código de erro novo (documento segue com 21).
- Adotar é declarar conformidade exata: perfil, versão, nível e escopo —
  sem dizer "oficial" ou "certificado".

Princípios que este perfil operacionaliza: **descobrir não é autorizar**;
**silêncio nunca aprova**; **uma única verdade** (o dono declara, o
consumidor cita); **desconhecido formal** com dono e condição de resolução;
**fronteira honesta** — garantia não declarada não existe, e limite conhecido
se declara no topo, não em letra miúda.

## EI-1 — Efeitos declarados no contrato

Contrato declara as capacidades que o código sob seus caminhos pode exercer
sobre o mundo. Capacidade exercida e não declarada é quebra de contrato, não
detalhe de implementação.

- **EI-1.1** Vocabulário fechado inicial: `filesystem`, `network`, `clock`,
  `random`, `environment`, `process`. Ampliar o vocabulário é decisão
  registrada do dono do protocolo, não invenção local silenciosa; capacidade
  fora do vocabulário entra como desconhecido formal até ser classificada.
- **EI-1.2** Enquanto o schema de contrato não tem campo oficial, a
  declaração vive na extensão `x-effects` (lista de capacidades), mesmo
  caminho de extensão já usado para caminhos (`x-paths`). Promover a campo
  oficial é decisão futura registrada.
- **EI-1.3** Ausência de `x-effects` significa **não declarado**, nunca
  "nenhum efeito". Lista vazia declarada (`"x-effects": []`) é afirmação do
  dono de que o código é puro quanto ao vocabulário — afirmação que o dono
  sustenta e pela qual responde.
- **EI-1.4** Inferência automática (padrões de import/uso) pode **propor**
  efeitos para revisão humana; proposta inferida não é declaração do dono e
  nunca se grava como verdade sem aprovação registrada.
- **EI-1.5** Fronteira honesta: declaração verificada por padrões é evidência,
  não prova de ausência. Detecção por padrão perde fraseado novo; silêncio da
  detecção não certifica pureza.

## EI-2 — Declaração de impacto incremental

Toda verificação sobre uma mudança declara o que alcançou, o que pulou e por
quê. Pular sem declarar é o defeito; pular declarado com motivo é engenharia.

- **EI-2.1** Relatório de impacto (`schemas/impact-report.schema.json`)
  lista: contratos alcançados com o motivo (caminho alterado sob prefixo
  declarado), contratos não tocados com o motivo (nenhum caminho alterado sob
  seus prefixos, ou sem caminhos declarados — caso em que o alcance é
  desconhecido, não zero), e caminhos alterados sem contrato que os cubra.
- **EI-2.2** Verificação seletiva (só testes que alcançam a mudança, só
  contratos tocados) é legítima quando o critério de seleção é declarado
  junto do resultado. Resultado seletivo apresentado como completo é
  alegação falsa, ainda que cada teste executado tenha passado.
- **EI-2.3** Ampliar o alcance (rodar tudo) é sempre permitido e dispensa
  justificativa; estreitar exige declaração.

## EI-3 — Evidência reproduzível (replay)

Alegação de conclusão carrega o meio de repeti-la.

- **EI-3.1** Evidência executada registra: comando exato, diretório/escopo,
  seed quando houver sorteio ou amostragem, e ambiente relevante (versões,
  sistema) quando ele pode mudar o veredito.
- **EI-3.2** Falha encontrada por busca (propriedade, fuzz, amostragem) é
  reduzida ao caso mínimo reproduzível antes de virar registro, quando a
  redução é viável; o caso mínimo e o comando que o reproduz acompanham o
  registro.
- **EI-3.3** Veredito distingue **provado**, **limitado** (vale até um
  limite declarado), **amostrado** (vale nos casos exercitados) e
  **desconhecido** (inconclusivo). Inconclusivo nunca se apresenta como
  aprovado.

## EI-4 — Substituição declarada em evals

Avaliação que substitui partes do mundo declara a substituição.

- **EI-4.1** Eval de conformidade (PP-5) declara o que foi substituído
  (relógio fixo, sistema de arquivos em memória, rede simulada, aleatoriedade
  com seed) e o que rodou de verdade. Substituição não declarada invalida a
  leitura do resultado.
- **EI-4.2** Passe vacuoso é defeito: eval que não exercitou o comportamento
  que alega cobrir (nenhum caso alcançou a condição) reprova ou declara
  alcance zero — nunca conta como aprovado.
- **EI-4.3** Quem substitui declara também o que a substituição **não**
  prova (ex.: FS em memória não prova durabilidade; relógio fixo não prova
  comportamento sob salto de relógio).

## EI-5 — Registro de lacunas conhecidas

Limite conhecido é registro formal, não constrangimento escondido.

- **EI-5.1** Garantia que o projeto sabe não ter (não auditado, experimental,
  parcial, dependente de ambiente) entra como desconhecido formal ou
  conhecimento com procedência, com dono e condição de resolução, no lugar
  onde quem adota vai ler antes de confiar — topo do documento de defaults,
  contrato afetado, nota de release.
- **EI-5.2** Lacuna resolvida sai do registro no mesmo movimento em que a
  garantia passa a valer, com evidência; lacuna que piora atualiza o
  registro antes de qualquer divulgação nova.
- **EI-5.3** Nunca declarar garantia mais forte que a evidência: contrato de
  runtime não é prova estática, detecção por padrão não é ausência provada,
  amostra não é universo. A força declarada é a força provada.

## Conformidade

Declarar, por exemplo: "perfil de efeitos e impacto, rascunho EI-1 a EI-5,
contratos com `x-effects` declarados pelo dono, relatórios de impacto
validados localmente". Operação real deste perfil ainda não provada; a
implementação de referência no fork T3 Code (motor SRP: leitura/geração de
`x-effects`, preflight de efeitos, relatório de impacto e comando de replay)
é demonstração, não validação geral.
