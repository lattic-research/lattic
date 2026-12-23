import type { StudentStatus } from "@/lib/waitlist";

/** Small browser helpers. Storage can be blocked (private windows, in-app browsers), so nothing here may throw. */
export const store = {
  get(kind: "local" | "session", key: string): string | null {
    try {
      return (kind === "local" ? localStorage : sessionStorage).getItem(key);
    } catch {
      return null;
    }
  },
  set(kind: "local" | "session", key: string, value: string | null) {
    try {
      const s = kind === "local" ? localStorage : sessionStorage;
      if (value === null) s.removeItem(key);
      else s.setItem(key, value);
    } catch {}
    if (key === STUDENT_KEY || key === DONE_KEY) window.dispatchEvent(new Event("lattic:student"));
  },
};
export const STUDENT_KEY = "lattic-student";
/** Set to the same value as STUDENT_KEY once both steps are finished. */
export const DONE_KEY = "lattic-done";
export const REF_KEY = "lattic-ref";
export const DRAFT_KEY = "lattic-draft";

/** For useSyncExternalStore: the finished student on this device, or "". Follows changes here and in other tabs. */
export const watchStudent = (cb: () => void) => {
  window.addEventListener("lattic:student", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("lattic:student", cb);
    window.removeEventListener("storage", cb);
  };
};
export const finishedStudent = () => {
  const token = store.get("local", STUDENT_KEY);
  return token && /^[\w-]{32}$/.test(token) && token === store.get("local", DONE_KEY) ? token : "";
};

export type Errors = Record<string, string>;
export type Reply = { ok: boolean; errors?: Errors; missing?: boolean; token?: string; already?: boolean; emailed?: boolean; student?: StudentStatus; name?: string | null };

export const OFFLINE: Reply = { ok: false, errors: { form: "That didn't save because the connection dropped. Your answers are still here, so try again." } };

export async function send(url: string, method: "GET" | "POST" | "PATCH" | "DELETE" = "GET", body?: unknown): Promise<Reply> {
  try {
    const res = await fetch(url, {
      method,
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    return (await res.json()) as Reply;
  } catch {
    return OFFLINE;
  }
}

export const randomKey = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => b.toString(16).padStart(2, "0")).join("");

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older phones and in-app browsers.
    const t = document.createElement("textarea");
    t.value = text;
    t.style.cssText = "position:fixed;opacity:0";
    document.body.append(t);
    t.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {}
    t.remove();
    return ok;
  }
}
