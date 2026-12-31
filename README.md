# SRP — Smart Repository Protocol

> **Software should understand itself. Agents should preserve that understanding.**
> O software deve se explicar; os agentes devem preservar essa explicação.

**Protocolo open-source v0.1.0 (rascunho fundacional), criado por
Marcus Frossard Teixeira.** Qualquer pessoa pode ler, aplicar e implementar
o SRP, inclusive comercialmente, mantendo os créditos exigidos pelas licenças.

## A ideia em 30 segundos

Hoje, um agente de IA entra num repositório, lê o código e precisa adivinhar
o resto: por que uma decisão foi tomada, quais promessas o sistema fez, quem
depende de quê, o que ainda não se sabe e o que ele pode alterar sozinho.
Ele pode “melhorar” o formato de uma API de pagamentos, passar nos testes
locais e quebrar outro sistema que dependia do formato antigo — ninguém tinha
registrado, de um jeito que a máquina pudesse consultar, que aquilo era uma
promessa.

O SRP faz todo repositório ser também uma **unidade estruturada de
conhecimento**: junto ao código, numa pasta `.srp/`, ele preserva identidade,
contratos, dependências, decisões, conhecimento com procedência, desconhecidos
formais e limites de autorização. Antes de alterar, um agente descobre essa
estrutura; quando um contrato muda, a mudança é declarada como **System
Change**, com afetados, consumidores, compatibilidade, aprovação e rollback —
para o impacto ser comunicado a quem depende, não descoberto em produção.

No desenho completo, um **orquestrador mãe — CEO operacional** é o ponto
único de entrada e saída: recebe demandas, distribui trabalho entre agentes,
valida respostas contra o protocolo, agenda verificações e mantém o
conhecimento atualizado. O repositório é o perfil de referência e o caminho
de prova; o núcleo do protocolo foi desenhado para qualquer unidade de
conhecimento, da função da empresa à empresa inteira.

**Para quem é:** equipes e pessoas que usam agentes de IA em código real,
mantêm sistemas que dependem uns dos outros, ou querem que conhecimento
crítico não viva só em conversa, memória de quem saiu e documentação vencida.
**O que se ganha:** menos inferência silenciosa, impacto declarado antes da
quebra, autorização separada de descoberta e uma única verdade citável por
humanos e agentes.

Este repositório publica **somente o protocolo**: especificação, 82 schemas
normativos, guia, templates e um validador/CLI de referência. Não há testes,
fixtures, relatórios de prova nem código de produto aqui.

## Comece por aqui

- **Entender:** abra [`site/index.html`](site/index.html) e leia “Entenda a
  ideia”; depois navegue pelas partes que importam para o seu caso.
- **Aplicar:** siga [`docs/como-aplicar.md`](docs/como-aplicar.md) e copie
  [`templates/.srp/`](templates/) para o seu repositório.
- **Validar:** rode o validador em [`validator/`](validator/) — um
  repositório montado só com os templates já passa na validação estrutural.
- **Processo:** o [perfil de processo](docs/perfil-de-processo.md) (rascunho
  aditivo, regras PP-1 a PP-5) governa como o trabalho é conduzido e provado:
  portão de evidência, consulta prévia, mudança por estágios aprovados,
  revisão em duas passadas e evals de conformidade.
- **Contribuir:** leia [`CONTRIBUTING.md`](CONTRIBUTING.md); ambiguidade vira
  pergunta registrada, não regra inventada.

## Veja funcionando: SRP dentro do T3 Code (fork)

