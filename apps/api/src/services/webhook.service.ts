import { realtime } from "../realtime/socket.js";
import { contactRepository } from "../repositories/contact.repository.js";
import { messageRepository } from "../repositories/message.repository.js";
import type { WebhookPayload } from "../schemas/webhook.schema.js";

export async function receiveWhatsappMessage(payload: WebhookPayload) {
  const contact = await contactRepository.upsertByPhone(
    payload.name,
    payload.phone,
  );

  const message = await messageRepository.create({
    contact_id: contact.id,
    direction: "INBOUND",
    content: payload.text,
  });

  // Só avisa o CRM depois que tudo foi gravado
  realtime.newMessage(message, contact);

  return message;
}
