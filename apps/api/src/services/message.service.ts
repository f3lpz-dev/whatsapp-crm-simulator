import { NotFoundError } from "../errors/app-error.js";
import { prisma } from "../lib/prisma.js";
import { contactRepository } from "../repositories/contact.repository.js";
import { messageRepository } from "../repositories/message.repository.js";

export async function listContactMessages(contactId: string, limit: number) {
  const contact = await contactRepository.findById(contactId);

  if (!contact) {
    throw new NotFoundError("Contato não encontrado");
  }

  const latest = await messageRepository.findLatestByContact(contactId, limit);

  // Vieram da mais nova para a mais velha: inverte para a ordem da conversa
  return latest.reverse();
}

export async function replyToContact(contactId: string, text: string) {
  const contact = await contactRepository.findById(contactId);

  if (!contact) {
    throw new NotFoundError("Contato não encontrado");
  }

  // "Ou tudo, ou nada": a mensagem e a mudança de status entram juntas no banco
  return prisma.$transaction(async (tx) => {
    const message = await messageRepository.create(
      { contact_id: contactId, direction: "OUTBOUND", content: text },
      tx,
    );

    // Regra do funil: se alguém respondeu, o contato não é mais novo
    if (contact.status === "NEW") {
      await contactRepository.updateStatus(contactId, "IN_PROGRESS", tx);
    }

    return message;
  });
}
