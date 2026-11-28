import "server-only";
import { randomUUID } from "node:crypto";
import { getDb, schema } from "./db";

const ALLOWED: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};
export const MAX_UPLOAD = 2 * 1024 * 1024;

/** Saves an image and returns its public URL. S3 when S3_BUCKET is set, otherwise the database (served at /uploads/...). */
export async function saveImage(file: File, folder: string): Promise<string> {
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error("Use a PNG, JPG, WebP or SVG image.");
  if (file.size > MAX_UPLOAD) throw new Error("Images must be 2 MB or smaller.");
  const key = `${folder}/${randomUUID()}.${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());
  const bucket = process.env.S3_BUCKET;
  if (bucket) {
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const s3 = new S3Client({ region: process.env.AWS_REGION || "ap-south-1" });
    await s3.send(
      new PutObjectCommand({ Bucket: bucket, Key: key, Body: buf, ContentType: file.type, CacheControl: "public, max-age=31536000, immutable" }),
    );
    const base = (process.env.S3_PUBLIC_URL || `https://${bucket}.s3.amazonaws.com`).replace(/\/$/, "");
    return `${base}/${key}`;
  }
  const db = await getDb();
  await db.insert(schema.uploads).values({ key, mime: file.type, data: buf.toString("base64") });
  return `/uploads/${key}`;
}
