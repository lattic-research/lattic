// Creates any missing tables. Runs by itself before every Vercel build ("vercel-build" in package.json).
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL;
if (!url) {
  console.warn("[db] DATABASE_URL is not set, so no tables were created. Sign-ups will not work until it is.");
  process.exit(0);
}
const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 20000 });
try {
  await client.connect();
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(7215541)"); // two builds at once take turns
  await client.query(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
  await client.query("COMMIT");
  console.log("[db] tables are ready");
} catch (err) {
  console.error("[db] could not prepare the tables:", err.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
