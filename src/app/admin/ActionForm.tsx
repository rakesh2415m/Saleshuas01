"use client";
import { startTransition, useActionState, type ReactNode } from "react";

type Res = { ok?: string; error?: string } | undefined;

/** A form that shows the server action's result as a message above it. */
export default function ActionForm({ action, children, submit = "Save", className = "af", encType }: {
  action: (p: Res, fd: FormData) => Promise<Res>; children: ReactNode; submit?: string; className?: string; encType?: boolean;
}) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => run(fd)); }} className={className} encType={encType ? "multipart/form-data" : undefined}>
      {state?.ok && <div className="flash ok" role="status" style={{ margin: 0 }}>{state.ok}</div>}
      {state?.error && <div className="flash err" role="alert" style={{ margin: 0 }}>{state.error}</div>}
      {children}
      <div className="actions"><button className="btn btn-vio" type="submit" disabled={pending}>{pending ? "Saving…" : submit}</button></div>
    </form>
  );
}
