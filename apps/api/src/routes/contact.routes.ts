import { Router } from "express";
import { handleListContacts } from "../controllers/contact.controller.js";

export const contactRoutes = Router();

contactRoutes.get("/contacts", handleListContacts);
