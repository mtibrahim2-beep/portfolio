import { Mail } from "lucide-react";
import { contact } from "@/content/contact";
import { profile } from "@/content/profile";
import { CvLink } from "./CvLink";
import { SectionHeading } from "./SectionHeading";

const rows = [
  { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
  { label: "Phone", value: contact.phone, href: contact.phoneHref },
  { label: "LinkedIn", value: profile.name, href: contact.linkedin, external: true },
  { label: "Location", value: contact.location },
];

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title">
      <div className="wrap grid grid-cols-1 gap-10 py-section lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading
            id="contact-title"
            title="Contact"
            note="Happy to talk about finance, reporting and analytics work. Email is the quickest way to reach me."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`mailto:${contact.email}`} className="btn btn-primary">
              <Mail size={16} aria-hidden="true" />
              Email me
            </a>
            <CvLink />
          </div>
        </div>
        <dl className="border-t-2 border-ink lg:col-span-7">
          {rows.map((r) => (
            <div key={r.label} className="grid grid-cols-[5.5rem_1fr] items-center gap-4 border-b border-line py-1 sm:py-3 sm:grid-cols-[9rem_1fr]">
              <dt className="text-small text-slate-text">{r.label}</dt>
              <dd className="flex min-h-11 min-w-0 items-center text-ink sm:text-lg">
                {r.href ? (
                  <a
                    href={r.href}
                    className="link text-emerald-text min-w-0 py-2 [overflow-wrap:anywhere]"
                    {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {r.value}
                    {r.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
                  </a>
                ) : (
                  r.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
