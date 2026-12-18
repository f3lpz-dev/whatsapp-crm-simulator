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
};
