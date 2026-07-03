// Runs sql/schema.sql against the configured Azure SQL database.
// Usage: npm run init-db
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { getPool } = require("../db");

async function main() {
  const schema = fs.readFileSync(
    path.join(__dirname, "..", "sql", "schema.sql"),
    "utf8"
  );

  // Split on GO-free script into batches by blank lines is not needed here;
  // mssql runs the whole script, but statements separated by ; are fine.
  const pool = await getPool();
  const batches = schema
    .split(/\r?\n\s*\r?\n/) // split on blank lines
    .map((b) => b.trim())
    .filter(Boolean);

  for (const batch of batches) {
    await pool.request().batch(batch);
  }

  console.log("Database initialized successfully.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Database init failed:", err.message);
  process.exit(1);
});
