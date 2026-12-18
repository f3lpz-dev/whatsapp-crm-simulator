import type { RequestHandler } from "express";
import { NotFoundError } from "../errors/app-error.js";

export const notFound: RequestHandler = (req) => {
  throw new NotFoundError(
    `Rota não encontrada: ${req.method} ${req.originalUrl}`,
  );
};
