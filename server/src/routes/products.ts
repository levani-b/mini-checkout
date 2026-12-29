import { Router } from "express";
import { BadRequestError, NotFoundError } from "../errors.js";
import { getProductById, getProducts } from "../services/products.js";

export const MAX_POSTGRES_INTEGER = 2_147_483_647;

export const productsRouter = Router();

export function parseId(value: string, name: string): number {
  const id = Number(value);

  if (!/^\d+$/.test(value) || id < 1 || id > MAX_POSTGRES_INTEGER) {
    throw new BadRequestError(`Invalid ${name} id`);
  }

  return id;
}

productsRouter.get("/", async (_req, res) => {
  const products = await getProducts();
  res.json(products);
});

productsRouter.get("/:id", async (req, res) => {
  const id = parseId(req.params.id, "product");
  const product = await getProductById(id);

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  res.json(product);
});
