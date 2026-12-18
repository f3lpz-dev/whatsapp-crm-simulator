# Arquitetura

## Visão geral

O sistema tem três partes:

- **Simulador de WhatsApp:** faz o papel do celular do cliente junto com o provedor de WhatsApp. Envia mensagens e mostra as respostas.
- **Back-end (API):** recebe as mensagens pelo webhook, grava no banco e avisa os fronts em tempo real.
- **CRM:** tela do atendente, com a lista de contatos, o histórico de cada conversa e as respostas.

O simulador e o CRM ficam no mesmo app React, em rotas diferentes (`/whatsapp` e `/crm`), mas não se comunicam entre si. Tudo passa pelo back-end.

```mermaid
flowchart LR
  SIM[Simulador WhatsApp<br/>/whatsapp] -->|POST /webhook/whatsapp| API[Back-end<br/>Express + Socket.IO]
  API -->|WebSocket: resposta do atendente| SIM
  API <--> DB[(PostgreSQL)]
  CRM[CRM<br/>/crm] -->|REST: contatos, mensagens, status| API
  API -->|WebSocket: nova mensagem| CRM
```

## Fluxo de uma mensagem

```mermaid
sequenceDiagram
  participant C as Cliente (Simulador)
  participant A as Back-end
  participant D as PostgreSQL
  participant R as Atendente (CRM)

  C->>A: POST /webhook/whatsapp (name, phone, text)
  A->>A: valida o payload (Zod)
  A->>D: encontra ou cria o contato pelo telefone
  A->>D: grava a mensagem (direction: INBOUND)
  A-->>C: 200 OK
  A-->>R: WebSocket: nova mensagem
  R->>A: POST /contacts/:id/messages (resposta)
  A->>D: grava a mensagem (direction: OUTBOUND)
  A-->>C: WebSocket: resposta do atendente
```

## Modelo de dados

```mermaid
erDiagram
  CONTACTS ||--o{ MESSAGES : possui
  CONTACTS {
    uuid id
    string name
    string phone "único"
    enum status "NEW | IN_PROGRESS | CLOSED"
    timestamp created_at
    timestamp updated_at
  }
  MESSAGES {
    uuid id
    uuid contact_id
    enum direction "INBOUND | OUTBOUND"
    text content
    timestamp created_at
  }
```

- O **telefone (`phone`) é único**: a mesma pessoa enviando de novo não gera um contato duplicado.
- A **direção (`direction`)** separa as mensagens do cliente (`INBOUND`) das do atendente (`OUTBOUND`).
- Os nomes no banco e no código ficam em inglês. Na tela, os status aparecem em português (Novo, Em atendimento, Fechado).

## Organização do back-end (camadas)

```
routes        → define as URLs
controllers   → recebe a requisição e devolve a resposta
services      → regras de negócio (encontrar ou criar o contato, salvar a mensagem)
repositories  → acesso ao banco (Prisma)
```

## Endpoints planejados

| Método | Rota                     | Usado por | Descrição                      |
| ------ | ------------------------ | --------- | ------------------------------ |
| POST   | `/webhook/whatsapp`      | Simulador | Recebe uma mensagem do cliente |
| GET    | `/contacts`              | CRM       | Lista os contatos              |
| GET    | `/contacts/:id/messages` | CRM       | Histórico da conversa          |
| POST   | `/contacts/:id/messages` | CRM       | Resposta do atendente          |
| PATCH  | `/contacts/:id/status`   | CRM       | Altera o status do contato     |

## Estrutura do repositório

```
apps/
  api/          → back-end (Express, Prisma, Socket.IO)
  web/          → front-end (React, Vite, Tailwind)
docs/
  arquitetura.md
  decisoes/
docker-compose.yml
.env.example
README.md
```
