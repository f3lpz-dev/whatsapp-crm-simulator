# 003 - ESLint e Prettier para qualidade e formatação

**Status:** aceito
**Data:** 18/12/2026

## Contexto

O ADR 001 definiu a stack, mas não falou de ferramentas de qualidade de código. Com front e back no mesmo repositório, sem uma regra comum, cada arquivo acabaria com um estilo diferente, e erros simples (variável sem uso, dependência faltando num `useEffect`) só apareceriam rodando o app.

## Decisão

- **ESLint** com as regras recomendadas de JavaScript e TypeScript (`typescript-eslint`), as regras de hooks do React (`eslint-plugin-react-hooks`) e a do React Refresh, numa configuração só na raiz (`eslint.config.js`) para os dois apps.
- **Prettier** para a formatação, também na raiz, com o `eslint-config-prettier` desligando as regras do ESLint que brigariam com ele.
- Scripts na raiz: `npm run lint`, `npm run format` e `npm run format:check`. A CI roda o lint e o `format:check` a cada push e pull request.

## Alternativas consideradas

- **Só o ESLint, inclusive para formatação:** as regras de estilo do ESLint estão sendo descontinuadas, e o Prettier resolve formatação com quase nenhuma configuração.
- **Biome (lint e formatação numa ferramenta só):** é mais rápido, mas ainda não cobre as regras de hooks do React com a mesma maturidade, e o ESLint + Prettier é o padrão que mais gente conhece.
- **Sem ferramentas:** economizaria a configuração inicial, mas a revisão de código viraria discussão de estilo.

## Consequências

- Diferenças de formatação não aparecem mais nos diffs.
- As regras de hooks pegaram problemas reais durante o desenvolvimento (por exemplo, `setState` síncrono dentro de `useEffect`), que foram corrigidos em vez de silenciados.
- Um arquivo fora do padrão deixa a CI vermelha, então é preciso rodar `npm run format` antes do commit.
