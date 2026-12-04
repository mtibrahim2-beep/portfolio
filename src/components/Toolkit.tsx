import { tools } from "@/content/tools";
import { SectionHeading } from "./SectionHeading";

export function Toolkit() {
  return (
    <section id="toolkit" aria-labelledby="toolkit-title" className="border-t border-line bg-surface">
      <div className="wrap grid grid-cols-1 gap-x-10 gap-y-6 py-section-minor lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading id="toolkit-title" title="Technical toolkit" note="Software I have worked with." minor />
        </div>
        <dl className="lg:col-span-8">
          {tools.map((g) => (
            <div key={g.group} className="grid grid-cols-1 gap-x-8 gap-y-1.5 border-t border-line py-4 sm:py-5 last:border-b sm:grid-cols-[11rem_1fr]">
              <dt className="text-slate-text">{g.group}</dt>
              <dd>
                <ul className="flex flex-wrap gap-x-8 gap-y-2 font-display text-lg font-semibold text-ink">
                  {g.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
