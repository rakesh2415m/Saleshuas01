"use client";
import { useEffect, useRef, useState } from "react";

type Opt = { value: string; label: string };

/** A styled dropdown list (same look as the GitHub site). The value is sent with the form through a hidden input. */
export default function Select({ id, name, options, defaultValue }: { id: string; name: string; options: Opt[]; defaultValue?: string }) {
  const start = Math.max(0, options.findIndex((o) => o.value === defaultValue));
  const [cur, setCur] = useState(start);
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(start);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", away);
    return () => document.removeEventListener("click", away);
  }, [open]);
  useEffect(() => {
    if (open) (list.current?.children[focus] as HTMLElement | undefined)?.focus();
  }, [open, focus]);

  const choose = (i: number) => { setCur(i); setOpen(false); btn.current?.focus(); };

  return (
    <div className={`dd-sel${open ? " open" : ""}`} ref={wrap}>
      <input type="hidden" name={name} value={options[cur]?.value ?? ""} />
      <button
        type="button" id={id} className="dd-sel-b" ref={btn} aria-haspopup="listbox" aria-expanded={open}
        onClick={(e) => { e.stopPropagation(); setFocus(cur); setOpen(!open); }}
        onKeyDown={(e) => { if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setFocus(cur); setOpen(true); } }}
      >
        <span>{options[cur]?.label}</span>
      </button>
      <ul
        className="dd-sel-l" role="listbox" ref={list} hidden={!open} aria-labelledby={id}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setFocus((f) => Math.min(f + 1, options.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setFocus((f) => Math.max(f - 1, 0)); }
          else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(focus); }
          else if (e.key === "Escape" || e.key === "Tab") { setOpen(false); btn.current?.focus(); }
        }}
      >
        {options.map((o, i) => (
          <li key={o.value} role="option" tabIndex={-1} aria-selected={i === cur} className={i === cur ? "on" : undefined} onClick={() => choose(i)}>
            {o.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
