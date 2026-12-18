import { Router } from "express";
import {
  handleListContactMessages,
  handleListContacts,
} from "../controllers/contact.controller.js";

export const contactRoutes = Router();

contactRoutes.get("/contacts", handleListContacts);
contactRoutes.get("/contacts/:id/messages", handleListContactMessages);
