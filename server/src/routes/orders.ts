import { Router } from "express";
import { BadRequestError, NotFoundError } from "../errors.js";
import {
  createOrder,
  getOrderById,
  type NewOrderItem,
  type NewOrderStatus,
  updateOrderStatus,
} from "../services/orders.js";
import { MAX_POSTGRES_INTEGER, parseId } from "./products.js";

export const ordersRouter = Router();

function isPositiveInteger(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) > 0;
}

function parseOrderItems(body: { items?: unknown } | undefined): NewOrderItem[] {
  if (!body) {
    throw new BadRequestError("Request body must be JSON");
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new BadRequestError("items must be a non-empty array");
  }

  const items: NewOrderItem[] = [];

  for (const item of body.items) {
    const productId = item?.productId;
    const quantity = item?.quantity;

    if (!isPositiveInteger(productId) || productId > MAX_POSTGRES_INTEGER) {
      throw new BadRequestError("productId must be a valid positive integer");
    }

    if (!isPositiveInteger(quantity)) {
      throw new BadRequestError("quantity must be a positive integer");
    }

    if (items.some((other) => other.productId === productId)) {
      throw new BadRequestError(`Product ${productId} appears more than once`);
    }

    items.push({ productId, quantity });
  }

  return items;
}

function parseNewStatus(body: { status?: unknown } | undefined): NewOrderStatus {
  if (!body) {
    throw new BadRequestError("Request body must be JSON");
  }

  if (body.status !== "paid" && body.status !== "cancelled") {
    throw new BadRequestError('status must be "paid" or "cancelled"');
  }

  return body.status;
}

ordersRouter.post("/", async (req, res) => {
  const items = parseOrderItems(req.body);
  const order = await createOrder(items);
  res.status(201).json(order);
});

ordersRouter.get("/:id", async (req, res) => {
  const id = parseId(req.params.id, "order");
  const order = await getOrderById(id);

  if (!order) {
    throw new NotFoundError("Order not found");
  }

  res.json(order);
});

ordersRouter.patch("/:id/status", async (req, res) => {
  const id = parseId(req.params.id, "order");
  const status = parseNewStatus(req.body);
  const order = await updateOrderStatus(id, status);
  res.json(order);
});
