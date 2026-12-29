# Como aplicar o SRP no seu repositório

Guia prático para qualquer pessoa sair do zero e deixar um repositório
descrito no padrão SRP v0.1.0: manifesto, identidades, conhecimento,
contrato, mudança declarada e validação. A fonte normativa continua
sendo a especificação integral em [`../site/index.html`](../site/index.html);
este guia só organiza o caminho. Em caso de divergência, vale a
especificação.

SRP — Smart Repository Protocol, criado por Marcus Frossard Teixeira.
Documentação sob CC BY 4.0; schemas, templates e validador sob
Apache-2.0, com créditos exigidos (ver `NOTICE` na raiz).

## 1. O que você está aplicando

Um repositório guarda código, mas não guarda de forma estruturada o que
é preciso para alterá-lo com segurança: quem ele é, quais componentes
tem, quais contratos promete, de quem depende, quais regras não podem
quebrar, o que ainda não se sabe e o que um agente pode fazer sozinho.

O SRP adiciona essa camada numa pasta `.srp/` junto ao código:

```text
.srp/
├── manifest.yaml          # identidade, capacidades, comandos, políticas
├── agent-contract.yaml    # o que um agente pode ler/propor/alterar
├── discovery.json         # descritor de descoberta (opcional)
├── identity/              # identidades estáveis dos componentes
├── knowledge/             # conhecimento com proveniência e confiança
├── contracts/             # contratos públicos versionados
└── changes/               # System Changes declaradas
```

Você não precisa implementar o protocolo inteiro para começar. O
mínimo implementável do perfil de repositório é o **Core Profile 0.1**
(especificação, Parte 0.3): manifesto, identidade, conhecimento,
envelope, descoberta, autorização, evento, erro e serialização
canônica. Perfis como conversa entre agentes, deploy, design system ou
empresa são camadas opcionais, adotadas por perfil, versão, nível e
escopo — nunca como “compatível com SRP” em abstrato.

Princípios que valem em todos os passos:

- **Descobrir não é autorizar.** Ler a estrutura não concede permissão
  para alterar.
- **Uma única verdade.** O repositório dono declara; consumidor cita.
  Citar não é declarar.
- **Desconhecido formal.** O que não se sabe entra declarado, com dono
  e condição de resolução — nunca preenchido por inferência silenciosa.
- **Silêncio nunca aprova.** Aprovação é ato registrado.
- **Segredo só por referência.** Nenhum segredo em texto claro no `.srp/`.

## 2. O que instalar

Pré-requisitos: **Node.js 20 ou mais recente** e este repositório clonado
ou baixado. Todos os comandos deste guia partem da **raiz do clone do SRP**,
salvo indicação contrária. O validador de referência fica em
[`../validator/`](../validator/):

```bash
node --version          # precisa ser v20 ou mais recente
cd validator
npm install
npm run build
node dist/src/cli.js validate examples/payment-api
node dist/src/cli.js report examples/payment-api
cd ..
```

Resultado esperado: o `validate` imprime JSON com `"ok": true` e
`"errors": []`; o `report` imprime `resultado: CONFORME`. Ambos terminam
com código de saída `0`. Códigos de saída: `0` conforme, `1` não conforme,
`2` uso incorreto. Se `npm install` ou o build falhar, resolva isso antes
de aplicar os templates — sem validador rodando, você não tem como conferir
o resultado.

## 3. Comece pelos templates

Não comece de uma folha em branco. Copie a pasta `.srp/` de
[`../templates/`](../templates/) para a raiz do seu repositório:

```bash
# ainda na raiz do clone do SRP; troque o destino pelo seu repositório
cp -R templates/.srp /caminho/do/seu-repositorio/.srp
```

Depois troque, em todos os arquivos:

1. a autoridade de exemplo `srp.example.org` pela **sua autoridade** —
   seu domínio, em minúsculas;
2. `meu-repositorio` pelo nome do seu repositório;
3. comandos, capacidades, dependências, contrato e regra de
   conhecimento pelos valores reais;
4. as datas de exemplo (`2026-12-23T00:00:00Z`) pela data real de cada
   registro.

