import request from "supertest";
import { expect, it } from "vitest";
import { app } from "../src/app.js";

it("returns a JSON 404 for an unknown API URL", async () => {
  const response = await request(app).get("/api/unknown");

  expect(response.status).toBe(404);
  expect(response.body).toEqual({ error: "Route not found" });
});

it("returns 413 when the body is too large", async () => {
  const response = await request(app)
    .post("/api/orders")
    .send({ items: "a".repeat(200_000) });

  expect(response.status).toBe(413);
  expect(response.body).toEqual({ error: "Payload Too Large" });
});
