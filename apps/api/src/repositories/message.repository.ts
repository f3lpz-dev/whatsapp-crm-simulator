import type { MessageDirection, Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

type CreateMessageData = {
  contact_id: string;
  direction: MessageDirection;
  content: string;
};

export const messageRepository = {
  // Pode rodar dentro de uma transação: é só passar o "tx" como segundo parâmetro
  create(data: CreateMessageData, db: Prisma.TransactionClient = prisma) {
    return db.message.create({ data });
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
