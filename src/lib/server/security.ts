import "server-only";
import { createHash, createHmac, randomBytes, randomInt } from "node:crypto";
import { one, query } from "./db";

export const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");
export const newToken = () => randomBytes(24).toString("base64url");
export const newSixDigitCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

/** No 0/O, 1/I/L, so a code read aloud or copied by hand stays unambiguous. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const newReferralCode = () => Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

/** A one-way fingerprint of the visitor's network. The IP address itself is never stored. */
export function networkId(request: Request): string {
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const secret = process.env.APP_SECRET || sha256(process.env.DATABASE_URL ?? "lattic");
  return createHmac("sha256", secret).update(ip).digest("hex").slice(0, 16);
}

/** True while `key` has been used at most `max` times in the current window. */
export async function allow(key: string, max: number, minutes: number): Promise<boolean> {
  const row = await one<{ count: number }>(
    `INSERT INTO lattic.rate_limits (key, window_start)
     VALUES ($1, date_bin(make_interval(mins => $2), now(), timestamptz '2026-01-01'))
     ON CONFLICT (key, window_start) DO UPDATE SET count = lattic.rate_limits.count + 1
     RETURNING count`,
    [key, minutes],
  );
  if (Math.random() < 0.02) await query("DELETE FROM lattic.rate_limits WHERE window_start < now() - interval '2 days'");
  return (row?.count ?? 1) <= max;
}

/** Changes must come from our own pages, not from a form on somebody else's site. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}

export const NO_STORE = { "Cache-Control": "private, no-store" };
export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });
export const tooMany = () => json({ ok: false, errors: { form: "Too many tries from this network. Wait a few minutes and try again." } }, 429);
export const failed = () => json({ ok: false, errors: { form: "That didn't save. Please try again." } }, 503);
