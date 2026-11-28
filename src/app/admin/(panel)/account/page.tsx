import { requireAdmin } from "@/lib/auth";
import { changePassword } from "../../actions/auth";
import ActionForm from "../../ActionForm";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const me = await requireAdmin();
  return (
    <>
      <div className="adm-top"><div><h1>My account</h1><p>{me.name} · {me.email} · {me.role}</p></div></div>
      <div className="adm-card" style={{ maxWidth: 520 }}>
        <h2>Change password</h2>
        <ActionForm action={changePassword} submit="Change password">
          <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
          <label>New password <span className="h">At least 10 characters</span><input name="new" type="password" autoComplete="new-password" minLength={10} required /></label>
        </ActionForm>
      </div>
    </>
  );
}
