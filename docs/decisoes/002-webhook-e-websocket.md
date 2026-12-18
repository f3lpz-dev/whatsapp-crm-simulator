# 002 - Webhook para entrada e WebSocket para tempo real

**Status:** aceito
**Data:** 17/12/2026

## Contexto

O simulador precisa se comportar como o WhatsApp real enviando mensagens para o CRM. Ao mesmo tempo, o CRM precisa mostrar mensagens novas sem que o atendente atualize a página, e as respostas do atendente precisam aparecer no simulador.

Na vida real, quem envia as mensagens para o sistema é um provedor (como a WhatsApp Cloud API da Meta ou a Evolution API), por meio de um **webhook**: uma requisição HTTP POST para uma URL do nosso sistema sempre que chega uma mensagem.

## Decisão

1. **Entrada por webhook:** o simulador envia cada mensagem com `POST /webhook/whatsapp`, como um provedor real faria. O back-end valida o payload, encontra ou cria o contato pelo telefone e grava a mensagem.
2. **Saída em tempo real por WebSocket (Socket.IO):** quando uma mensagem é gravada, o back-end avisa o CRM. Quando o atendente responde, o back-end envia a resposta para o simulador.
3. **Simulador e CRM não se conhecem:** os dois só falam com o back-end, cada um pela sua "porta":
   - **Porta de integração:** `/webhook/whatsapp`, usada pelo simulador.
   - **Porta do CRM:** rotas REST (`/contacts`, `/contacts/:id/messages`), usadas pela tela do CRM.

## Alternativas consideradas

- **Polling (o front pergunta ao servidor a cada poucos segundos):** é simples, mas desperdiça requisições e tem atraso. Fica como plano B se o WebSocket der problema.
- **SSE (Server-Sent Events):** é mais simples que WebSocket, mas só envia do servidor para o cliente. Como o fluxo tem ida e volta, o WebSocket encaixa melhor.
- **Simulador gravando direto no banco ou chamando as rotas do CRM:** seria mais rápido de fazer, mas acoplaria o simulador ao CRM e não representaria uma integração real.

## Consequências

- Para trocar o simulador por um provedor real, basta adaptar o endpoint de webhook ao formato do provedor. O CRM não muda.
- O back-end precisa manter conexões WebSocket abertas, o que é tranquilo na escala do projeto.
- Próximos passos, se o volume crescer: processar os webhooks numa fila e validar a assinatura das requisições do provedor.
