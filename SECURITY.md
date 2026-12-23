# Segurança

## Reportar uma vulnerabilidade

Use o relato privado de vulnerabilidades do GitHub neste repositório
(**Security → Report a vulnerability**). Não abra issue pública com detalhe
explorável antes da correção.

Descreva: onde está o problema (arquivo/regra da especificação, schema ou
validador), o impacto e como reproduzir. Relato de ambiguidade de
especificação com impacto de segurança segue o mesmo caminho.

## Escopo e limites honestos

- Este repositório contém somente o protocolo SRP 0.1.0: especificação,
  schemas normativos e um validador/CLI de referência com exemplo mínimo.
  Não há serviço hospedado, autenticação de produção, dado de terceiros nem
  código de produto aqui.
- O validador é determinístico e somente leitura sobre o repositório
  validado: segredos só entram por referência, e valor com cara de segredo
  em registro SRP é erro de validação, nunca ecoado como credencial válida.
  Se encontrar um caminho em que valor de segredo seja aceito, copiado ou
  impresso, isso é vulnerabilidade — reporte.
- Descobrir não é autorizar: qualquer comportamento em que descoberta de
  estrutura, contrato ou regra conceda, por si só, permissão de alteração é
  defeito de segurança do desenho, não funcionalidade.