Conferência rápida de que não sobrou valor de exemplo esquecido:

```bash
grep -RInE 'srp\.example\.org|meu-repositorio|outro-repositorio|Troque|troque' \
  /caminho/do/seu-repositorio/.srp
```

Sem saída é o esperado depois da troca. Se o seu repositório ainda não tem
domínio próprio para usar como autoridade, registre isso como desconhecido
formal com dono e condição de resolução — não invente uma autoridade que
você não controla.

Um repositório montado só com os templates já passa na validação
estrutural. Isso prova a forma dos registros, não que os valores de
exemplo sejam verdadeiros no seu contexto.

## 4. Identidade: um formato único

Toda identidade SRP usa o mesmo formato (especificação, Parte 0.4,
decisão D-07; sintaxe canônica na Parte 0.9):

```text
urn:srp:{authority}:{type}:{local-id}
```

Exemplos:

```text
urn:srp:srp.example.org:repository:payment-api
urn:srp:srp.example.org:component:payment-api/authorization
urn:srp:srp.example.org:contract:payment-api/authorize
urn:srp:srp.example.org:schema:manifest@0.1.0
```

Regras:

- `authority` é o domínio de quem emite, em minúsculas. Nos exemplos
  do protocolo, a autoridade provisória é `srp.example.org`.
- `type` vem do registro fechado de tipos: `repository`, `component`,
  `agent`, `knowledge`, `contract`, `capability`, `policy`, `event`,
  `schema`, `profile`, entre outros. Tipo novo só entra por
  decisão/extensão registrada.
- Versão fica fora da identidade; referência versionada usa `@versao`.
- Identidade nunca é reutilizada para outra coisa. Mudar o nome de
  exibição não muda a identidade.

## 5. O manifesto

O manifesto é a porta de entrada: sem manifesto, não há repositório
SRP (Parte 0.7). Exatamente **um** dos dois arquivos, nunca os dois
(decisão D-09):

- `.srp/manifest.yaml`, ou
- `.srp/manifest.json`, com o mesmo conteúdo e a mesma validação.

Campos obrigatórios, no formato do schema normativo
[`../schemas/manifest.schema.json`](../schemas/manifest.schema.json):

| Campo | O que declarar |
|---|---|
| `srp.specification_version` | Versão completa da especificação: `"0.1.0"`. `"0.1"` é inválido aqui. |
| `repository.id` | Identidade canônica do repositório, tipo `repository`, sem versão. |
| `repository.name` | Nome de exibição. |
| `capabilities` | Capacidades declaradas, booleanas: `knowledge`, `semantic_graph`, `semantic_identity`, `contracts`, `federation`, `evidence`, `governance`. Declarar não concede acesso. |
| `commands` | `build`, `run`, `test`, `lint` exatos. `build`/`test` são strings não vazias; `run`/`lint` podem ser `null` explícito. Nunca omita nem invente comando. Declarar não autoriza executar. |

Campos opcionais importantes:

- `repository.description` e `repository.source` (`type`:
  `git`/`mercurial`/`subversion`/`none`, `default_branch`, `url`).
  Sem credenciais e sem endpoints de descoberta aqui.
- `paths`: onde vivem `identity`, `knowledge`, `contracts`,
  `decisions`, `changes`, `evidence`, `policies`, `dependencies`,
  quando fora do layout de referência. Caminhos relativos, sem `..`.
- `dependencies`: repositórios dos quais você depende, cada um com
  `id` canônico e, opcionalmente, `contracts` consumidos.
- `policies`: `reconciliation` (`manual`/`hybrid`/`automatic`) e
  `evidence_required` booleano.
- `agent`: `ownership_mode: "repository-scoped"` e `contract`
  apontando para `.srp/agent-contract.yaml`.

Propriedade desconhecida é inválida: os schemas são fechados.
Extensão só pelo mecanismo governado (`extensions` e capacidades
`x-{autoridade}.{nome}`), nunca como campo inventado.

## 6. Registros mínimos

Com o manifesto no lugar, declare o mínimo para o repositório se
explicar. Os templates já trazem um de cada:

### Identidade de componente — `.srp/identity/*.json`

