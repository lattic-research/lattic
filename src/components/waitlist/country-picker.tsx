"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import type { Country } from "@/lib/countries";
import { cn } from "@/lib/utils";

/** Country code button with a searchable list. Works with mouse, touch and keyboard. */
export function CountryPicker({ countries, value, onChange }: { countries: Country[]; value: string; onChange: (iso: string) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = countries.find((c) => c.iso === value) ?? countries[0];

  const term = q.trim().toLowerCase();
  const digits = term.replace(/^\+/, "");
  const shown = term
    ? countries.filter((c) => c.name.toLowerCase().includes(term) || c.iso.toLowerCase() === term || (/^\d+$/.test(digits) && c.dial.slice(1).startsWith(digits)))
    : [...countries].sort((a, b) => Number(b.iso === "IN") - Number(a.iso === "IN"));

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector(`[data-i="${at}"]`)?.scrollIntoView({ block: "nearest" });
  }, [at, open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const pick = (c: Country | undefined) => {
    if (!c) return;
    onChange(c.iso);
    close();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") setAt((i) => Math.min(shown.length - 1, i + 1));
    else if (e.key === "ArrowUp") setAt((i) => Math.max(0, i - 1));
    else if (e.key === "Enter") pick(shown[at]);
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") return setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code: ${current.name} ${current.dial}`}
        onClick={() => {
          setQ("");
          setAt(0);
          setOpen((v) => !v);
        }}
        className="flex h-full items-center gap-2 rounded-[10px] border border-line bg-ink px-3.5 py-[0.85rem] text-[1rem] text-paper transition-colors hover:border-mute"
      >
        <span className="text-mute">{current.iso}</span>
        <span className="tabular-nums">{current.dial}</span>
        <ChevronDown size={15} className={cn("text-mute transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute top-[calc(100%+8px)] left-0 z-20 w-[min(320px,calc(100vw-80px))] overflow-hidden rounded-[14px] border border-line bg-surface-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,.9)]">
          <div className="flex items-center gap-2.5 border-b border-line px-3.5">
            <Search size={16} className="shrink-0 text-mute" aria-hidden="true" />
            <input
              ref={search}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setAt(0);
              }}
              onKeyDown={onKey}
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-activedescendant={shown[at] ? `${id}-${shown[at].iso}` : undefined}
              aria-label="Search countries"
              placeholder="Search country or code"
              autoComplete="off"
              className="w-full bg-transparent py-3 text-[1rem] text-paper outline-none placeholder:text-mute"
            />
          </div>
          <ul ref={list} id={`${id}-list`} role="listbox" aria-label="Countries" className="max-h-[260px] overflow-y-auto overscroll-contain py-1.5 [scrollbar-color:#2a2e37_transparent] [scrollbar-width:thin]">
            {shown.map((c, i) => (
              <li
                key={c.iso}
                id={`${id}-${c.iso}`}
                data-i={i}
                role="option"
                aria-selected={c.iso === value}
                onClick={() => pick(c)}
                onPointerMove={() => setAt(i)}
                className={cn("flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-[0.95rem]", i === at ? "bg-line/60 text-paper" : "text-soft")}
              >
                <span className="min-w-0 flex-1 truncate">{c.name}</span>
                <span className="text-mute tabular-nums">{c.dial}</span>
                {c.iso === value && <Check size={15} className="text-mint" aria-hidden="true" />}
              </li>
            ))}
            {!shown.length && <li className="px-3.5 py-3 text-[0.95rem] text-mute">No country matches that.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
