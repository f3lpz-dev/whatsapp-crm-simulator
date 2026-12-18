import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/app-error.js";

// O express.json() lança este erro quando o corpo não é um JSON válido
function isInvalidJsonError(error: unknown) {
  return (
    error instanceof SyntaxError &&
    "type" in error &&
    error.type === "entity.parse.failed"
  );
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: { message: error.message, details: error.details },
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      error: {
        message: "Dados inválidos",
        details: error.issues.map((issue) => ({
          field: issue.path.map(String).join("."),
          message: issue.message,
        })),
      },
    });
    return;
  }

  if (isInvalidJsonError(error)) {
    res.status(400).json({ error: { message: "JSON inválido" } });
    return;
  }

  console.error(error);
  res.status(500).json({ error: { message: "Erro interno do servidor" } });
};
