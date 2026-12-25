import "server-only";
import { crc32 } from "node:zlib";

/** One spreadsheet cell. Text that Excel could run as a formula is made harmless. */
function cell(v: unknown): string {
  let s = v === null || v === undefined ? "" : v instanceof Date ? v.toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }) : Array.isArray(v) ? v.join("; ") : typeof v === "object" ? (Object.keys(v).length ? JSON.stringify(v) : "") : String(v);
  if (/^\+\d+$/.test(s)) s = `(${s})`; // a phone number: keeps Excel from turning it into 9.19E+11
  else if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r;]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

export function toCsv(rows: Record<string, unknown>[]): string {
  const cols = rows.length ? Object.keys(rows[0]) : ["empty"];
  // The first character tells Excel this is UTF-8, so names in any script show correctly.
  return `\uFEFF${[cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n")}`;
}

export const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });

/** A plain ZIP file (no compression), so everything can come as one download. */
export function zip(files: { name: string; text: string }[]): Uint8Array<ArrayBuffer> {
  const parts: Buffer[] = [], index: Buffer[] = [];
  let at = 0;
  for (const f of files) {
    const name = Buffer.from(f.name), data = Buffer.from(f.text), crc = crc32(data);
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0); // version needed
    common.writeUInt16LE(0x0800, 2); // names are UTF-8
    common.writeUInt16LE(0x21, 8); // date: 1 Jan 1980, the real one is in the file name
    common.writeUInt32LE(crc, 10);
    common.writeUInt32LE(data.length, 14);
    common.writeUInt32LE(data.length, 18);
    common.writeUInt16LE(name.length, 22);
    const local = Buffer.concat([Buffer.from("PK\x03\x04", "latin1"), common, name, data]);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(at, 10);
    index.push(Buffer.concat([Buffer.from("PK\x01\x02", "latin1"), Buffer.from([20, 0]), common, tail, name]));
    parts.push(local);
    at += local.length;
  }
  const dir = Buffer.concat(index), end = Buffer.alloc(18);
  end.writeUInt16LE(files.length, 4);
  end.writeUInt16LE(files.length, 6);
  end.writeUInt32LE(dir.length, 8);
  end.writeUInt32LE(at, 12);
  return new Uint8Array(Buffer.concat([...parts, dir, Buffer.from("PK\x05\x06", "latin1"), end]));
}
