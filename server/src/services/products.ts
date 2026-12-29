import { pool } from "../db.js";

export type Product = {
  id: number;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
};

export async function getProducts(): Promise<Product[]> {
  const result = await pool.query<Product>(
    `SELECT id, name, description, price_cents AS "priceCents", stock
     FROM products
     ORDER BY id`,
  );

  return result.rows;
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const result = await pool.query<Product>(
    `SELECT id, name, description, price_cents AS "priceCents", stock
     FROM products
     WHERE id = $1`,
    [id],
  );

  return result.rows[0];
}
