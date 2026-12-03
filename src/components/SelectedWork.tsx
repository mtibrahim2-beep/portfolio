import { projects } from "@/content/projects";
import { ProjectCard } from "./ProjectCard";
import { Reconciliation } from "./Reconciliation";
import { SectionHeading } from "./SectionHeading";

export function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title">
      <div className="wrap py-section">
        <SectionHeading
          id="work-title"
          title="Selected work"
          note="Six pieces of work from my time at WeGro. The visuals use sample figures, because company and investor data stays private."
        />
        <ul className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {projects.map((p) => (
            <li key={p.id} className="min-w-0">
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
        <Reconciliation />
      </div>
    </section>
  );
}
