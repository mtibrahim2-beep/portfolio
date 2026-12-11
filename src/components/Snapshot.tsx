import { metrics } from "@/content/achievements";
import { about } from "@/content/profile";
import { SectionHeading } from "./SectionHeading";

export function Snapshot() {
  return (
    <section id="about" aria-labelledby="about-title" className="border-y border-line bg-surface">
      <div className="wrap py-section">
        <SectionHeading id="about-title" title="Professional snapshot" />

        <ul className="mt-10 grid grid-cols-2 gap-x-5 sm:gap-x-8 lg:grid-cols-4">
          {metrics.map((m) => (
            <li key={m.label} className="pb-8">
              <span aria-hidden="true" className="double-rule reveal-rule mb-5 text-ink" />
              <p className="reveal-rise figure font-display text-[2.75rem] font-extrabold leading-none tracking-[-0.04em] text-ink sm:text-[3.5rem] xl:text-[4.25rem]">
                {m.value}
              </p>
              <p className="mt-3 font-semibold text-ink">{m.label}</p>
              <p className="mt-1 text-small text-slate-text">{m.context}</p>
            </li>
          ))}
        </ul>

        <div className="mt-4 grid grid-cols-1 gap-8 sm:mt-6 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-7">
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="max-w-[66ch] text-[1.0625rem]">
                {p}
              </p>
            ))}
          </div>
          <dl className="self-start lg:col-span-5">
            {about.facts.map((f) => (
              <div key={f.label} className="grid grid-cols-[6rem_1fr] gap-3 border-b border-line py-3 text-small first:border-t">
                <dt className="text-slate-text">{f.label}</dt>
                <dd className="text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
