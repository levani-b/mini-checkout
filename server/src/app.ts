import express from "express";
import { errorHandler } from "./errorHandler.js";
import { NotFoundError } from "./errors.js";
import { ordersRouter } from "./routes/orders.js";
import { productsRouter } from "./routes/products.js";

export const app = express();

app.use(express.json());

app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);

app.use(() => {
  throw new NotFoundError("Route not found");
});

app.use(errorHandler);
