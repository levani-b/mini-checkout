import { pool, withTransaction } from "../db.js";
import { NotFoundError, OutOfStockError } from "../errors.js";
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

type OrderRow = {
  id: number;
  status: "pending" | "paid" | "cancelled";
  totalCents: number;
  createdAt: Date;
};

export type Order = OrderRow & { items: OrderItem[] };

export async function createOrder(newItems: NewOrderItem[]): Promise<Order> {
  return withTransaction(async (client) => {
    const productIds = newItems.map((item) => item.productId);

    // ORDER BY id makes every order lock rows in the same sequence, which avoids deadlocks.
    const productsResult = await client.query<Product>(
      `SELECT id, name, description, price_cents AS "priceCents", stock
       FROM products
       WHERE id = ANY($1)
       ORDER BY id
       FOR UPDATE`,
      [productIds],
    );
    const products = new Map(
      productsResult.rows.map((product) => [product.id, product]),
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

export async function getOrderById(id: number): Promise<Order | undefined> {
  const orderResult = await pool.query<OrderRow>(
    `SELECT id, status, total_cents AS "totalCents", created_at AS "createdAt"
     FROM orders
     WHERE id = $1`,
    [id],
  );
  const order = orderResult.rows[0];

  if (!order) {
    return undefined;
  }

  const itemsResult = await pool.query<OrderItem>(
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
