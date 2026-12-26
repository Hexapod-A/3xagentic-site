import Link from "next/link";

const ACCENTS = ["var(--e-global-color-accent, #FF6002)", "#FFAA00", "#0DB04B", "#0A7CFF", "#FF4DA6", "#25272A"];

const INDUSTRIES: { title: string; tags: string[]; text: string }[] = [
  { title: "Real Estate", tags: ["Lead gen", "Follow-up", "Scheduling"], text: "Automatic inquiry handling, property matching, viewing bookings." },
  { title: "Law Firms", tags: ["Intake", "Drafting", "Billing"], text: "Client onboarding, document generation, payment follow-up." },
  { title: "Healthcare", tags: ["Bookings", "Reminders", "Retention"], text: "Appointment automation, no-show prevention, patient follow-up." },
  { title: "E-Commerce", tags: ["Orders", "Recovery", "Retention"], text: "Cart recovery, order updates, customer re-engagement." },
  { title: "Restaurants", tags: ["Reservations", "Reviews", "Loyalty"], text: "Booking management, review responses, repeat customer campaigns." },
  { title: "Logistics", tags: ["Dispatch", "Tracking", "Billing"], text: "Driver assignment, live updates, automated invoicing." },
  { title: "Finance & Accounting", tags: ["Reporting", "Compliance", "Outreach"], text: "Client reports, tax reminders, lead nurture sequences." },
  { title: "Training & Coaching", tags: ["Enrollment", "Progress", "Upsell"], text: "Automated sign-ups, student check-ins, next-course offers." },
  { title: "Hospitality", tags: ["Bookings", "Guest Comms", "Pricing"], text: "Channel sync, automated guest messaging, dynamic rates." },
  { title: "Construction", tags: ["Quoting", "Updates", "Invoicing"], text: "Auto-estimates, milestone reports, payment tracking." },
  { title: "Fitness & Gyms", tags: ["Onboarding", "Retention", "Classes"], text: "Member welcome flows, attendance alerts, class bookings." },
  { title: "Recruitment", tags: ["Screening", "Scheduling", "Pipeline"], text: "CV filtering, interview coordination, candidate nurture." },
];

export default function IndustryGrid() {
  return (
    <>
      {INDUSTRIES.map((it, i) => (
        <article key={it.title} className="ind-card" style={{ borderLeftColor: ACCENTS[i % ACCENTS.length] }}>
          <span className="ind-index">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="ind-title">{it.title}</h3>
          <ul className="ind-tags" aria-label={`${it.title} focus areas`}>
            {it.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="ind-text">{it.text}</p>
          <Link href="/contact" className="ind-link">
            Book a free automation audit
          </Link>
        </article>
      ))}
    </>
  );
}
