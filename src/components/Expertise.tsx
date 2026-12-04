import { skills } from "@/content/skills";
import { tools } from "@/content/tools";
import { SectionHeading } from "./SectionHeading";
import { WorkLinks } from "./WorkLinks";

export function Expertise() {
  return (
    <section id="expertise" aria-labelledby="expertise-title">
      <div className="wrap py-section">
        <SectionHeading id="expertise-title" title="Expertise and tools" note="Each area links to the work behind it." />
        <ul className="mt-10 border-t-2 border-ink">
          {skills.map((s) => (
            <li key={s.name} className="grid grid-cols-1 gap-x-10 gap-y-2 border-b border-line py-5 lg:py-7 lg:grid-cols-12">
              <h3 className="text-title font-bold tracking-[-0.015em] lg:col-span-4">{s.name}</h3>
              <p className="max-w-[62ch] lg:col-span-5">{s.detail}</p>
              <WorkLinks ids={s.evidence} className="lg:col-span-3 lg:-mt-0.5 lg:flex-col" />
            </li>
          ))}
        </ul>
        <div id="toolkit" className="mt-10 grid grid-cols-1 gap-x-10 gap-y-3 lg:grid-cols-12">
          <h3 className="text-title font-bold tracking-[-0.015em] lg:col-span-4">Software I have worked with</h3>
          <dl className="space-y-3 lg:col-span-8">
            {tools.map((g) => (
              <div key={g.group} className="grid grid-cols-1 gap-x-8 sm:grid-cols-[11rem_1fr]">
                <dt className="text-slate-text">{g.group}</dt>
                <dd className="font-medium text-ink">{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
