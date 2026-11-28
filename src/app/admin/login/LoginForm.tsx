"use client";
import { startTransition, useActionState } from "react";
import { login } from "../actions/auth";

export default function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }} className="af">
      {state?.error && <div className="flash err" role="alert" style={{ margin: 0 }}>{state.error}</div>}
      <input type="hidden" name="next" value={next} />
      <label>Email<input name="email" type="email" autoComplete="username" required autoFocus /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="btn btn-vio" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
