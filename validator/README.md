# Validador de referência do SRP

CLI determinístico em TypeScript que valida um repositório no perfil SRP
v0.1.0. Sem modelo de IA e sem rede.

Parte do repositório público do protocolo SRP, criado por
Marcus Frossard Teixeira (ver README e `NOTICE` na raiz; Apache-2.0).
Para aplicar o protocolo no seu repositório, siga o guia
[`../docs/como-aplicar.md`](../docs/como-aplicar.md) e os templates em
[`../templates/`](../templates/).

## Uso

Requer Node.js 20 ou mais recente:

```bash
npm install
npm run build
node dist/src/cli.js validate examples/payment-api   # exit 0, JSON estruturado
node dist/src/cli.js report examples/payment-api     # relatório legível + impacto
node dist/src/cli.js validate <seu-repositorio>      # qualquer repositório com .srp/
```

Códigos de saída: `0` conforme, `1` não conforme, `2` uso incorreto.

## O que ele confere

- Manifesto normativo `.srp/manifest.yaml` **ou** `.srp/manifest.json`
  — exatamente um, mesmo conteúdo e mesma validação (especificação,
  Parte 0.7, decisão D-09), no formato de
  `schemas/manifest.schema.json`. A forma plana antiga do exemplo
  continua aceita por compatibilidade; registro novo deve usar a forma
  normativa aninhada.
- Identidades canônicas `urn:srp:{authority}:{type}:{local-id}`,
  duplicidades e referências que resolvem para registros declarados
  (citar não é declarar).
- Registros em `.srp/identity/`, `.srp/contracts/`,
  `.srp/knowledge/` e `.srp/changes/`, descritor
  `.srp/discovery.json` quando presente, existência do contrato do
  agente declarado no manifesto e padrões evidentes de segredo.
- Impacto das System Changes: afetados, consumidores e risco.
- Campos opcionais do perfil de processo (`docs/perfil-de-processo.md`)
  quando presentes numa System Change: ciclo de vida por estágios aprovados
  (`lifecycle`), plano com caminhos exatos e evidência esperada (`plan`),
  alegações de conclusão com evidência e cobertura (`completion_claims`) e
  revisões em duas passadas com severidade (`reviews`; achado crítico em
  aberto bloqueia). Registros sem esses campos continuam válidos.

É uma conferência estrutural determinística do subconjunto
implementado. Não é a suíte oficial de conformidade, não executa os
comandos declarados no manifesto e não prova operação real.
`examples/payment-api/` é um exemplo mínimo e sintético, só para
demonstrar o uso. Este pacote não contém suíte de testes nem fixtures,
e validar o exemplo não é prova de conformidade de implementação
alguma — dizer-se oficial ou certificado SRP exige os testes oficiais
(ver `TRADEMARK.md` na raiz).
