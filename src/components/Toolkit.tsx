import { tools } from "@/content/tools";
import { SectionHeading } from "./SectionHeading";

export function Toolkit() {
  return (
    <section id="toolkit" aria-labelledby="toolkit-title" className="border-y border-line bg-white">
      <div className="wrap grid grid-cols-1 gap-10 py-section lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading id="toolkit-title" title="Technical toolkit" note="Software I use at work." />
        </div>
        <dl className="lg:col-span-8">
          {tools.map((g) => (
            <div key={g.group} className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-line py-6 last:border-b sm:grid-cols-[11rem_1fr]">
              <dt className="text-slate-text">{g.group}</dt>
              <dd>
                <ul className="flex flex-wrap gap-x-8 gap-y-2 font-display text-lg font-semibold text-navy">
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
