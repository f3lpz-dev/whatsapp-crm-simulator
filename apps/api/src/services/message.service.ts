import { NotFoundError } from "../errors/app-error.js";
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
