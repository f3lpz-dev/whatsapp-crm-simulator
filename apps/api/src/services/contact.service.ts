import { NotFoundError } from "../errors/app-error.js";
import type { ContactStatus } from "../generated/prisma/client.js";
import { realtime } from "../realtime/socket.js";
import { contactRepository } from "../repositories/contact.repository.js";

export async function listContacts() {
  const contacts = await contactRepository.findAllWithLastMessage();

  const list = contacts.map((contact) => ({
    id: contact.id,
    name: contact.name,
    phone: contact.phone,
    status: contact.status,
    // Sem mensagem nenhuma, a prévia fica null
    last_message: contact.messages[0] ?? null,
  }));

  // Quem falou por último vem primeiro. Sem mensagem conta como 0, e vai para o fim.
  return list.sort(
    (a, b) =>
      (b.last_message?.created_at.getTime() ?? 0) -
      (a.last_message?.created_at.getTime() ?? 0),
  );
}

// Qualquer transição é permitida, inclusive reabrir um contato fechado
export async function updateContactStatus(
  contactId: string,
  status: ContactStatus,
) {
  const contact = await contactRepository.findById(contactId);

  if (!contact) {
    throw new NotFoundError("Contato não encontrado");
  }

  const updated = await contactRepository.updateStatus(contactId, status);

  realtime.contactUpdated(updated);

  return updated;
}
