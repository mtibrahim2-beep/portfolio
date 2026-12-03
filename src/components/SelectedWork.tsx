import { projects } from "@/content/projects";
import { ProjectCard, ProjectRow } from "./ProjectCard";
import { Reconciliation } from "./Reconciliation";
import { SectionHeading } from "./SectionHeading";

export function SelectedWork() {
  const [lead, ...rest] = projects;
  return (
    <section id="work" aria-labelledby="work-title">
      <div className="wrap py-section">
        <SectionHeading
          id="work-title"
          title="Selected work"
          note="Six pieces of work from my time at WeGro. The visuals use sample figures, because company and investor data stays private."
        />
        <div className="mt-10">
          <ProjectCard project={lead} lead />
        </div>
        {/* Each card spans two shared rows, so titles line up whatever the height of the visuals. */}
        <ul className="mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-0">
          {rest.slice(0, 2).map((p) => (
            <li key={p.id} className="min-w-0 lg:row-span-2 lg:grid lg:grid-rows-subgrid">
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
        <h3 className="mt-12 text-title font-bold tracking-[-0.015em]">More work</h3>
        <ul className="mt-4 border-t-2 border-navy">
          {rest.slice(2).map((p) => (
            <ProjectRow key={p.id} project={p} />
          ))}
        </ul>
        <Reconciliation />
      </div>
    </section>
  );
}
