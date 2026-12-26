// POST /api/forms — every site form (contact, consultation, newsletter) posts here.
// Validates with zod, drops bots (honeypot + too-fast submit), rate-limits by IP, then sends with Resend.
import { NextResponse } from "next/server";
import { z } from "zod";
import { sendFormEmails } from "@/lib/mail";
import { saveLead, markLeadEmailed } from "@/lib/leads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const text = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters.`);
const req = (max: number, msg = "This field is required.") => text(max).min(1, msg);
const email = z.string().trim().min(1, "Please enter your email.").email("Please enter a valid email address.").max(200);
const phone = z.string().trim().min(1, "Please enter your phone number.").max(40).regex(/^[+()\d\s.-]{6,}$/, "Please enter a valid phone number.");

const schemas = {
  newsletter: z.object({ email }),
  contact: z.object({ "your-name": req(120, "Please enter your name."), phone, email, "your-message": text(5000).optional().default("") }),
  consultation: z.object({
    "your-name": req(120, "Please enter your name."),
    phone,
    email,
    "company-name": req(160, "Please enter your company name."),
    "business-industry": req(80, "Please choose an industry."),
    "company-size": req(80, "Please choose a company size."),
    "preferred-consultation-date": req(40, "Please pick a date."),
    "your-message": text(5000).optional().default(""),
  }),
} as const;

const body = z.object({
  kind: z.enum(["newsletter", "contact", "consultation"]),
  fields: z.record(z.string(), z.string().max(6000)),
  elapsedMs: z.number().optional(),
  page: z.string().max(200).optional(),
});

// Simple in-memory rate limit: 5 submissions per IP per 10 minutes (per server instance).
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= LIMIT) { hits.set(ip, list); return true; }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return false;
}

const OK_MESSAGE: Record<string, string> = {
  newsletter: "Thanks for subscribing!",
  contact: "Thank you! Your message has been sent. Check your inbox for a confirmation.",
  consultation: "Thank you! Your consultation request has been sent. Check your inbox for a confirmation.",
};

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }
  const parsed = body.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  const { kind, fields, elapsedMs, page } = parsed.data;

  // Bots: filled the hidden field, or submitted faster than a person can. Answer "ok" and send nothing.
  if ((fields.website ?? "").trim() !== "" || (typeof elapsedMs === "number" && elapsedMs < 1500)) {
    return NextResponse.json({ ok: true, message: OK_MESSAGE[kind] });
  }

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
  if (limited(ip)) {
    return NextResponse.json({ ok: false, message: "Too many submissions. Please wait a few minutes and try again." }, { status: 429 });
  }

  const result = schemas[kind].safeParse(fields);
  if (!result.success) {
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const k = String(issue.path[0] ?? "form");
      if (!errors[k]) errors[k] = issue.message;
    }
    return NextResponse.json({ ok: false, message: "Please check the highlighted fields.", errors }, { status: 422 });
  }

  try {
    // Save first: the lead is kept even if the email fails. null = Supabase not connected or the save failed.
    const leadId = await saveLead(kind, result.data as Record<string, string>, page ?? "");
    const sent = await sendFormEmails(kind, result.data as Record<string, string>, page ?? "");
    if (leadId && sent.ok) await markLeadEmailed(leadId);
    if (leadId && !sent.ok) {
      console.error("[forms] lead saved but email failed:", sent.code, sent.ok ? "" : sent.detail);
      return NextResponse.json({ ok: true, message: OK_MESSAGE[kind] });
    }
    if (!sent.ok && sent.code === "not_configured") {
      console.error("[forms] RESEND_API_KEY or CONTACT_TO_EMAIL is not set; nothing was sent.");
      return NextResponse.json({ ok: false, message: "The form is not set up yet, so your message was not sent. Please email us directly." }, { status: 503 });
    }
    if (!sent.ok) {
      console.error("[forms] Resend error:", sent.detail);
      return NextResponse.json({ ok: false, message: "Sorry, your message could not be sent. Please try again later." }, { status: 502 });
    }
    return NextResponse.json({ ok: true, message: OK_MESSAGE[kind] });
  } catch (err) {
    console.error("[forms] unexpected error:", err);
    return NextResponse.json({ ok: false, message: "Sorry, your message could not be sent. Please try again later." }, { status: 500 });
  }
}
