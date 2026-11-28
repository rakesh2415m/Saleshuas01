import "server-only";

export type Mail = { to: string[]; subject: string; text: string; html?: string; replyTo?: string };

/** Sends through AWS SES when SES_FROM is set; otherwise logs the email (local development). */
export async function sendMail(m: Mail): Promise<boolean> {
  const to = m.to.map((s) => s.trim()).filter(Boolean);
  if (!to.length) return false;
  const from = process.env.SES_FROM;
  if (!from) {
    console.info(`[saleshaus] email (not sent, SES_FROM not set) to ${to.join(", ")}: ${m.subject}`);
    return false;
  }
  try {
    const { SESClient, SendEmailCommand } = await import("@aws-sdk/client-ses");
    const ses = new SESClient({ region: process.env.AWS_REGION || "ap-south-1" });
    await ses.send(
      new SendEmailCommand({
        Source: from,
        Destination: { ToAddresses: to },
        ReplyToAddresses: m.replyTo ? [m.replyTo] : undefined,
        Message: {
          Subject: { Data: m.subject, Charset: "UTF-8" },
          Body: { Text: { Data: m.text, Charset: "UTF-8" }, ...(m.html ? { Html: { Data: m.html, Charset: "UTF-8" } } : {}) },
        },
      }),
    );
    return true;
  } catch (e) {
    console.error("[saleshaus] email failed", e);
    return false;
  }
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
