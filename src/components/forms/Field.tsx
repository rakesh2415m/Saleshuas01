import type { ReactNode } from "react";

export function Field({ id, label, optional, error, full, children }: { id: string; label: string; optional?: boolean; error?: string; full?: boolean; children: ReactNode }) {
  return (
    <div className={`field${full ? " full" : ""}`}>
      <label htmlFor={id}>{label} {optional && <span className="opt">(optional)</span>}</label>
      {children}
      {error && <span className="err" id={`${id}-err`}>{error}</span>}
    </div>
  );
}

export const inv = (fields: Record<string, string>, k: string) => (fields[k] ? { "aria-invalid": true, "aria-describedby": `${k}-err` } : {});
