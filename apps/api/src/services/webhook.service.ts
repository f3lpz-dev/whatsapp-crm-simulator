import { contactRepository } from "../repositories/contact.repository.js";
import { messageRepository } from "../repositories/message.repository.js";
import type { WebhookPayload } from "../schemas/webhook.schema.js";

export async function receiveWhatsappMessage(payload: WebhookPayload) {
  const contact = await contactRepository.upsertByPhone(
    payload.name,
    payload.phone,
  );

  return messageRepository.create({
    contact_id: contact.id,
    direction: "INBOUND",
    content: payload.text,
  });
}
