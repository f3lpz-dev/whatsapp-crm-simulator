# WhatsApp → CRM Simulator

[![CI](https://github.com/f3lpz-dev/whatsapp-crm-simulator/actions/workflows/ci.yml/badge.svg)](https://github.com/f3lpz-dev/whatsapp-crm-simulator/actions/workflows/ci.yml)

Ambiente de mensageria que simula o WhatsApp enviando mensagens para um CRM, com resposta do atendente e atualização em tempo real nas duas telas.
Projeto desenvolvido para o processo seletivo de Analista de Implementação.

## Como funciona

O sistema tem três partes, que só conversam pelo back-end:

- **Simulador de WhatsApp (`/whatsapp`):** faz o papel do celular do cliente e do provedor de WhatsApp. O cliente informa nome e telefone e envia mensagens, que entram no sistema por um **webhook**, como numa integração real. As respostas do atendente chegam na hora.
- **Back-end (API):** recebe o webhook, valida os dados, encontra ou cria o contato pelo telefone e grava a mensagem. Avisa os fronts em tempo real por **WebSocket** (Socket.IO).
- **CRM (`/crm`):** tela do atendente, com a lista de contatos, o histórico de cada conversa, a resposta ao cliente e o status do atendimento (Novo, Em atendimento, Fechado).

```mermaid
flowchart LR
  SIM[Simulador WhatsApp<br/>/whatsapp] -->|POST /webhook/whatsapp| API[Back-end<br/>Express + Socket.IO]
  API -->|WebSocket: resposta do atendente| SIM
  API <--> DB[(PostgreSQL)]
  CRM[CRM<br/>/crm] -->|REST: contatos, mensagens, status| API
  API -->|WebSocket: nova mensagem, status| CRM
```

Regra de negócio: quando o atendente responde um contato **Novo**, ele passa para **Em atendimento** sozinho. O fluxo completo, com o diagrama de sequência, está em [`docs/arquitetura.md`](docs/arquitetura.md).

## Stack

| Camada     | Tecnologia         | Por quê                                                                                                      |
| ---------- | ------------------ | ------------------------------------------------------------------------------------------------------------ |
| Linguagem  | TypeScript         | Tipagem no front e no back; os mesmos formatos de dados (contato, mensagem) dos dois lados                   |
| Back-end   | Node.js + Express  | Stack que já uso no dia a dia; simples e suficiente para uma API REST com webhook                            |
| Tempo real | Socket.IO          | Conexão aberta nos dois sentidos, com salas (uma por telefone e uma para o CRM) e reconexão automática       |
| Validação  | Zod                | Valida o que chega na API; dado inválido vira erro 400 com a mensagem do campo, em vez de quebrar a API      |
| ORM        | Prisma             | Migrations versionadas, tipos gerados a partir do schema, transações e seed simples                          |
| Banco      | PostgreSQL         | Os dados são relacionais (um contato tem muitas mensagens), e é o banco que já domino                        |
| Front-end  | React + Vite       | Setup rápido e leve; o CRM não precisa de SSR                                                                |
| Rotas      | React Router       | Separa as telas do simulador e do CRM no mesmo app                                                           |
| Estilo     | Tailwind CSS       | Agiliza a criação de uma interface limpa                                                                     |
| Testes     | Vitest + Supertest | Rápidos, com sintaxe do Jest e TypeScript sem configuração extra; o Supertest chama as rotas sem subir porta |
| Qualidade  | ESLint + Prettier  | O ESLint acha erros (inclusive nas regras dos hooks do React); o Prettier acaba com discussão de formatação  |
| Infra      | Docker Compose     | Sobe o banco, a API e o front com um comando                                                                 |
| CI         | GitHub Actions     | Roda lint, formatação, tipos e testes (com Postgres) a cada push e pull request, numa máquina limpa          |

## Wireframes

O layout das duas telas foi desenhado antes do código, em baixa fidelidade (estrutura e hierarquia, sem cores). Os arquivos ficam versionados em [`docs/wireframes/`](docs/wireframes/), em SVG, e abrem direto no GitHub, sem login.

**Simulador de WhatsApp:** identificação (com erro de validação), chat, conversa vazia e falha no envio.

![Wireframe do simulador de WhatsApp](docs/wireframes/simulador.svg)

**CRM:** nenhum contato ainda, nenhum contato selecionado e contato selecionado.

![Wireframe do CRM](docs/wireframes/crm.svg)

## Status

- [x] Definição de stack e arquitetura
- [x] Base do projeto (Docker, Postgres, ESLint, Prettier)
- [x] Banco de dados (Prisma, migrations e seed)
- [x] Webhook de entrada, com validação e normalização do telefone
- [x] CRM: lista de contatos e histórico
- [x] Resposta do atendente e status do contato (Novo, Em atendimento, Fechado)
- [x] Tempo real nas duas telas (Socket.IO)
- [x] Simulador de WhatsApp
- [x] Testes automáticos da API (19 testes) e CI com GitHub Actions
- [x] Wireframes e documentação

## Como rodar

### Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) com Docker Compose
- Git
- Node.js 24 e npm, **só** para rodar fora do Docker (desenvolvimento, lint e formatação)

### Subindo com Docker

```bash
git clone https://github.com/f3lpz-dev/whatsapp-crm-simulator.git
cd whatsapp-crm-simulator
cp .env.example .env
docker compose up --build
```

A primeira vez demora um pouco, porque o Docker baixa as imagens e instala as dependências. O projeto está pronto quando o log mostrar `API rodando em http://localhost:3333` e o endereço do Vite.

| O quê                 | URL                            |
| --------------------- | ------------------------------ |
| Simulador de WhatsApp | http://localhost:5173/whatsapp |
| CRM                   | http://localhost:5173/crm      |
| API (health check)    | http://localhost:3333/health   |

O `.env` traz valores de desenvolvimento e funciona sem nenhuma alteração.

### Trocando mensagens entre as duas telas

1. Abra o **CRM** e o **simulador** lado a lado, em duas janelas.
2. No simulador, informe um nome e um telefone com DDI (ex.: `5511912345678`) e envie uma mensagem.
3. A mensagem aparece no CRM na hora, com o contato no topo da lista e o status **Novo**.
4. No CRM, abra o contato e responda. A resposta aparece no simulador, e o contato passa para **Em atendimento**.
5. Mude o status pelo seletor no topo da conversa (por exemplo, para **Fechado**).

Para testar o isolamento, abra um segundo simulador numa janela anônima, com outro telefone: cada um recebe só as respostas que são para ele.

Ao subir, a API aplica sozinha as migrations pendentes (`prisma migrate deploy`), então as tabelas já são criadas na primeira vez.

### Dados de exemplo (seed)

Para o CRM não começar vazio, o seed cria 3 contatos de exemplo, um em cada status, com conversas do setor moveleiro. Com os containers rodando:

```bash
docker compose exec api npm run seed -w apps/api
```

Pode rodar quantas vezes quiser: os contatos de exemplo e as mensagens deles são recriados, sem duplicar nada.

### Parando e zerando o ambiente

```bash
docker compose down      # para os containers e mantém os dados
docker compose down -v   # para e APAGA os dados do banco
```

> ⚠️ O `-v` remove o volume do Postgres: todos os contatos e mensagens são apagados.

### Desenvolvimento sem Docker nos apps

Para editar o código com recarregamento automático, rode os apps na sua máquina e só o banco no Docker:

```bash
npm install
docker compose up -d db
npm run migrate:deploy -w apps/api   # cria as tabelas no banco
npm run seed                         # opcional: dados de exemplo
npm run dev
```

O `npm run dev` sobe a API e o front juntos, nas mesmas URLs acima. Se os containers da `api` e do `web` estiverem rodando, pare-os antes com `docker compose stop api web`, para liberar as portas.

### Testes automáticos

Os testes da API rodam num banco separado (`crm_test`), criado e migrado sozinho na primeira vez. Uma trava impede que eles rodem no banco de desenvolvimento, porque cada teste apaga os dados. Com o banco no ar (`docker compose up -d db`):

```bash
npm install
npm test
```

São 19 testes: o webhook (criação do contato, telefone em formatos diferentes, payloads inválidos), a resposta do atendente com a regra do status e o `PATCH` de status. A CI roda os mesmos testes a cada push.

### Scripts úteis

Rode sempre na raiz do projeto.

| Comando                          | O que faz                                       |
| -------------------------------- | ----------------------------------------------- |
| `npm run dev`                    | Sobe a API e o front em modo de desenvolvimento |
| `npm run seed`                   | Popula o banco com os dados de exemplo          |
| `npm test`                       | Roda os testes da API no banco `crm_test`       |
| `npm run lint`                   | Procura erros no código com o ESLint            |
| `npm run format`                 | Formata o código com o Prettier                 |
| `npm run format:check`           | Só verifica a formatação, sem alterar nada      |
| `npm run typecheck --workspaces` | Confere os tipos da API e do front              |

## API

| Método | Rota                     | Usado por | O que faz                                                    |
| ------ | ------------------------ | --------- | ------------------------------------------------------------ |
| POST   | `/webhook/whatsapp`      | Simulador | Recebe a mensagem do cliente (`{ name, phone, text }`)       |
| GET    | `/contacts`              | CRM       | Lista os contatos com a última mensagem, do mais recente     |
| GET    | `/contacts/:id/messages` | CRM       | Histórico da conversa, em ordem cronológica                  |
| POST   | `/contacts/:id/messages` | CRM       | Resposta do atendente (`{ text }`)                           |
| PATCH  | `/contacts/:id/status`   | CRM       | Muda o status (`{ status }`: `NEW`, `IN_PROGRESS`, `CLOSED`) |
| GET    | `/health`                | —         | Confere se a API está no ar                                  |

Eventos em tempo real: `message:new` e `contact:updated` (para o CRM) e `message:reply` (só para o telefone do cliente). O corpo de cada rota, os códigos de resposta, as salas do Socket.IO e exemplos de payload estão em [`docs/arquitetura.md`](docs/arquitetura.md).

## Decisões

As decisões técnicas estão registradas como ADRs (Architecture Decision Records) em [`docs/decisoes/`](docs/decisoes/):

- [001 - Escolha da stack](docs/decisoes/001-stack.md)
- [002 - Webhook para entrada e WebSocket para tempo real](docs/decisoes/002-webhook-e-websocket.md)
- [003 - ESLint e Prettier para qualidade e formatação](docs/decisoes/003-eslint-e-prettier.md)
- [004 - Código em inglês, interface em português](docs/decisoes/004-nomes-em-ingles-e-interface-em-portugues.md)
- [005 - Telefone normalizado como identificador do contato](docs/decisoes/005-telefone-normalizado-como-identificador.md)
- [006 - Testes da API com banco real separado](docs/decisoes/006-testes-com-banco-real-separado.md)
- [007 - Wireframes em SVG versionado, em vez de Figma](docs/decisoes/007-wireframes-em-svg.md)

## Estrutura do repositório

```
apps/
  api/            → back-end: routes → controllers → services → repositories, realtime (Socket.IO)
    prisma/       → schema, migrations e seed
    tests/        → testes com Vitest + Supertest
  web/            → front-end: páginas /whatsapp e /crm, componentes e cliente da API
docs/
  arquitetura.md  → endpoints, eventos, diagramas
  decisoes/       → ADRs
  wireframes/     → wireframes das duas telas
.github/workflows → CI
docker-compose.yml
```

## Limitações conhecidas

- **CRM sem login:** qualquer pessoa com acesso à URL vê e responde as conversas.
- **Webhook sem assinatura:** a API não confere se a requisição veio mesmo de um provedor.
- **Conversa do simulador só na memória:** ao recarregar a página do simulador, a conversa recomeça vazia (a identificação continua). Ele não busca o histórico de propósito, porque essa rota é do CRM (ADR 002). No CRM, o histórico completo fica salvo.
- **Histórico limitado às últimas 50 mensagens** por conversa no CRM (a API aceita até 100 com `?limit`). Não há paginação para mensagens mais antigas, nem na lista de contatos.
- **Tempo real só com um servidor:** as salas do Socket.IO ficam na memória do processo. Com mais de uma instância da API, seria preciso um adapter (ex.: Redis).

## O que eu faria com mais tempo

- **Fila para os webhooks** (ex.: BullMQ com Redis): responder 200 na hora e processar depois, com nova tentativa em caso de falha. Assim um pico de mensagens ou uma queda do banco não perde nada.
- **Validação da assinatura do provedor** no webhook (ex.: o `X-Hub-Signature-256` da Meta) e idempotência pelo id da mensagem do provedor, para não gravar a mesma mensagem duas vezes.
- **Autenticação no CRM**, com usuários atendentes e registro de quem respondeu cada mensagem.
- **Paginação** do histórico (rolagem infinita) e da lista de contatos, além de busca por nome ou telefone.
- **Testes do front** (React Testing Library) e um teste de ponta a ponta (Playwright) do fluxo simulador → CRM → simulador.
- **Indicadores de atendimento:** contador de não lidas, tempo até a primeira resposta e filtro por status.
