import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

/** Serves images uploaded in the admin panel when S3 is not configured. */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  const db = await getDb();
  const [f] = await db.select().from(schema.uploads).where(eq(schema.uploads.key, key));
  if (!f) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(f.data, "base64"), {
    headers: { "Content-Type": f.mime, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" },
  });
}
