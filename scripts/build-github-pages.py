#!/usr/bin/env python3
"""
Builds a static copy of the website for GitHub Pages (no server).

GitHub Pages can't run the admin panel, the form API or the database, so this
script copies the project, removes those parts, turns every page into plain
HTML with the starting content, and fixes paths for the /<repo>/ sub-folder.

Usage:  python3 scripts/build-github-pages.py <output-folder> [base-path]
        base-path defaults to /Saleshuas01
Env:    NEXT_PUBLIC_CONTACT_EMAIL   email shown on the forms (default hello@saleshaus.in)
        NEXT_PUBLIC_FORM_ENDPOINT   optional form service URL (e.g. https://formsubmit.co/ajax/you@domain)
"""
import os, re, shutil, subprocess, sys
from pathlib import Path

src = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1]).resolve()
base = (sys.argv[2] if len(sys.argv) > 2 else "/Saleshuas01").rstrip("/")
work = Path("/tmp/saleshaus-static-build")

if work.exists():
    shutil.rmtree(work)
shutil.copytree(src, work, ignore=shutil.ignore_patterns(".next", ".git", ".data", "out", "node_modules"))
os.symlink(src / "node_modules", work / "node_modules", target_is_directory=True) if not (work / "node_modules").exists() else None

app = work / "src" / "app"
for p in [app / "admin", app / "api", app / "uploads", work / "src" / "middleware.ts", app / "sitemap.ts", app / "robots.ts"]:
    if p.is_dir():
        shutil.rmtree(p)
    elif p.exists():
        p.unlink()

# No per-request rendering on a static host
for f in app.rglob("*.tsx"):
    t = f.read_text()
    t2 = t.replace('export const dynamic = "force-dynamic";\n', "")
    if t2 != t:
        f.write_text(t2)

def add_params(path, code):
    t = path.read_text()
    path.write_text(code + "\n" + t if t.startswith("import") is False else re.sub(r"(\n\ntype P =)", "\n" + code + r"\1", t, count=1))

add_params(app / "(site)" / "blog" / "[slug]" / "page.tsx",
           'export async function generateStaticParams() { return (await getPosts("blog", 500)).map((p) => ({ slug: p.slug })); }\nexport const dynamicParams = false;')
add_params(app / "(site)" / "legal" / "[doc]" / "page.tsx",
           "export function generateStaticParams() { return Object.keys(LEGAL_DOCS).map((doc) => ({ doc })); }\nexport const dynamicParams = false;")
# No published customer stories yet: drop the story detail route until there are some
shutil.rmtree(app / "(site)" / "customers" / "[slug]")

cfg = work / "next.config.ts"
cfg.write_text(f'''import type {{ NextConfig }} from "next";
const nextConfig: NextConfig = {{
  output: "export",
  basePath: "{base}",
  trailingSlash: true,
  images: {{ unoptimized: true }},
  serverExternalPackages: ["@electric-sql/pglite"],
}};
export default nextConfig;
''')

env = dict(os.environ, NEXT_TELEMETRY_DISABLED="1", NEXT_PUBLIC_STATIC="1", NEXT_PUBLIC_BASE_PATH=base,
           NEXT_PUBLIC_CONTACT_EMAIL=os.environ.get("NEXT_PUBLIC_CONTACT_EMAIL", "hello@saleshaus.in"),
           SITE_URL=os.environ.get("SITE_URL", f"https://rakesh2415m.github.io{base}"))
env.pop("DATABASE_URL", None)
subprocess.run(["npx", "next", "build"], cwd=work, env=env, check=True)

# Root-relative files that Next doesn't prefix: images, the 3D model, the icon, plain links
built = work / "out"
pat = [
    (re.compile(r'(["\'`(])/(img/|hausi\.glb|icon\.png)'), rf"\1{base}/\2"),
]
for f in built.rglob("*"):
    if f.suffix in (".html", ".js", ".txt", ".css") and f.is_file():
        t = f.read_text(errors="ignore")
        t2 = t
        for rx, rep in pat:
            t2 = rx.sub(rep, t2)
        t2 = t2.replace(f"{base}{base}/", f"{base}/")
        if t2 != t:
            f.write_text(t2)
(built / ".nojekyll").write_text("")
if (built / "404" / "index.html").exists():
    shutil.copy(built / "404" / "index.html", built / "404.html")

if out.exists():
    for p in out.iterdir():
        if p.name == ".git":
            continue
        shutil.rmtree(p) if p.is_dir() else p.unlink()
else:
    out.mkdir(parents=True)
for p in built.iterdir():
    (shutil.copytree if p.is_dir() else shutil.copy2)(p, out / p.name)
print("Static site written to", out)
