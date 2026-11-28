import { NextResponse, type NextRequest } from "next/server";
import { submitEnquiry } from "@/lib/enquiry";

export async function POST(req: NextRequest) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > 20000) return NextResponse.json({ ok: false, error: "Request too large" }, { status: 413 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const res = await submitEnquiry(body, { ip, userAgent: req.headers.get("user-agent") || "" });
  return NextResponse.json(res, { status: res.ok ? 200 : 422 });
}
