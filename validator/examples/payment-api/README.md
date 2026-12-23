# payment-api (exemplo sintético)

Exemplo mínimo de repositório no perfil SRP, no formato normativo da
Parte 0.7: `.srp/manifest.yaml`, contrato do agente, identidade,
contrato, conhecimento, System Change e descritor de descoberta. Serve
para demonstrar o validador de referência e como referência de forma
dos registros. Para aplicar no seu repositório, use os templates em
`templates/` na raiz e o guia `docs/como-aplicar.md`.

A partir de `validator/`:

```bash
node dist/src/cli.js validate examples/payment-api
node dist/src/cli.js report examples/payment-api
```
