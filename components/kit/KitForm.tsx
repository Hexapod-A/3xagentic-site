"use client";
// Wraps the kit's form markup (same classes as the demo) and posts it to /api/forms, which sends it with Resend.
// Shows the kit's own success / error message box, and field errors under each field.
import { useEffect, useRef, useState, type ReactNode } from "react";

type Kind = "newsletter" | "contact" | "consultation";

export default function KitForm({ kind, className, children }: { kind: Kind; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLFormElement>(null);
  const started = useRef(Date.now());
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    // Native date picker for the date field, shown as a plain text box until focused (like the kit).
    form.querySelectorAll<HTMLInputElement>("input[data-kit-date]").forEach((i) => {
      i.addEventListener("focus", () => { i.type = "date"; try { i.showPicker?.(); } catch {} });
      i.addEventListener("blur", () => { if (!i.value) i.type = "text"; });
    });
    // Native <select> laid over the kit's dropdown look; show the chosen value in the kit's placeholder.
    form.querySelectorAll<HTMLSelectElement>("select[data-kit-select]").forEach((s) => {
      s.addEventListener("change", () => {
        const ph = s.closest(".mf_select__control")?.querySelector<HTMLElement>(".mf_select__placeholder");
        if (ph) { ph.textContent = s.value ? s.options[s.selectedIndex].text : "Select Here "; ph.style.color = s.value ? "inherit" : ""; }
      });
    });
  }, []);

  const showMessage = (ok: boolean, text: string) => {
    const form = ref.current;
    const wrap = form?.querySelector<HTMLElement>(".mf-response-msg-wrap");
    if (!wrap) return;
    const box = wrap.querySelector<HTMLElement>(".mf-response-msg");
    const icon = wrap.querySelector<HTMLElement>("i");
    const p = wrap.querySelector<HTMLElement>("p");
    box?.classList.toggle("wf-error-res", !ok);
    if (icon) icon.className = ok ? "mf-success-icon fas fa-check" : "mf-alert-icon fas fa-exclamation-triangle";
    if (p) p.textContent = text;
    wrap.setAttribute("data-show", "1");
    wrap.setAttribute("role", ok ? "status" : "alert");
  };

  const clearFieldErrors = () => ref.current?.querySelectorAll(".mf-error-message.kit-error").forEach((e) => e.remove());
  const fieldErrors = (errors: Record<string, string>) => {
    for (const [name, msg] of Object.entries(errors)) {
      const el = ref.current?.querySelector<HTMLElement>(`[name="${CSS.escape(name)}"]`);
      const wrap = el?.closest(".mf-input-wrapper");
      if (!wrap) continue;
      const span = document.createElement("span");
      span.className = "mf-error-message kit-error";
      span.textContent = msg;
      wrap.appendChild(span);
    }
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    clearFieldErrors();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    fd.forEach((v, k) => { if (typeof v === "string") data[k] = v; });
    setSending(true);
    try {
      const res = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, fields: data, elapsedMs: Date.now() - started.current, page: location.pathname }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; errors?: Record<string, string> };
      if (json.errors) fieldErrors(json.errors);
      if (res.ok && json.ok) {
        showMessage(true, json.message || "Thank you! Your message has been sent.");
        ref.current?.reset();
        ref.current?.querySelectorAll<HTMLElement>(".mf_select__placeholder").forEach((ph) => { ph.textContent = "Select Here "; ph.style.color = ""; });
      } else {
        showMessage(false, json.message || "Sorry, something went wrong. Please try again.");
      }
    } catch {
      showMessage(false, "Network error. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form ref={ref} className={className} onSubmit={onSubmit} noValidate={false} aria-busy={sending} data-kind={kind}>
      {/* Spam trap: people never see or fill this field. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {children}
    </form>
  );
}
