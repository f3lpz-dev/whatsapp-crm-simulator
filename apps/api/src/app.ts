import cors from "cors";
import express from "express";
import { errorHandler } from "./middlewares/error-handler.js";
import { notFound } from "./middlewares/not-found.js";
import { healthRoutes } from "./routes/health.routes.js";
import { webhookRoutes } from "./routes/webhook.routes.js";
import { contactRoutes } from "./routes/contact.routes.js";

export const app = express();

// Só o front pode chamar a API pelo navegador. Sem WEB_URL, o pacote cors
// liberaria qualquer origem, por isso o padrão.
app.use(cors({ origin: process.env.WEB_URL || "http://localhost:5173" }));
app.use(express.json());

app.use(healthRoutes);
app.use(webhookRoutes);
app.use(contactRoutes);

// Sempre no fim: primeiro o 404, depois o tratamento de erros
app.use(notFound);
app.use(errorHandler);
