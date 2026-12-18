import type { Request, Response } from "express";
import { webhookSchema } from "../schemas/webhook.schema.js";
import { receiveWhatsappMessage } from "../services/webhook.service.js";

export async function handleWhatsappWebhook(req: Request, res: Response) {
  const payload = webhookSchema.parse(req.body);
  const message = await receiveWhatsappMessage(payload);

  res.status(200).json(message);
}
