import request from "supertest";
import { beforeEach, expect, it } from "vitest";
import { app } from "../src/app.js";
import { pool } from "../src/db.js";

async function openAllConnections() {
  const clients = await Promise.all(
    Array.from({ length: 10 }, () => pool.connect()),
  );
  clients.forEach((client) => client.release());
}

beforeEach(openAllConnections);

function sendOrder(items: { productId: number; quantity: number }[]) {
  return request(app).post("/api/orders").send({ items });
}

it("sells the last item only once when 10 orders arrive together", async () => {
  const responses = await Promise.all(
    Array.from({ length: 10 }, () => sendOrder([{ productId: 2, quantity: 1 }])),
  );
  const statuses = responses.map((response) => response.status);

  expect(statuses.filter((status) => status === 201)).toHaveLength(1);
  expect(statuses.filter((status) => status === 409)).toHaveLength(9);

  const products = await pool.query("SELECT stock FROM products WHERE id = 2");
  const orders = await pool.query("SELECT id FROM orders");

  expect(products.rows[0].stock).toBe(0);
  expect(orders.rows).toHaveLength(1);
});

it("completes two orders with the same products in opposite order", async () => {
  await pool.query("UPDATE products SET stock = 10 WHERE id = 2");

  const responses = await Promise.all([
    sendOrder([
      { productId: 1, quantity: 1 },
      { productId: 2, quantity: 1 },
    ]),
    sendOrder([
      { productId: 2, quantity: 1 },
      { productId: 1, quantity: 1 },
    ]),
  ]);

  expect(responses.map((response) => response.status)).toEqual([201, 201]);

  const products = await pool.query(
    "SELECT stock FROM products WHERE id IN (1, 2) ORDER BY id",
  );

  expect(products.rows).toEqual([{ stock: 8 }, { stock: 8 }]);
});
