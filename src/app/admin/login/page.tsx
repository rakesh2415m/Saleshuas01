import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="login-wrap">
      <div className="login">
        <img src="/img/hausi-wave.webp" alt="" />
        <div style={{ textAlign: "center" }}>
          <div style={{ fontWeight: 800, fontSize: 26, letterSpacing: "-.045em" }}>saleshaus</div>
          <p className="muted" style={{ margin: "4px 0 0" }}>Website admin</p>
        </div>
        <LoginForm next={next || "/admin"} />
      </div>
    </div>
  );
}
