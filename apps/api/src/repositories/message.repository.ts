import type { MessageDirection } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

type CreateMessageData = {
  contact_id: string;
  direction: MessageDirection;
  content: string;
};

export const messageRepository = {
  create(data: CreateMessageData) {
    return prisma.message.create({ data });
  },

  // As N mensagens MAIS RECENTES de um contato (vêm da mais nova para a mais velha)
  findLatestByContact(contactId: string, limit: number) {
    return prisma.message.findMany({
      where: { contact_id: contactId },
      orderBy: { created_at: "desc" },
      take: limit,
    });
  },
};