Cada componente importante ganha identidade estável, para ser citado
por identidade, não por caminho de arquivo que pode mudar de lugar.

### Conhecimento — `.srp/knowledge/*.json`

Registre regras e fatos que não podem ser quebrados, no formato do
schema [`../schemas/knowledge-object.schema.json`](../schemas/knowledge-object.schema.json):
`id`, `type`, `schema`, `created_at`, `issuer`, `version` e
`definition` com `label` e `description`. Confiança usa a forma
canônica `{value, basis, assessor, assessed_at}` — confiança não é
verdade nem autorização. Conhecimento vencido deve ser sinalizado,
nunca apresentado como atual.

O validador também aceita o registro simplificado usado no exemplo
`payment-api` (`identity`, `category`, `title`, `provenance`,
`confidence`, `references`) para conferência rápida; para registro
novo, prefira a forma do schema.

### Contrato público — `.srp/contracts/*.json`

Declare cada promessa pública: `identity`, `provider` (componente que
fornece), `consumers` (repositórios que consomem), `version`,
`compatibility` (`compatible`/`breaking`/`unknown`) e `operations`.
Consumidor citado precisa estar declarado no manifesto, em
`dependencies`, ou em registro próprio — citar não é declarar.

### Mudança declarada — `.srp/changes/*.json`

Mudança em contrato público nasce como **System Change** (Parte 0.8):
`identity`, `title`, intenção em `description`, `affects` e
`consumers` por identidade, `compatibility`, `approval` e `rollback`.
Mudança `breaking` exige `approval: "human-approved"`. Sem intenção e
sem afetados declarados, é só um commit, não uma System Change.

### Contrato do agente — `.srp/agent-contract.yaml`

Declare o que um agente pode ler, propor e alterar, o que exige
aprovação humana, o que nunca pode fazer e quando deve parar e
perguntar. Sem contrato, o agente fica limitado a leitura; ausência
de política significa negar por padrão, não permissão.

### Descoberta — `.srp/discovery.json` (opcional)

O descritor de descoberta anuncia identidade, capacidades e versão do
protocolo para outros repositórios e agentes, no schema
[`../schemas/discovery-descriptor.schema.json`](../schemas/discovery-descriptor.schema.json).
O `repository_id` precisa ser igual ao `repository.id` do manifesto.
Descoberta não concede autorização, não executa operações e não
estabelece confiança. Endpoints vivem aqui, nunca no manifesto.

## 7. Validar e ler o relatório

Aponte o validador para o seu repositório:

```bash
# a partir da raiz do clone do SRP, com o validador já compilado (passo 2)
cd validator
node dist/src/cli.js validate /caminho/do/seu-repositorio
node dist/src/cli.js report /caminho/do/seu-repositorio
cd ..
```

- `validate` devolve JSON estruturado: `ok`, `checked` (arquivos
  conferidos), `errors` com código, caminho e mensagem, e `impact`
  das System Changes encontradas.
- `report` devolve o resumo legível: `CONFORME` ou `NÃO CONFORME`,
  arquivos verificados, erros e impacto.

O validador de referência confere, de forma determinística e sem rede
nem modelo de IA: manifesto YAML ou JSON no formato normativo,
identidades canônicas, duplicidades, referências que resolvem para
registros declarados, contratos, conhecimento, System Changes,
descritor de descoberta, existência do contrato do agente declarado e
padrões evidentes de segredo. Ele é uma conferência estrutural do
subconjunto implementado — não é a suíte oficial de conformidade nem
prova de operação real.

## 8. Erros comuns

