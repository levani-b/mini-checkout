import { existsSync } from "node:fs";
import { join } from "node:path";
import express from "express";
import { errorHandler } from "./errorHandler.js";
import { NotFoundError } from "./errors.js";
import { ordersRouter } from "./routes/orders.js";
import { productsRouter } from "./routes/products.js";

const clientDist = join(import.meta.dirname, "../../client/dist");

function routeNotFound() {
  throw new NotFoundError("Route not found");
}

export const app = express();

app.use(express.json());

app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);

app.use("/api", routeNotFound);

if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("/{*path}", (_req, res) => {
    res.sendFile("index.html", { root: clientDist });
  });
}

app.use(routeNotFound);

app.use(errorHandler);
