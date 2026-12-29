# Templates SRP — copiar, trocar os valores, validar

Estes arquivos são um ponto de partida mínimo para aplicar o SRP num
repositório. O passo a passo completo está em
[`../docs/como-aplicar.md`](../docs/como-aplicar.md).

## Como usar

1. Copie a pasta `.srp/` daqui para a raiz do seu repositório.
2. Troque a autoridade de exemplo `srp.example.org` pela sua autoridade
   (seu domínio, em minúsculas) e `meu-repositorio` pelo nome do seu
   repositório, em todos os arquivos, sem mudar o formato
   `urn:srp:{authority}:{type}:{local-id}`.
3. Ajuste comandos, capacidades, dependências, contrato, regra de
   conhecimento e datas de exemplo para os valores reais do seu
   repositório. Não deixe valor de exemplo fingindo ser fato: o que você
   não sabe entra como desconhecido formal, não como texto inventado.
   Confira com `grep -RInE 'srp\.example\.org|meu-repositorio|Troque|troque' .srp`
   dentro do seu repositório — sem saída é o esperado.
4. Valide com o validador de referência (ver o guia). Um repositório
   montado só com estes templates, sem troca de valores, já passa na
   validação estrutural — isso prova a forma, não que os valores sejam
   verdadeiros no seu contexto.

## O que tem aqui

```text
.srp/
├── manifest.yaml          # identidade, capacidades, comandos, políticas
├── agent-contract.yaml    # o que um agente pode ler/propor/alterar, consulta prévia (PP-2) e portão de evidência (PP-1)
├── discovery.json         # descritor de descoberta (opcional)
├── identity/              # identidades estáveis dos componentes
├── knowledge/             # conhecimento com proveniência e confiança
├── contracts/             # contratos públicos versionados
└── changes/               # System Changes declaradas
```

Exatamente um manifesto por repositório: `manifest.yaml` **ou**
`manifest.json`, com o mesmo conteúdo e a mesma validação
(especificação, Parte 0.7, decisão D-09). Se preferir JSON, converta o
template para JSON mantendo os mesmos campos e apague o YAML.

Licença dos templates: Apache-2.0, como schemas e validador, com
créditos exigidos para Marcus Frossard Teixeira (ver `NOTICE` na raiz).
