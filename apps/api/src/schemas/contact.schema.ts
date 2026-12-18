import { z } from "zod";

// O :id da URL precisa ser um UUID
export const contactIdParamsSchema = z.object({
  id: z.uuid("O id do contato é inválido"),
});

// ?limit=N: opcional, de 1 a 100. Sem ele, vale 50.
export const messagesQuerySchema = z.object({
  limit: z.coerce
    .number({ error: "O limit precisa ser um número" })
    .int("O limit precisa ser um número inteiro")
    .min(1, "O limit precisa ser no mínimo 1")
    .max(100, "O limit pode ser no máximo 100")
    .default(50),
});

// Corpo da resposta do atendente: { text }
export const replyMessageSchema = z.object({
  text: z
    .string({ error: "Informe a mensagem" })
    .trim()
    .min(1, "A mensagem não pode estar vazia"),
});
