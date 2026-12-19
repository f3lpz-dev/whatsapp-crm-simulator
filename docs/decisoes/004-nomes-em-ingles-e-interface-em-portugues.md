# 004 - Código em inglês, interface em português

**Status:** aceito
**Data:** 18/12/2026

## Contexto

O projeto é brasileiro, e quem usa o CRM fala português. Mas o código usa bibliotecas, palavras-chave e convenções em inglês, e misturar idiomas no mesmo nome (`getContatos`, `statusNovo`) deixa o código difícil de ler e de buscar.

## Decisão

- **Em inglês:** nomes de tabelas, colunas, enums, variáveis, funções, tipos, arquivos, rotas da API e eventos do Socket.IO. Exemplos: `contacts`, `direction`, `IN_PROGRESS`, `replyToContact`, `/contacts/:id/status`, `message:new`.
- **Em português:** tudo o que a pessoa vê (textos da tela, mensagens de erro da API e da validação), os comentários, a documentação, as issues e as mensagens de commit.
- A tradução dos valores para a tela fica num lugar só. Os status, por exemplo, ficam em `apps/web/src/components/crm/status.ts` (`NEW` → Novo, `IN_PROGRESS` → Em atendimento, `CLOSED` → Fechado).

## Alternativas consideradas

- **Tudo em português, inclusive o código:** aproxima o código do negócio, mas cria uma mistura inevitável com as bibliotecas (`prisma.contato.findMany`, `useState`) e foge do padrão da maioria dos projetos.
- **Tudo em inglês, inclusive a interface:** não faz sentido para um atendente brasileiro.

## Consequências

- Os valores que a API recebe e devolve (`NEW`, `IN_PROGRESS`, `CLOSED`) são diferentes do que a tela mostra. O front sempre envia o valor em inglês e só traduz na hora de exibir.
- As mensagens de erro da API já vêm em português, então o front pode mostrar o `error.message` direto para a pessoa.
