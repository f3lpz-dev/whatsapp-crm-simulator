import { z } from "zod";
import { normalizePhone } from "../utils/phone.js";

export const webhookSchema = z.object({
  name: z.string({ error: "Informe o nome" }).trim().min(1, "Informe o nome"),
  phone: z
    .string({ error: "Informe o telefone" })
    .transform(normalizePhone)
    .pipe(
      z
        .string()
        .regex(
          /^\d{12,15}$/,
          "Telefone inválido: use DDI + DDD + número, ex.: 5511900000001",
        ),
    ),
  text: z
    .string({ error: "Informe a mensagem" })
    .trim()
    .min(1, "A mensagem não pode estar vazia"),
});

export type WebhookPayload = z.infer<typeof webhookSchema>;