O SRP já roda dentro de uma ferramenta real de agentes. No fork [DevSmartSrp/t3code](https://github.com/DevSmartSrp/t3code) — fork não oficial e opt-in do [T3 Code](https://github.com/pingdotgg/t3code), sem interferir no projeto original — a integração é nativa, não uma ferramenta pendurada:

- o servidor lê o `.srp/` do repositório aberto e injeta contratos, desconhecidos formais e limites no contexto do agente interno;
- a IA que já roda dentro do T3 gera o `.srp/` de qualquer repositório, com procedência e desconhecidos explícitos, e a escrita só acontece após aprovação humana, arquivo a arquivo;
- tocar um contrato sem System Change declarada gera aviso de preflight no diff;
- o estado SRP do projeto fica visível na interface;
- o T3 também funciona como host de comando dos agentes Devin (nuvem pela API e desktop em hosts SSH cadastráveis), com o harness do Devin executando e a DeepWiki importada para o `.srp/` — a ligação com uma conta Devin Max e a verificação em host SSH real ainda estão pendentes.

A main do fork é mantida sincronizada com o upstream e traz o caso de estudo, o portão de processo, o experimento comparativo e a fatia Devin.

**Prova comparativa (29/12/2026):** T3 puro × T3 com SRP, mesmas tarefas e mesmo modelo, critério pré-registrado e resultado publicado mesmo se o SRP não vencesse. Na rodada final, o braço puro quebrou 3 contratos sem declarar e o braço com SRP, 0, por cerca de US$ 0,41 no total. Limites declarados: n=1 por célula, modelo barato e a interface/thread geradora não exercitadas ponta a ponta — é uma demonstração, não validação geral. Detalhes e evidência em `docs/SRP-EXPERIMENT.md` no fork. O reconhecimento dos criadores do T3 só será pedido depois de validado, com a prova na mão.

## Princípios que sustentam a ideia

- **Identidade canônica única** — `urn:srp:{authority}:{type}:{local-id}`,
  autoridade em minúsculas, tipo fechado, versão fora da identidade
  (referência versionada usa `@versao`), identidade nunca reutilizada.
- **Registros legíveis por máquina** — manifesto `.srp/` em YAML ou JSON,
  exatamente um por repositório, com a mesma validação; conhecimento com
  procedência e confiança; contratos e decisões declarados.
- **Desconhecido formal** — o que ainda não se sabe entra com dono e condição
  de resolução, nunca preenchido por inferência silenciosa.
- **Descobrir não é autorizar** — descobrir estrutura e regras não concede
  permissão para alterar; autorização é ato separado, registrado e auditável.
- **Uma única verdade** — o repositório dono declara; consumidores citam.
  Citar não é declarar.
- **Mudança comunica impacto** — System Change declara intenção, afetados e
  consumidores antes de a quebra chegar a produção.
- **Provar antes de expandir** — cada regra carrega seu estado de prova;
  mecanismo local ou simulado nunca é apresentado como operação real.

## Especificação completa e validação rápida

A especificação integral v0.1.0 — 38 registros numerados: 31 partes vigentes
e 7 registros históricos, sem renumeração — está em
[`site/index.html`](site/index.html), fonte vigente do protocolo. Abra no
navegador: “Entenda a ideia” vem antes do material técnico; depois estão
Core Profile, perfis, glossário, schemas embutidos e conformidade. O índice
em [`docs/README.md`](docs/README.md) resume onde cada peça vive. Em caso de
divergência entre este README e a especificação, vale a especificação.

Para validar um repositório seu (Node.js 20+), a partir da raiz deste
repositório clonado:

```bash
cd validator
npm install
npm run build
node dist/src/cli.js validate /caminho/do/seu-repositorio
node dist/src/cli.js report /caminho/do/seu-repositorio
```

Resultado esperado num repositório conforme: `"ok": true` no `validate` e
`resultado: CONFORME` no `report`, ambos com código de saída `0`. Isso é
conferência estrutural do subconjunto implementado pelo validador de
referência — não é selo oficial nem prova de operação real.

## Estado honesto

O SRP v0.1.0 é um rascunho fundacional: a base local/simulada foi provada,
**operação real ainda não** — agente/modelo e custo reais, orquestrador e
interface com autenticação, infraestrutura em nuvem, repositórios reais
operando sob o protocolo e operação continuada seguem não provados.

Divergência de contagens registrada e **não harmonizada**: a especificação
conta 109 mecanismos e 152 regras (68 provadas, 79 parciais, 0 não provadas,
5 ainda não aplicáveis), com a regra de chaves de IA por usuário como decisão
D-11; uma contagem executável anterior registrou 153 regras (69 provadas),
com a mesma regra como mecanismo MEC-110. As duas contagens constam como
estão; reconciliar é decisão de classificação ainda pendente.

## Estrutura deste repositório

```text
.
├── README.md                  # este arquivo
├── CONTRIBUTING.md            # como contribuir
├── SECURITY.md                # como reportar vulnerabilidade
├── CHANGELOG.md
├── LICENSE                    # Apache-2.0 (schemas e validador)
├── NOTICE                     # créditos, mapa de licenças e reserva de nome/selo
├── TRADEMARK.md               # uso do nome SRP e selo de conformidade
├── LICENSES/
│   ├── Apache-2.0.txt
│   └── CC-BY-4.0.txt          # especificação e documentação
├── .srp/manifest.yaml         # manifesto SRP deste próprio repositório
├── site/
│   └── index.html             # especificação integral v0.1.0 (fonte vigente)
├── docs/
│   ├── README.md              # índice da documentação e da especificação
│   ├── como-aplicar.md        # guia passo a passo para aplicar no seu repositório
│   └── perfil-de-processo.md  # perfil de processo (rascunho aditivo PP-1 a PP-5)
├── templates/                 # .srp/ mínimo pronto para copiar e ajustar
├── schemas/                   # 82 schemas normativos + índice/registro
└── validator/                 # validador/CLI de referência (TypeScript)
    ├── src/                   # cli.ts + validator.ts
    └── examples/payment-api/  # exemplo mínimo normativo de uso
```

## Validador de referência

Requer Node.js 20 ou mais recente:

```bash
cd validator
npm install
npm run build
node dist/src/cli.js validate examples/payment-api   # exit 0, JSON estruturado
node dist/src/cli.js report examples/payment-api     # relatório legível + impacto
```

Códigos de saída: `0` conforme, `1` não conforme, `2` uso incorreto.
O exemplo `payment-api` é sintético e mínimo, só para demonstrar o uso;
não é suíte de testes nem prova de conformidade de implementação alguma.

## Licenças e créditos

O SRP é **open-source**, criado por **Marcus Frossard Teixeira**, titular dos
direitos sobre o material deste repositório. Os **créditos de autoria são
exigidos** em qualquer compartilhamento, adaptação ou redistribuição:

> SRP — Smart Repository Protocol, criado por Marcus Frossard Teixeira, licenciado sob CC BY 4.0 / Apache-2.0 conforme o material.

| Material | Licença | Crédito exigido |
|---|---|---|
| Especificação e documentação (`site/`, `docs/` e demais textos) | [CC BY 4.0](LICENSES/CC-BY-4.0.txt) | Atribuição a Marcus Frossard Teixeira, link para a licença e indicação de alterações, ao compartilhar o material (inclusive adaptado e para qualquer fim, inclusive comercial) |
| Schemas e validador (`schemas/`, `validator/`) | [Apache-2.0](LICENSE) | Preservar o aviso de copyright de Marcus Frossard Teixeira, o texto da licença e o [`NOTICE`](NOTICE) nas redistribuições |

Crédito é atribuição de autoria: não é propaganda, não exige destaque em
tela de produto e não significa endosso ou aprovação do autor ao uso feito
do material.

Implementar o protocolo é livre, inclusive em produto comercial ou fechado,
respeitadas as licenças e os créditos acima. O que **não** é concedido por
nenhuma delas:

- o nome **SRP / Smart Repository Protocol** e o **selo de conformidade**:
  dizer-se oficial ou certificado SRP exige passar nos testes oficiais de
  conformidade. Fork pode implementar; não pode se apresentar como oficial
  sem essa prova. Ver [`TRADEMARK.md`](TRADEMARK.md).

## Contribuir

Leia [`CONTRIBUTING.md`](CONTRIBUTING.md). Em resumo: ambiguidade na
especificação volta como pergunta para decisão, não como regra inventada;
e nenhuma regra muda de estado de prova sem evidência.
