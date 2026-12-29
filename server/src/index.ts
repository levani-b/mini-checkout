import { app } from "./app.js";
import { pool } from "./db.js";

const port = Number(process.env.PORT) || 3000;

try {
  await pool.query("SELECT 1");
  console.log("Database connected");
} catch (error) {
  console.error("Could not connect to the database. Check DATABASE_URL in .env.");
  console.error(error);
  process.exit(1);
}

app.listen(port, (error) => {
  if (error) {
    console.error(`Could not start the server on port ${port}.`);
    console.error(error);
    process.exit(1);
  }

  console.log(`Server running on http://localhost:${port}`);
});
