import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

/**
 * Two databases, kept apart on purpose: `students` (DATABASE_URL) and `mentors` ("lattic_mentors" on the same server,
 * or MENTOR_DATABASE_URL). scripts/migrate.mjs creates both.
 */
type Which = "students" | "mentors";
const g = globalThis as unknown as { __latticPools?: Partial<Record<Which, Pool>> };

function address(which: Which): string {
  if (which === "mentors" && process.env.MENTOR_DATABASE_URL) return process.env.MENTOR_DATABASE_URL;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  if (which === "students") return url;
  const u = new URL(url);
  u.pathname = "/lattic_mentors";
  return u.toString();
}

function pool(which: Which): Pool {
  const pools = (g.__latticPools ??= {});
  if (!pools[which]) {
    const p = new Pool({ connectionString: address(which), max: which === "students" ? 5 : 2, idleTimeoutMillis: 5000, connectionTimeoutMillis: 8000 });
    // An idle connection dropped by the database must not crash the server.
    p.on("error", (err) => console.error(`[db] idle ${which} connection error`, err.message));
    pools[which] = p;
  }
  return pools[which]!;
}

const reader = (which: Which) => async <T extends QueryResultRow>(text: string, values: unknown[] = []): Promise<T[]> => (await pool(which).query<T>(text, values)).rows;

/** The student database, which also holds admin sign-ins and rate limits. */
export const query = reader("students");
/** The mentor database. */
export const mentorQuery = reader("mentors");

export async function one<T extends QueryResultRow>(text: string, values: unknown[] = []): Promise<T | null> {
  return (await query<T>(text, values))[0] ?? null;
}
export async function mentorOne<T extends QueryResultRow>(text: string, values: unknown[] = []): Promise<T | null> {
  return (await mentorQuery<T>(text, values))[0] ?? null;
}

/** A transaction in the student database. */
export async function transaction<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool("students").connect();
  try {
    await c.query("BEGIN");
    const out = await fn(c);
    await c.query("COMMIT");
    return out;
  } catch (err) {
    await c.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    c.release();
  }
}
