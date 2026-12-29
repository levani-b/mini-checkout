import express from "express";
import { errorHandler } from "./errorHandler.js";
import { NotFoundError } from "./errors.js";

export const app = express();

app.use(() => {
  throw new NotFoundError("Route not found");
});

app.use(errorHandler);
