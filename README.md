# WhatsApp → CRM Simulator

[![CI](https://github.com/f3lpz-dev/whatsapp-crm-simulator/actions/workflows/ci.yml/badge.svg)](https://github.com/f3lpz-dev/whatsapp-crm-simulator/actions/workflows/ci.yml)

Ambiente simples de mensageria que simula o WhatsApp enviando mensagens para um CRM.
Projeto desenvolvido para o processo seletivo de Analista de Implementação.

## Como funciona

- **Simulador de WhatsApp:** o cliente informa nome e telefone e envia mensagens.
- **Back-end:** recebe as mensagens por um webhook, como se fosse a integração com o WhatsApp, e salva no banco.
- **CRM:** lista os contatos e mostra o histórico de cada conversa.

## Stack

| Camada    | Tecnologia         | Por quê                                                                         |
| --------- | ------------------ | ------------------------------------------------------------------------------- |
| Linguagem | TypeScript         | Tipagem no front e no back; é a linguagem com que tenho mais familiaridade      |
| Back-end  | Node.js + Express  | Stack que já uso no dia a dia; simples e rápida para criar APIs                 |
| Banco     | PostgreSQL         | Banco relacional que já domino; os dados (contatos e mensagens) são relacionais |
| Front-end | React + Vite       | Setup rápido e leve; não há necessidade de SSR                                  |
| Rotas     | React Router       | Separa as telas do simulador e do CRM no mesmo app                              |
| Estilo    | Tailwind CSS       | Agiliza a criação de uma interface limpa                                        |
| Testes    | Vitest + Supertest | Testes rápidos e com a mesma ferramenta no front e no back                      |
| Infra     | Docker Compose     | Sobe todo o projeto com um comando                                              |

## Wireframes

O layout das duas telas foi desenhado antes do código, em baixa fidelidade (estrutura e hierarquia, sem cores). Os arquivos ficam versionados em [`docs/wireframes/`](docs/wireframes/), em SVG, e abrem direto no GitHub, sem login.

**Simulador de WhatsApp:** identificação (com erro de validação), chat, conversa vazia e falha no envio.

![Wireframe do simulador de WhatsApp](docs/wireframes/simulador.svg)

**CRM:** nenhum contato ainda, nenhum contato selecionado e contato selecionado.

![Wireframe do CRM](docs/wireframes/crm.svg)

## Status

- [x] Definição de stack e arquitetura
- [x] Base do projeto (Docker, Postgres)
- [x] Banco de dados (Prisma, migrations e seed)
- [ ] Webhook de entrada
- [ ] Simulador de WhatsApp
- [ ] CRM: lista de contatos e histórico
- [ ] Tempo real e resposta pelo CRM
- [ ] Status do contato (Novo, Em atendimento, Fechado)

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

### Scripts úteis

Rode sempre na raiz do projeto.

| Comando                | O que faz                                       |
| ---------------------- | ----------------------------------------------- |
| `npm run dev`          | Sobe a API e o front em modo de desenvolvimento |
| `npm run seed`         | Popula o banco com os dados de exemplo          |
| `npm run lint`         | Procura erros no código com o ESLint            |
| `npm run format`       | Formata o código com o Prettier                 |
| `npm run format:check` | Só verifica a formatação, sem alterar nada      |
