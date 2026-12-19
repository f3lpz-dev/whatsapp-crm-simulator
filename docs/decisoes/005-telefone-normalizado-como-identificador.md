# 005 - Telefone normalizado como identificador do contato

**Status:** aceito
**Data:** 18/12/2026

## Contexto

No WhatsApp, quem identifica o cliente é o número de telefone. O mesmo número pode chegar escrito de jeitos diferentes (`+55 (11) 90000-0001`, `5511900000001`), e um número sem DDI é ambíguo. Se cada formato virasse um contato, a mesma pessoa apareceria duplicada no CRM. Pelo mesmo motivo, a resposta do atendente poderia não chegar ao simulador: a sala do Socket.IO tem o nome do telefone.

## Decisão

- O telefone é **normalizado para só dígitos**, com DDI + DDD + número (12 a 15 dígitos), antes de qualquer uso: no webhook (Zod com `transform`), ao entrar na sala do Socket.IO e no formulário do simulador.
- A coluna `phone` é **única** no banco, e o webhook faz **upsert** pelo telefone: encontra o contato ou cria um novo, atualizando o nome se ele mudou.
- O simulador valida com a mesma regra da API, para não aceitar algo que o webhook vai recusar. Quem garante a regra é a API.

## Alternativas consideradas

- **Guardar o telefone como veio:** simples, mas duplica contatos e quebra a entrega das respostas em tempo real.
- **Biblioteca de telefones (ex.: `libphonenumber-js`) com formato E.164:** valida número por país e seria o caminho num produto real. Para o simulador, a regra de dígitos e tamanho resolve, sem uma dependência a mais.
- **Identificar o contato por um id gerado no simulador:** não representaria a integração real, em que o provedor só manda o número.

## Consequências

- O mesmo número em formatos diferentes sempre cai no mesmo contato (há teste automático para isso).
- Números sem DDI são recusados com 400 e uma mensagem com exemplo.
- A regra existe em dois lugares (API e front). Se mudar, os dois precisam mudar juntos.
