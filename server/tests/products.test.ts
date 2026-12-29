import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

describe("GET /api/products", () => {
  it("returns all products ordered by id, including sold out ones", async () => {
    const response = await request(app).get("/api/products");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      {
        id: 1,
        name: "Test Snowboard",
        description: "Normal stock",
        priceCents: 30000,
        stock: 10,
        category: "snowboards",
        imageFront: "/board-front.svg",
        imageBack: "/board-back.svg",
      },
      {
        id: 2,
        name: "Test Helmet",
        description: "Last one",
        priceCents: 8000,
        stock: 1,
        category: "helmets",
        imageFront: "/helmet-front.svg",
        imageBack: "/helmet-back.svg",
      },
      {
        id: 3,
        name: "Test Gloves",
        description: "Sold out",
        priceCents: 4000,
        stock: 0,
        category: "gloves",
        imageFront: "/gloves-front.svg",
        imageBack: "/gloves-back.svg",
      },
    ]);
  });
});

describe("GET /api/products/:id", () => {
  it("returns one product", async () => {
    const response = await request(app).get("/api/products/2");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: 2,
      name: "Test Helmet",
      description: "Last one",
      priceCents: 8000,
      stock: 1,
      category: "helmets",
      imageFront: "/helmet-front.svg",
      imageBack: "/helmet-back.svg",
    });
  });

  it("returns 404 when the product does not exist", async () => {
    const response = await request(app).get("/api/products/999");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Product not found" });
  });

  it.each(["abc", "0", "-1", "1.5", "2147483648"])(
    "returns 400 when the id is %s",
    async (id) => {
      const response = await request(app).get(`/api/products/${id}`);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: "Invalid product id" });
    },
  );

  it("returns 400 when the URL is badly encoded", async () => {
    const response = await request(app).get("/api/products/%zz");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Invalid URL" });
  });
});
