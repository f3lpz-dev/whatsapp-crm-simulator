import { prisma } from "../lib/prisma.js";

export const contactRepository = {
  upsertByPhone(name: string, phone: string) {
    return prisma.contact.upsert({
      where: { phone },
      create: { name, phone },
      update: { name },
    });
  },

  // Todos os contatos, cada um com a SUA última mensagem (só 1, a mais recente)
  findAllWithLastMessage() {
    return prisma.contact.findMany({
      include: {
        messages: {
          orderBy: { created_at: "desc" },
          take: 1,
          select: { content: true, direction: true, created_at: true },
        },
      },
    });
  },

  // Um contato pelo id, ou null se não existir
  findById(id: string) {
    return prisma.contact.findUnique({ where: { id } });
  },
};
