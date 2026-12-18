import type { Request, Response } from "express";
import { listContacts } from "../services/contact.service.js";

export async function handleListContacts(_req: Request, res: Response) {
  const contacts = await listContacts();

  res.status(200).json(contacts);
}
