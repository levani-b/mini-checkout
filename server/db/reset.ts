import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pool, withTransaction } from "../src/db.js";

function readSql(fileName: string) {
  return readFileSync(join(import.meta.dirname, fileName), "utf8");
}

try {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Add it to server/.env.");
  }

  await withTransaction(async (client) => {
    await client.query(readSql("schema.sql"));
    await client.query(readSql("seed.sql"));
  });

  console.log("Database reset. The tables and sample products are ready.");
} catch (error) {
  console.error("Could not reset the database.");
  console.error(error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
