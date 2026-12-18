import { Router } from "express";
import { handleWhatsappWebhook } from "../controllers/webhook.controller.js";

export const webhookRoutes = Router();

webhookRoutes.post("/webhook/whatsapp", handleWhatsappWebhook);
