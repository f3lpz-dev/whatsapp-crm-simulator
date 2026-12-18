import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

// Instância única do Prisma Client: todo o código da API importa daqui.
export const prisma = new PrismaClient({ adapter });
