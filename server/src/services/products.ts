import { pool } from "../db.js";

export type ProductCategory =
  | "snowboards"
  | "bindings"
  | "boots"
  | "helmets"
  | "goggles"
  | "gloves";

export type Product = {
  id: number;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  category: ProductCategory;
  imageFront: string;
  imageBack: string;
};

export async function getProducts(): Promise<Product[]> {
  const result = await pool.query<Product>(
    `SELECT id, name, description, price_cents AS "priceCents", stock,
            category, image_front AS "imageFront", image_back AS "imageBack"
     FROM products
     ORDER BY id`,
  );

  return result.rows;
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const result = await pool.query<Product>(
    `SELECT id, name, description, price_cents AS "priceCents", stock,
            category, image_front AS "imageFront", image_back AS "imageBack"
     FROM products
     WHERE id = $1`,
    [id],
  );

  return result.rows[0];
}
