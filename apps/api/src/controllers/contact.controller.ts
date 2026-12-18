import type { Request, Response } from "express";
import { listContacts } from "../services/contact.service.js";
import {
  contactIdParamsSchema,
  messagesQuerySchema,
} from "../schemas/contact.schema.js";
import { listContactMessages } from "../services/message.service.js";

export async function handleListContacts(_req: Request, res: Response) {
  const contacts = await listContacts();

  res.status(200).json(contacts);
}

export async function handleListContactMessages(req: Request, res: Response) {
  const { id } = contactIdParamsSchema.parse(req.params);
  const { limit } = messagesQuerySchema.parse(req.query);

  const messages = await listContactMessages(id, limit);

  res.status(200).json(messages);
}
