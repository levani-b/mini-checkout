import express from "express";
import { errorHandler } from "./errorHandler.js";
import { NotFoundError } from "./errors.js";
import { productsRouter } from "./routes/products.js";

export const app = express();

app.use("/api/products", productsRouter);

app.use(() => {
  throw new NotFoundError("Route not found");
});

app.use(errorHandler);
