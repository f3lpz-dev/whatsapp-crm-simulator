import { prisma } from "../lib/prisma.js";

export const contactRepository = {
  upsertByPhone(name: string, phone: string) {
    return prisma.contact.upsert({
      where: { phone },
      create: { name, phone },
      update: { name },
    });
  },
};
