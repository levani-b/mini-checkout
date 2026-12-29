import { readFileSync } from "node:fs";
import { afterAll, beforeEach } from "vitest";
import { pool } from "../src/db.js";

const schema = readFileSync("db/schema.sql", "utf8");

beforeEach(async () => {
  await pool.query(schema);
  await pool.query(
    `INSERT INTO products (name, description, price_cents, stock) VALUES
       ('Test Snowboard', 'Normal stock', 30000, 10),
       ('Test Helmet', 'Last one', 8000, 1),
       ('Test Gloves', 'Sold out', 4000, 0)`,
  );
});

afterAll(async () => {
  await pool.end();
});
