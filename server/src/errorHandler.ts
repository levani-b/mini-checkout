import { STATUS_CODES } from "node:http";
import type { NextFunction, Request, Response } from "express";
import { HttpError } from "./errors.js";

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  if (error instanceof URIError) {
    res.status(400).json({ error: "Invalid URL" });
    return;
  }

  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({ error: "Invalid JSON" });
    return;
  }

  if (
    error instanceof Error &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status >= 400 &&
    error.status < 500
  ) {
    res.status(error.status).json({ error: STATUS_CODES[error.status] });
    return;
  }

  console.error(error);
  res.status(500).json({ error: "Internal server error" });
}
