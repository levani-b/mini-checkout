import { defineConfig } from "vitest/config";

process.loadEnvFile(".env");

const { DATABASE_URL, TEST_DATABASE_URL } = process.env;

if (!TEST_DATABASE_URL) {
  throw new Error("TEST_DATABASE_URL is missing. Add it to .env before running the tests.");
}

if (
  DATABASE_URL &&
  new URL(TEST_DATABASE_URL).pathname === new URL(DATABASE_URL).pathname
) {
  throw new Error(
    "TEST_DATABASE_URL and DATABASE_URL use the same database. The tests delete all data, so they need their own database.",
  );
}

export default defineConfig({
  test: {
    env: { DATABASE_URL: TEST_DATABASE_URL },
    setupFiles: ["tests/setup.ts"],
    fileParallelism: false,
  },
});
