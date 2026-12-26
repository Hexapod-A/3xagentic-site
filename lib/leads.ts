// Saves form submissions to the `leads` table. Never throws: a database problem must not lose the email.
import "server-only";
import { supabaseAdmin } from "@/lib/supabase";

export type LeadKind = "contact" | "consultation" | "newsletter";

export async function saveLead(kind: LeadKind, f: Record<string, string>, page: string): Promise<string | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  try {
    const { data, error } = await db
      .from("leads")
      .insert({
        kind,
        name: f["your-name"] || null,
        email: f.email,
        phone: f.phone || null,
        company: f["company-name"] || null,
        industry: f["business-industry"] || null,
        company_size: f["company-size"] || null,
        preferred_date: f["preferred-consultation-date"] || null,
        message: f["your-message"] || null,
        source_page: page || null,
      })
      .select("id")
      .single();
    if (error) { console.error("[leads] insert failed:", error.message); return null; }
    return data.id as string;
  } catch (err) {
    console.error("[leads] unexpected error:", err);
    return null;
  }
}

export async function markLeadEmailed(id: string) {
  const db = supabaseAdmin();
  if (!db) return;
  try { await db.from("leads").update({ email_sent: true }).eq("id", id); } catch { /* non-critical */ }
}
