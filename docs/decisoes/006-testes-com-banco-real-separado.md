# 006 - Testes da API com banco real separado

**Status:** aceito
**Data:** 18/12/2026

## Contexto

O valor da API está nas regras que dependem do banco: o upsert do contato pelo telefone, o `onDelete: Cascade`, a transação que grava a resposta e muda o status. Testar com o banco simulado (mocks) deixaria justamente essas partes de fora. Por outro lado, os testes precisam começar sempre do zero, e apagar dados no banco de desenvolvimento seria um desastre.

## Decisão

- Os testes rodam contra um **PostgreSQL de verdade**, no banco `crm_test`, apontado por `DATABASE_URL_TEST`.
- Uma **trava** em `apps/api/tests/env.ts` recusa rodar se o nome do banco não terminar em `_test`.
- Antes de todos os testes, o `globalSetup` aplica as migrations (e o Prisma cria o banco se ele não existir). Antes de cada teste, os contatos são apagados, e as mensagens vão junto pelo cascade.
- Os arquivos de teste rodam em sequência (`fileParallelism: false`), porque dividem o mesmo banco.
- Os testes chamam as rotas com o Supertest, direto no `app` do Express, sem subir porta e sem o Socket.IO. Os emits viram "não faz nada" quando o servidor de tempo real não foi iniciado.
- Na CI, o banco é um serviço do GitHub Actions com credenciais descartáveis.

## Alternativas consideradas

- **Mocks do Prisma:** testes mais rápidos, mas não pegam erro de query, de constraint ou de transação.
- **SQLite em memória:** rápido e sem Docker, mas é outro banco, com outros tipos e comportamentos (enum, UUID).
- **Testcontainers (um container novo por execução):** isolamento total, mas mais lento e com mais uma dependência. O banco `_test` no mesmo Postgres do Compose resolve.

## Consequências

- Para rodar os testes localmente, o Postgres do Compose precisa estar no ar.
- Os testes cobrem o caminho real, da rota ao banco. Ao desligar de propósito a regra `NEW` → `IN_PROGRESS`, um teste falhou, como esperado.
- Os testes não podem rodar em paralelo entre arquivos.
