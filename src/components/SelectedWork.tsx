import { projects } from "@/content/projects";
import { ProjectCard, ProjectRow } from "./ProjectCard";
import { Reconciliation } from "./Reconciliation";
import { SectionHeading } from "./SectionHeading";
import { StatementVisual } from "./StatementVisual";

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
        <ul className="mt-4 border-t-2 border-ink">
          {rest.slice(2).map((p) => (
            <ProjectRow key={p.id} project={p} />
          ))}
        </ul>
        <div id="statement" className="mt-14 grid grid-cols-1 items-center gap-x-16 gap-y-6 lg:mt-20 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="text-[clamp(1.5rem,1.2rem+1.2vw,2.125rem)] font-bold leading-tight tracking-[-0.015em]">Two exercises to try</h3>
            <p className="mt-3 max-w-[52ch]">
              Read an income statement, then reconcile a bank account. Both are everyday finance work, and you get new problems on every visit.
            </p>
          </div>
          <div className="min-w-0 lg:col-span-7">
            <StatementVisual />
          </div>
        </div>
        <Reconciliation />
      </div>
    </section>
  );
}
