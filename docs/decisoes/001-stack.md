# 001 - Escolha da stack

**Status:** aceito
**Data:** 17/12/2026

## Contexto

O desafio pede um ambiente com front-end, back-end e banco de dados que simule o WhatsApp enviando mensagens para um CRM. O prazo é curto, então a stack precisa ser produtiva desde o primeiro dia e permitir mostrar o sistema funcionando de ponta a ponta.

## Decisão

| Camada         | Tecnologia                |
| -------------- | ------------------------- |
| Linguagem      | TypeScript (front e back) |
| Back-end       | Node.js + Express         |
| Tempo real     | Socket.IO                 |
| Validação      | Zod                       |
| ORM            | Prisma                    |
| Banco          | PostgreSQL                |
| Front-end      | React + Vite              |
| Rotas do front | React Router              |
| Estilo         | Tailwind CSS              |
| Testes         | Vitest + Supertest        |
| Infra          | Docker Compose            |
| CI             | GitHub Actions            |

## Motivos

- **TypeScript, Node.js e PostgreSQL:** são as tecnologias com que tenho mais familiaridade. Usar o que já domino deixa o tempo livre para a solução, e não para aprender ferramenta nova.
- **TypeScript nas duas pontas:** o mesmo formato de dados (contato, mensagem) é tipado no front e no back, o que reduz erros de integração.
- **Express:** é simples, conhecido e suficiente para uma API REST com um endpoint de webhook.
- **PostgreSQL:** os dados são relacionais (um contato tem muitas mensagens), e um único banco relacional atende com folga o volume do projeto.
- **Prisma:** traz migrations versionadas, tipos gerados a partir do schema e seed simples.
- **Zod:** valida o payload que chega no webhook. Um payload inválido recebe erro 400 em vez de quebrar a API.
- **React + Vite:** o CRM não precisa de SEO nem de renderização no servidor. O Vite tem setup rápido e leve.
- **React Router:** separa as duas telas (`/whatsapp` e `/crm`) dentro do mesmo app.
- **Tailwind CSS:** agiliza a criação de uma interface limpa sem gastar tempo com CSS.
- **Vitest + Supertest:** o Vitest tem a mesma sintaxe do Jest e funciona direto com Vite e TypeScript, então uso uma ferramenta de teste só no projeto inteiro. O Supertest testa as rotas da API.
- **Docker Compose:** quem for avaliar sobe a API, o front e o banco com um único comando.

## Alternativas consideradas

- **Next.js:** seria uma boa opção, mas o SSR não traz benefício aqui, e usar as API routes do Next como back-end dificultaria o WebSocket e misturaria as responsabilidades.
- **Jest:** funcionaria no back-end, mas exigiria configuração extra com TypeScript. O Vitest cobre front e back com a mesma sintaxe.

## Consequências

- O projeto fica em um monorepo com `apps/api` e `apps/web`.
- Toda a stack roda localmente via Docker, sem depender de serviços externos.
