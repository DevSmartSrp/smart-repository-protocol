# Contribuir com o SRP

O SRP é um protocolo open-source, criado por Marcus Frossard Teixeira:
implementar e propor melhorias é livre, com créditos de autoria ao autor
conforme as licenças do repositório (documentação CC BY 4.0; schemas e
validador Apache-2.0; ver `NOTICE`). Ao contribuir, você concorda em
licenciar sua contribuição nos mesmos termos do material alterado e em
preservar os avisos de copyright, licença e créditos existentes.

Este repositório publica somente o protocolo — especificação, schemas e o
validador de referência. Testes, fixtures e código de implementação que usa
o protocolo não entram aqui.

## Princípios que valem para qualquer contribuição

1. **Provar antes de expandir.** Regra nova ou mudança de regra entra com
   evidência. Nenhuma regra muda de estado de prova — provada, parcial, não
   provada, não aplicável ainda — sem evidência que sustente o novo estado.
   Mecanismo local ou simulado não prova operação real.
2. **Ambiguidade volta como pergunta.** Se uma implementação revelar
   ambiguidade na especificação, abra uma issue descrevendo a ambiguidade.
   Não invente a regra no código.
3. **Desconhecido formal, não inferência silenciosa.** O que não se sabe
   entra declarado como desconhecido, com dono e condição de resolução.
4. **Uma única verdade.** Não duplique conhecimento que tem dono em outro
   registro; cite. Citar não é declarar.
5. **Descobrir não é autorizar.** Mudanças que afetam autorização, contratos
   ou compatibilidade declaram o impacto e quem precisa aprovar.
6. **Divergências sinalizadas, nunca harmonizadas em silêncio.** Se
   encontrar contagem, nome ou regra divergente entre especificação e
   schemas, registre a divergência; a reconciliação é decisão explícita.

## Como propor

- **Ambiguidade ou erro na especificação:** issue com a parte/seção, o
  trecho e o caso concreto que quebra.
- **Mudança em schema:** declare a regra da especificação que o schema
  expressa e o impacto em quem já implementa; schema não inventa regra que
  a especificação não tem.
- **Validador de referência:** mudança mínima e determinística, sem rede e
  sem modelo de IA; declare no PR o comportamento antes/depois no exemplo
  `validator/examples/payment-api` e o que continua não provado.
- **Conformidade:** dizer-se oficial ou certificado SRP exige passar nos
  testes oficiais; o nome e o selo são reservados (ver `TRADEMARK.md`).
  Implementar sem o selo é livre e bem-vindo.

## O que não entra

Segredos ou credenciais (só por referência), dados pessoais, código de
terceiros redistribuído sem licença compatível e atribuição, testes e
fixtures, e qualquer material de operação ou dado de implementação que usa
o protocolo.
