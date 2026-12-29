import { readFileSync } from "node:fs";
import { afterAll, beforeEach } from "vitest";
import { pool } from "../src/db.js";

const schema = readFileSync("db/schema.sql", "utf8");

beforeEach(async () => {
  await pool.query(schema);
  await pool.query(
    `INSERT INTO products
       (name, description, price_cents, stock, category, image_front, image_back)
     VALUES
       ('Test Snowboard', 'Normal stock', 30000, 10, 'snowboards', '/board-front.svg', '/board-back.svg'),
       ('Test Helmet', 'Last one', 8000, 1, 'helmets', '/helmet-front.svg', '/helmet-back.svg'),
       ('Test Gloves', 'Sold out', 4000, 0, 'gloves', '/gloves-front.svg', '/gloves-back.svg')`,
  );
});

afterAll(async () => {
  await pool.end();
});
