import { leadership } from "@/content/leadership";
import { SectionHeading } from "./SectionHeading";

export function Leadership() {
  return (
    <section id="leadership" aria-labelledby="leadership-title" className="border-t border-line bg-white">
      <div className="wrap py-section">
        <SectionHeading id="leadership-title" title="Leadership" note="Student societies and events I helped run." />
        <ul className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
          {leadership.map((l) => (
            <li key={l.title} className="border-t-2 border-navy pt-5">
              <h3 className="text-lg font-bold tracking-[-0.01em]">{l.title}</h3>
              {l.period ? <p className="figure mt-1 text-small text-slate-text">{l.period}</p> : null}
              <p className="mt-3 max-w-[58ch] text-small">{l.detail}</p>
              {l.figure ? (
                <p className="mt-5 flex items-center gap-4 text-small">
                  <span className="figure font-display text-[2rem] font-bold leading-none tracking-[-0.03em] text-navy">
                    {l.figure.value}
                  </span>
                  <span className="text-slate-text">{l.figure.label}</span>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
