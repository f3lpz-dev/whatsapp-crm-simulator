import { Router } from "express";
import {
  handleListContactMessages,
  handleListContacts,
  handleReplyToContact,
  handleUpdateContactStatus,
} from "../controllers/contact.controller.js";

export const contactRoutes = Router();

contactRoutes.get("/contacts", handleListContacts);
contactRoutes.get("/contacts/:id/messages", handleListContactMessages);
contactRoutes.post("/contacts/:id/messages", handleReplyToContact);
contactRoutes.patch("/contacts/:id/status", handleUpdateContactStatus);
