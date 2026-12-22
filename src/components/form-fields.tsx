import { cn } from "@/lib/utils";

/** Form pieces shared by the student waitlist and the mentor application, so every form looks and behaves the same. */
export const control =
  "w-full rounded-[10px] border border-line bg-ink px-[0.95rem] py-[0.85rem] text-[1rem] text-paper transition-[border-color,box-shadow] placeholder:text-mute focus:border-apricot focus:shadow-[0_0_0_3px_rgba(255,176,136,.18)] focus:outline-none aria-[invalid=true]:border-[#ff8a8a]";

export function invalid(error: string | undefined, id: string) {
  return { "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined };
}

export function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-x-4 sm:grid-cols-2">{children}</div>;
}

export function ErrorText({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={`${id}-error`} className="text-[0.88rem] text-[#ff9f9f]">
      {children}
    </p>
  );
}

export function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex min-w-0 flex-col gap-[7px]">
      <label htmlFor={id} className="text-[0.92rem] font-medium text-soft">
        {label}
        {optional && <span className="font-normal text-mute"> (optional)</span>}
      </label>
      {children}
      <ErrorText id={id}>{error}</ErrorText>
    </div>
  );
}

export function Select({ id, error, className, ...props }: React.ComponentProps<"select"> & { id: string; error?: string }) {
  return (
    <select
      id={id}
      name={id}
      className={cn(
        control,
        "appearance-none pr-10 bg-[length:5px_5px,5px_5px] bg-[position:calc(100%-18px)_52%,calc(100%-13px)_52%] bg-no-repeat",
        "bg-[image:linear-gradient(45deg,transparent_50%,#a4a7af_50%),linear-gradient(135deg,#a4a7af_50%,transparent_50%)]",
        className,
      )}
      {...invalid(error, id)}
      {...props}
    />
  );
}

export function FormAlert({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="mb-5 rounded-[10px] border border-[#ff8a8a]/40 bg-[#ff8a8a]/10 px-4 py-3 text-[#ffd0d0]">
      {children}
    </p>
  );
}

export function Submit({ busy, busyLabel = "Saving…", children }: { busy: boolean; busyLabel?: string; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      aria-disabled={busy}
      className="mt-2 w-full rounded-xl bg-apricot px-6 py-4 font-semibold text-ink transition-colors hover:bg-[#ffc3a3] aria-disabled:cursor-wait aria-disabled:opacity-60"
    >
      {busy ? busyLabel : children}
    </button>
  );
}

/** Hidden from people and screen readers. Bots fill it in and give themselves away. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="absolute -left-[9999px]" aria-hidden="true">
      <label htmlFor="website">Leave blank</label>
      <input id="website" name="website" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
