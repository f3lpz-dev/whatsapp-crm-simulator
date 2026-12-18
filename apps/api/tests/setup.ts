import "./env.js";
import { afterAll, beforeEach } from "vitest";
import { prisma } from "../src/lib/prisma.js";

// Antes de CADA teste, começa com o banco vazio.
// Apagar os contatos apaga as mensagens junto (onDelete: Cascade, da #9).
beforeEach(async () => {
  await prisma.contact.deleteMany();
});

// No fim, fecha a conexão com o banco
afterAll(async () => {
  await prisma.$disconnect();
});
