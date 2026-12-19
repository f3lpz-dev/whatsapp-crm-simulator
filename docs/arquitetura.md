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
  A->>A: valida o payload (Zod) e normaliza o telefone
  A->>D: encontra ou cria o contato pelo telefone
  A->>D: grava a mensagem (direction: INBOUND)
  A-->>C: 200 OK
  A-->>R: WebSocket (sala crm): message:new
  R->>A: POST /contacts/:id/messages (resposta)
  A->>D: transação: grava a mensagem (OUTBOUND) e, se NEW, muda para IN_PROGRESS
  A-->>R: 201 Created
  A-->>C: WebSocket (sala do telefone): message:reply
  A-->>R: WebSocket (sala crm): contact:updated (se o status mudou)
```

Os eventos de WebSocket saem sempre **depois** de gravar no banco. Se a gravação falhar, nenhum aviso é enviado.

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
services      → regras de negócio (encontrar ou criar o contato, salvar a mensagem, regra do funil)
repositories  → acesso ao banco (Prisma)
realtime      → Socket.IO: salas e eventos (os services chamam, sem conhecer o Socket.IO)
```

Erros sempre voltam no mesmo formato: `{ "error": { "message": "...", "details": [...] } }`. O `details` só aparece em erros de validação, com `{ field, message }` de cada campo.

## Endpoints

| Método | Rota                     | Usado por | Corpo / parâmetros                            | Respostas                                      |
| ------ | ------------------------ | --------- | --------------------------------------------- | ---------------------------------------------- |
| GET    | `/health`                | Checagem  | —                                             | 200 `{ "status": "ok" }`                       |
| POST   | `/webhook/whatsapp`      | Simulador | `{ name, phone, text }`                       | 200 mensagem `INBOUND` · 400                   |
| GET    | `/contacts`              | CRM       | —                                             | 200 lista de contatos com `last_message`       |
| GET    | `/contacts/:id/messages` | CRM       | `?limit` (1 a 100, padrão 50)                 | 200 mensagens em ordem cronológica · 400 · 404 |
| POST   | `/contacts/:id/messages` | CRM       | `{ text }`                                    | 201 mensagem `OUTBOUND` · 400 · 404            |
| PATCH  | `/contacts/:id/status`   | CRM       | `{ status }` (`NEW`, `IN_PROGRESS`, `CLOSED`) | 200 contato atualizado · 400 · 404             |

- `phone` aceita qualquer formatação (`+55 (11) 90000-0001`), mas precisa ter DDI + DDD + número: 12 a 15 dígitos depois de normalizado.
- `:id` precisa ser um UUID. Um id mal formado retorna 400; um id que não existe retorna 404.
- O webhook responde 200 porque só confirma o recebimento, como um provedor real espera. As rotas do CRM que criam um recurso respondem 201.
- Responder um contato `NEW` muda o status para `IN_PROGRESS` automaticamente. `IN_PROGRESS` e `CLOSED` não mudam ao responder. No `PATCH`, qualquer transição é permitida.

Exemplo de item de `GET /contacts`:

```json
{
  "id": "4190bc0a-f954-4d2d-966b-1b8b3a3452cc",
  "name": "Ricardo Lima",
  "phone": "5511900000002",
  "status": "IN_PROGRESS",
  "last_message": {
    "content": "Perfeito. A montagem já está inclusa?",
    "direction": "INBOUND",
    "created_at": "2026-12-15T13:22:00.000Z"
  }
}
```

A lista vem ordenada por quem falou por último. Um contato sem mensagens tem `last_message: null` e vai para o fim.

## Tempo real (Socket.IO)

O Socket.IO roda no mesmo servidor e na mesma porta da API. O webhook é a **entrada** (HTTP); o WebSocket é a **saída**, por onde o servidor avisa os fronts (ADR 002).

### Salas

Uma sala é um grupo de conexões com nome. O servidor emite para a sala, e só quem está nela recebe.

| Sala              | Quem entra | Como entra                                                                        |
| ----------------- | ---------- | --------------------------------------------------------------------------------- |
| `crm`             | CRM        | emite `crm:join` ao conectar                                                      |
| `phone:<dígitos>` | Simulador  | emite `phone:join` com o telefone ao conectar; `phone:leave` ao trocar de usuário |

- O telefone é normalizado ao entrar na sala, igual ao webhook. Telefone inválido é ignorado.
- As salas se perdem quando a conexão cai. Por isso os fronts entram na sala dentro do evento `connect`, que dispara de novo na reconexão.

### Eventos

| Evento            | Quem recebe      | Quando                                                             | Payload                |
| ----------------- | ---------------- | ------------------------------------------------------------------ | ---------------------- |
| `message:new`     | sala `crm`       | chega uma mensagem pelo webhook                                    | `{ message, contact }` |
| `message:reply`   | sala do telefone | o atendente responde pelo `POST /contacts/:id/messages`            | `message`              |
| `contact:updated` | sala `crm`       | o status muda pelo `PATCH` ou pela mudança automática ao responder | `contact`              |

`message:new`:

```json
{
  "message": {
    "id": "8d47cf72-fb14-458c-bd28-c45953c874a9",
    "contact_id": "82a359be-44a8-4ac3-ba3c-86203c7a15ef",
    "direction": "INBOUND",
    "content": "Oi, quero saber o preço",
    "created_at": "2026-12-18T21:30:00.000Z"
  },
  "contact": {
    "id": "82a359be-44a8-4ac3-ba3c-86203c7a15ef",
    "name": "Ana",
    "phone": "5511988880001",
    "status": "NEW",
    "created_at": "2026-12-18T21:30:00.000Z",
    "updated_at": "2026-12-18T21:30:00.000Z"
  }
}
```

`message:reply`:

```json
{
  "id": "6805ebd9-0ba8-4887-a392-8a59a1a63639",
  "contact_id": "82a359be-44a8-4ac3-ba3c-86203c7a15ef",
  "direction": "OUTBOUND",
  "content": "Olá! Como posso ajudar?",
  "created_at": "2026-12-18T21:31:00.000Z"
}
```

`contact:updated`:

```json
{
  "id": "82a359be-44a8-4ac3-ba3c-86203c7a15ef",
  "name": "Ana",
  "phone": "5511988880001",
  "status": "IN_PROGRESS",
  "created_at": "2026-12-18T21:30:00.000Z",
  "updated_at": "2026-12-18T21:31:00.000Z"
}
```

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
