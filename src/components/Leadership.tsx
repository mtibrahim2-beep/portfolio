import { leadership } from "@/content/leadership";
import { SectionHeading } from "./SectionHeading";

export function Leadership() {
  return (
    <section id="leadership" aria-labelledby="leadership-title">
      <div className="wrap py-section-minor">
        <SectionHeading id="leadership-title" title="Leadership" note="Student societies and events I helped run." minor />
        <ul className="mt-6 grid grid-cols-1 gap-7 lg:gap-10 lg:grid-cols-3">
          {leadership.map((l) => (
            <li key={l.title} className="border-t-2 border-navy pt-4">
              <h3 className="text-lg font-bold tracking-[-0.01em]">{l.title}</h3>
              <p className="figure mt-1 text-small text-slate-text">{l.period}</p>
              <p className="mt-2 max-w-[58ch] text-small sm:mt-3">{l.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