| Sintoma | Causa provável | Correção |
|---|---|---|
| `".srp/manifest.yaml or .srp/manifest.json not found (exactly one is required)"` | Falta o manifesto, ou ele está fora de `.srp/` | Crie exatamente um manifesto em `.srp/` |
| `"both .srp/manifest.yaml and .srp/manifest.json present; exactly one manifest is allowed"` | Os dois formatos no mesmo repositório | Mantenha um só; não há precedência silenciosa |
| `'specification_version must be "0.1.0" for current material'` | Versão de perfil (`"0.1"`) no lugar da versão completa | Use `"0.1.0"` |
| `additional property ... not allowed` | Campo inventado em schema fechado | Remova o campo ou use extensão governada `x-...` |
| `"unknown closed-registry type ..." ou erro de identidade canônica` | Autoridade com maiúscula, tipo fora do registro, versão dentro da identidade | Use `urn:srp:{authority}:{type}:{local-id}`, versão só com `@versao` |
| `"unresolved consumer/reference ...: citing is not declaring"` | Contrato, consumidor ou referência citado sem declaração | Declare em `dependencies`, `identity/`, `contracts/` ou corrija a identidade |
| `"duplicate identity ... also declared in ..."` | Mesma identidade declarada em dois registros | Identidade é única e nunca reutilizada; corrija um dos registros |
| `"breaking change requires human-approved approval"` | System Change incompatível sem aprovação humana | Registre aprovação humana ou reclassifique a compatibilidade com evidência |
| `"discovery repository_id ... differs from manifest repository identity ..."` | Descritor aponta para outro repositório | Igual ao `repository.id` do manifesto |
| `"secret-like value present; secrets only by reference"` | Segredo em texto claro num registro | Remova o valor; segredo só por referência |

### Checklist antes de declarar pronto

- [ ] Exatamente um manifesto em `.srp/`, com a sua autoridade e comandos reais.
- [ ] Nenhum valor de exemplo sobrando (conferência com `grep` do passo 3).
- [ ] Contrato do agente declarado no manifesto e presente no caminho indicado.
- [ ] Contrato público com provider e consumidores declarados, não só citados.
- [ ] `validate` com `"ok": true` e `report` com `CONFORME`, saída `0`.
- [ ] O que você ainda não sabe está como desconhecido formal, não como fato.

## 9. Conformidade: o que declarar

Conformidade no SRP é sempre exata: **perfil, versão, nível e escopo**
(Parte 0.19). Declarar um nível sem passar nos testes correspondentes
é declaração falsa de conformidade.

Na prática, para um repositório começando:

1. Declare o manifesto e os registros mínimos deste guia.
2. Valide com o validador de referência até `ok: true`.
3. Declare apenas o que você provou: por exemplo, “perfil de
   repositório, Core Profile 0.1, manifesto e registros validados
   localmente” — sem dizer “oficial” ou “certificado”.
4. Adote perfis adicionais um a um (conversa entre agentes, deploy,
   design system, empresa), cada um com seus níveis e testes na
   especificação. Para a camada de processo — portão de evidência, consulta
   prévia, mudança por estágios aprovados, revisão em duas passadas e evals
   de conformidade — veja o [perfil de processo](perfil-de-processo.md)
   (rascunho aditivo, regras PP-1 a PP-5); os templates já trazem os campos
   correspondentes.

O nome SRP e o selo de conformidade são reservados: dizer-se oficial
ou certificado exige passar no processo de conformidade vigente (ver
[`../TRADEMARK.md`](../TRADEMARK.md)). Implementar sem o selo é livre,
inclusive comercialmente, mantidos os créditos e as licenças.

## 10. Por onde continuar na especificação

- **Entender a ideia:** abertura de [`../site/index.html`](../site/index.html),
  “Entenda a ideia”.
- **Mínimo implementável:** Parte 0.3, Core Profile 0.1.
- **Manifesto e `.srp/`:** Parte 0.7.
- **Identidade:** Parte 0.4 (decisão D-07) e Parte 0.9 (sintaxe
  canônica e registro fechado de tipos).
- **Mudança e impacto:** Parte 0.8, System Change.
- **Schemas:** [`../schemas/`](../schemas/), com índice em
  `schemas/index.json`.
- **Exemplo completo mínimo:** [`../validator/examples/payment-api/`](../validator/examples/payment-api/).

Estado honesto: o SRP v0.1.0 é um rascunho fundacional. A base
local/simulada foi provada; operação real — agente/modelo e custo
reais, infraestrutura, repositórios reais operando sob o protocolo e
operação continuada — ainda não. Validador conforme no seu
repositório é o começo da prova, não o fim dela.
