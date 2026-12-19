import { NotFoundError } from "../errors/app-error.js";
import { prisma } from "../lib/prisma.js";
import { realtime } from "../realtime/socket.js";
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
  const { message, updatedContact } = await prisma.$transaction(async (tx) => {
    const message = await messageRepository.create(
      { contact_id: contactId, direction: "OUTBOUND", content: text },
      tx,
    );

    // Regra do funil: se alguém respondeu, o contato não é mais novo
    const updatedContact =
      contact.status === "NEW"
        ? await contactRepository.updateStatus(contactId, "IN_PROGRESS", tx)
        : null;

    return { message, updatedContact };
  });

  // Os avisos saem só depois que a transação terminou
  realtime.reply(contact.phone, message);
  if (updatedContact) {
    realtime.contactUpdated(updatedContact);
  }

  return message;
}
