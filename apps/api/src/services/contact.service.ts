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
