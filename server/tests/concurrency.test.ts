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

function changeStatus(id: number, status: string) {
  return request(app).patch(`/api/orders/${id}/status`).send({ status });
}

async function getStock(productId: number) {
  const result = await pool.query("SELECT stock FROM products WHERE id = $1", [
    productId,
  ]);
  return result.rows[0].stock;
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

it("does not let the database save a negative stock", async () => {
  await expect(
    pool.query("UPDATE products SET stock = -1 WHERE id = 2"),
  ).rejects.toThrow("products_stock_check");
  expect(await getStock(2)).toBe(1);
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

it("returns the stock only once when an order is cancelled 5 times together", async () => {
  const order = await sendOrder([{ productId: 1, quantity: 2 }]);
  const responses = await Promise.all(
    Array.from({ length: 5 }, () => changeStatus(order.body.id, "cancelled")),
  );
  const statuses = responses.map((response) => response.status);

  expect(statuses.filter((status) => status === 200)).toHaveLength(1);
  expect(statuses.filter((status) => status === 409)).toHaveLength(4);
  expect(await getStock(1)).toBe(10);
});

it("allows only one change when an order is paid and cancelled together", async () => {
  const order = await sendOrder([{ productId: 1, quantity: 2 }]);
  const responses = await Promise.all([
    changeStatus(order.body.id, "paid"),
    changeStatus(order.body.id, "cancelled"),
  ]);
  const statuses = responses.map((response) => response.status);

  expect(statuses.sort()).toEqual([200, 409]);

  const saved = await request(app).get(`/api/orders/${order.body.id}`);
  const winner = responses.find((response) => response.status === 200);

  expect(saved.body.status).toBe(winner?.body.status);
  expect(await getStock(1)).toBe(saved.body.status === "paid" ? 8 : 10);
});
