import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { pool } from "../src/db.js";

async function getStocks() {
  const result = await pool.query("SELECT stock FROM products ORDER BY id");
  return result.rows.map((row) => row.stock);
}

async function countRows(table: "orders" | "order_items") {
  const result = await pool.query(`SELECT count(*)::int AS count FROM ${table}`);
  return result.rows[0].count;
}

describe("POST /api/orders", () => {
  it("creates an order and reduces the stock", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({
        items: [
          { productId: 1, quantity: 2 },
          { productId: 2, quantity: 1 },
        ],
      });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: 1,
      status: "pending",
      totalCents: 68000,
      createdAt: expect.any(String),
      items: [
        { productId: 1, name: "Test Snowboard", quantity: 2, unitPriceCents: 30000, subtotalCents: 60000 },
        { productId: 2, name: "Test Helmet", quantity: 1, unitPriceCents: 8000, subtotalCents: 8000 },
      ],
    });
    expect(await getStocks()).toEqual([8, 0, 0]);
  });

  it("ignores prices and totals sent by the client", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({
        items: [{ productId: 1, quantity: 1, priceCents: 1, unitPriceCents: 1 }],
        totalCents: 1,
      });

    expect(response.status).toBe(201);
    expect(response.body.totalCents).toBe(30000);
    expect(response.body.items[0].unitPriceCents).toBe(30000);
  });

  it("returns 404 when a product does not exist", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({
        items: [
          { productId: 1, quantity: 1 },
          { productId: 999, quantity: 1 },
        ],
      });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Product 999 not found" });
    expect(await countRows("orders")).toBe(0);
    expect(await getStocks()).toEqual([10, 1, 0]);
  });

  it("saves nothing when one of two products is out of stock", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({
        items: [
          { productId: 1, quantity: 2 },
          { productId: 3, quantity: 1 },
        ],
      });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: "Not enough stock for Test Gloves: 0 left",
    });
    expect(await countRows("orders")).toBe(0);
    expect(await countRows("order_items")).toBe(0);
    expect(await getStocks()).toEqual([10, 1, 0]);
  });

  it("returns 400 when the body is missing", async () => {
    const response = await request(app).post("/api/orders");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Request body must be JSON" });
  });

  it("returns 400 when the body is not valid JSON", async () => {
    const response = await request(app)
      .post("/api/orders")
      .set("Content-Type", "application/json")
      .send('{ "items": [');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Invalid JSON" });
  });

  it.each([
    ["items is missing", {}],
    ["items is not an array", { items: "abc" }],
    ["items is empty", { items: [] }],
    ["an item is null", { items: [null] }],
    ["productId is missing", { items: [{ quantity: 1 }] }],
    ["productId is a string", { items: [{ productId: "1", quantity: 1 }] }],
    ["productId is zero", { items: [{ productId: 0, quantity: 1 }] }],
    ["productId is negative", { items: [{ productId: -1, quantity: 1 }] }],
    ["productId is a decimal", { items: [{ productId: 1.5, quantity: 1 }] }],
    ["productId is too big", { items: [{ productId: 2147483648, quantity: 1 }] }],
    ["quantity is missing", { items: [{ productId: 1 }] }],
    ["quantity is a string", { items: [{ productId: 1, quantity: "1" }] }],
    ["quantity is zero", { items: [{ productId: 1, quantity: 0 }] }],
    ["quantity is negative", { items: [{ productId: 1, quantity: -1 }] }],
    ["quantity is a decimal", { items: [{ productId: 1, quantity: 1.5 }] }],
    [
      "the same product appears twice",
      {
        items: [
          { productId: 1, quantity: 1 },
          { productId: 1, quantity: 2 },
        ],
      },
    ],
  ])("returns 400 when %s", async (_name, body) => {
    const response = await request(app).post("/api/orders").send(body);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: expect.any(String) });
    expect(await countRows("orders")).toBe(0);
  });
});

describe("GET /api/orders/:id", () => {
  it("returns the created order", async () => {
    const created = await request(app)
      .post("/api/orders")
      .send({ items: [{ productId: 1, quantity: 3 }] });
    const response = await request(app).get(`/api/orders/${created.body.id}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(created.body);
  });

  it("returns 404 when the order does not exist", async () => {
    const response = await request(app).get("/api/orders/999");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Order not found" });
  });

  it.each(["abc", "0", "2147483648"])(
    "returns 400 when the id is %s",
    async (id) => {
      const response = await request(app).get(`/api/orders/${id}`);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: "Invalid order id" });
    },
  );
});
