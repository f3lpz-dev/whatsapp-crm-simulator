# WhatsApp → CRM Simulator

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

## Status

- [x] Definição de stack e arquitetura
- [ ] Base do projeto (Docker, Postgres)
- [ ] Webhook de entrada
- [ ] Simulador de WhatsApp
- [ ] CRM: lista de contatos e histórico
- [ ] Tempo real e resposta pelo CRM
- [ ] Status do contato (Novo, Em atendimento, Fechado)

## Como rodar

🚧 Em construção.
