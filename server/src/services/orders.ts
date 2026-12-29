import type { Pool, PoolClient } from "pg";
import { pool, withTransaction } from "../db.js";
import {
  InvalidStatusChangeError,
  NotFoundError,
  OutOfStockError,
} from "../errors.js";
import type { Product } from "./products.js";

export type NewOrderItem = {
  productId: number;
  quantity: number;
};

type OrderItem = {
  productId: number;
  name: string;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
};

export type NewOrderStatus = "paid" | "cancelled";

type OrderRow = {
  id: number;
  status: "pending" | NewOrderStatus;
  totalCents: number;
  createdAt: Date;
};

export type Order = OrderRow & { items: OrderItem[] };

type LockedProduct = Pick<Product, "id" | "name" | "priceCents" | "stock">;

async function lockProducts(
  client: PoolClient,
  productIds: number[],
): Promise<LockedProduct[]> {
  // ORDER BY id makes every order lock rows in the same sequence, which avoids deadlocks.
  const result = await client.query<LockedProduct>(
    `SELECT id, name, price_cents AS "priceCents", stock
     FROM products
     WHERE id = ANY($1)
     ORDER BY id
     FOR UPDATE`,
    [productIds],
  );

  return result.rows;
}

export async function createOrder(newItems: NewOrderItem[]): Promise<Order> {
  return withTransaction(async (client) => {
    const productIds = newItems.map((item) => item.productId);
    const lockedProducts = await lockProducts(client, productIds);
    const products = new Map(
      lockedProducts.map((product) => [product.id, product]),
    );

    const missingId = productIds.find((id) => !products.has(id));
    if (missingId !== undefined) {
      throw new NotFoundError(`Product ${missingId} not found`);
    }

    const items = newItems.map(({ productId, quantity }) => {
      const product = products.get(productId)!;

      if (product.stock < quantity) {
        throw new OutOfStockError(
          `Not enough stock for ${product.name}: ${product.stock} left`,
        );
      }

      return {
        productId,
        name: product.name,
        quantity,
        unitPriceCents: product.priceCents,
        subtotalCents: product.priceCents * quantity,
      };
    });

    const totalCents = items.reduce((sum, item) => sum + item.subtotalCents, 0);

    const orderResult = await client.query<OrderRow>(
      `INSERT INTO orders (status, total_cents)
       VALUES ('pending', $1)
       RETURNING id, status, total_cents AS "totalCents", created_at AS "createdAt"`,
      [totalCents],
    );
    const order = orderResult.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents)
         VALUES ($1, $2, $3, $4)`,
        [order.id, item.productId, item.quantity, item.unitPriceCents],
      );
      await client.query("UPDATE products SET stock = stock - $1 WHERE id = $2", [
        item.quantity,
        item.productId,
      ]);
    }

    return { ...order, items };
  });
}

export async function updateOrderStatus(
  id: number,
  newStatus: NewOrderStatus,
): Promise<Order> {
  return withTransaction(async (client) => {
    await client.query("SELECT id FROM orders WHERE id = $1 FOR UPDATE", [id]);
    const order = await getOrderById(id, client);

    if (!order) {
      throw new NotFoundError("Order not found");
    }

    if (order.status !== "pending") {
      throw new InvalidStatusChangeError(`Order is already ${order.status}`);
    }

    await client.query("UPDATE orders SET status = $1 WHERE id = $2", [
      newStatus,
      id,
    ]);

    if (newStatus === "cancelled") {
      await lockProducts(
        client,
        order.items.map((item) => item.productId),
      );

      for (const item of order.items) {
        await client.query(
          "UPDATE products SET stock = stock + $1 WHERE id = $2",
          [item.quantity, item.productId],
        );
      }
    }

    return { ...order, status: newStatus };
  });
}

export async function getOrderById(
  id: number,
  db: Pool | PoolClient = pool,
): Promise<Order | undefined> {
  const orderResult = await db.query<OrderRow>(
    `SELECT id, status, total_cents AS "totalCents", created_at AS "createdAt"
     FROM orders
     WHERE id = $1`,
    [id],
  );
  const order = orderResult.rows[0];

  if (!order) {
    return undefined;
  }

  const itemsResult = await db.query<OrderItem>(
    `SELECT order_items.product_id AS "productId",
            products.name,
            order_items.quantity,
            order_items.unit_price_cents AS "unitPriceCents",
            order_items.quantity * order_items.unit_price_cents AS "subtotalCents"
     FROM order_items
     JOIN products ON products.id = order_items.product_id
     WHERE order_items.order_id = $1
     ORDER BY order_items.id`,
    [id],
  );

  return { ...order, items: itemsResult.rows };
}
