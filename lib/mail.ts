// Sends form submissions with Resend. Server only.
// Env: RESEND_API_KEY, CONTACT_TO_EMAIL, RESEND_FROM_EMAIL (see .env.example and README).
import { Resend } from "resend";

export type SendResult = { ok: true; id?: string; confirmationSent: boolean } | { ok: false; code: "not_configured" | "send_failed"; detail?: string };

const SITE = "3x Agentic";

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const labelOf = (k: string) => k.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export function mailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev";
  return { apiKey, to, from, ready: Boolean(apiKey && to) };
}

const SUBJECTS: Record<string, string> = {
  contact: "New contact message",
  consultation: "New consultation request",
  newsletter: "New newsletter signup",
};

const THANKS: Record<string, string> = {
  contact: "Thanks for your message. We received it and will reply soon.",
  consultation: "Thanks for booking a consultation. We received your request and will confirm the date with you soon.",
  newsletter: "Thanks for subscribing. You will get our latest updates by email.",
};

export async function sendFormEmails(kind: string, fields: Record<string, string>, page: string): Promise<SendResult> {
  const { apiKey, to, from, ready } = mailConfig();
  if (!ready) return { ok: false, code: "not_configured" };
  const resend = new Resend(apiKey);
  const visitor = fields.email;
  const rows = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#555;vertical-align:top">${escapeHtml(labelOf(k))}</td><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`)
    .join("");
  const text = Object.entries(fields).filter(([, v]) => v).map(([k, v]) => `${labelOf(k)}: ${v}`).join("\n");
  const subject = `${SUBJECTS[kind] ?? "New form submission"} – ${SITE}`;

  const owner = await resend.emails.send({
    from: `${SITE} <${from}>`,
    to: [to!],
    replyTo: visitor || undefined,
    subject,
    html: `<h2 style="font-family:Arial,sans-serif">${escapeHtml(subject)}</h2><table style="font-family:Arial,sans-serif;font-size:14px">${rows}</table><p style="font-family:Arial,sans-serif;color:#888;font-size:12px">Sent from the ${escapeHtml(page || "/")} page.</p>`,
    text: `${subject}\n\n${text}\n\nPage: ${page || "/"}`,
  });
  if (owner.error) return { ok: false, code: "send_failed", detail: owner.error.message };

  // Confirmation to the visitor. A failure here does not fail the form
  // (with the onboarding@resend.dev test sender, Resend only delivers to your own address).
  let confirmationSent = false;
  if (visitor) {
    const name = fields["your-name"] ? ` ${fields["your-name"].split(" ")[0]}` : "";
    const msg = THANKS[kind] ?? THANKS.contact;
    const conf = await resend.emails.send({
      from: `${SITE} <${from}>`,
      to: [visitor],
      replyTo: to,
      subject: `We received your message – ${SITE}`,
      html: `<p style="font-family:Arial,sans-serif;font-size:15px">Hi${escapeHtml(name)},</p><p style="font-family:Arial,sans-serif;font-size:15px">${escapeHtml(msg)}</p><p style="font-family:Arial,sans-serif;font-size:15px">— ${SITE}</p>`,
      text: `Hi${name},\n\n${msg}\n\n— ${SITE}`,
    });
    confirmationSent = !conf.error;
    if (conf.error) console.warn("[forms] confirmation email not sent:", conf.error.message);
  }
  return { ok: true, id: owner.data?.id, confirmationSent };
}
