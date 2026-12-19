import type { Request, Response } from "express";
import {
  listContacts,
  updateContactStatus,
} from "../services/contact.service.js";
import {
  contactIdParamsSchema,
  messagesQuerySchema,
  replyMessageSchema,
  updateStatusSchema,
} from "../schemas/contact.schema.js";
import {
  listContactMessages,
  replyToContact,
} from "../services/message.service.js";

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

export async function handleReplyToContact(req: Request, res: Response) {
  const { id } = contactIdParamsSchema.parse(req.params);
  const { text } = replyMessageSchema.parse(req.body);

  const message = await replyToContact(id, text);

  res.status(201).json(message);
}

export async function handleUpdateContactStatus(req: Request, res: Response) {
  const { id } = contactIdParamsSchema.parse(req.params);
  const { status } = updateStatusSchema.parse(req.body);

  const contact = await updateContactStatus(id, status);

  res.status(200).json(contact);
}
