import Link from "next/link";
import { periodOf, rolesById } from "@/content/experience";
import type { Project } from "@/content/projects";
import { ProjectVisual } from "./ProjectVisual";
import { StatusTag } from "./StatusTag";

const roleNames = (p: Project) => rolesById(p.roles).map((r) => r.title).join(", then ");

/** The lead card keeps its visual on phones. The others drop it there to keep the page short. */
export function ProjectCard({ project, lead = false }: { project: Project; lead?: boolean }) {
  return (
    <article
      id={`work-${project.id}`}
      className={`group relative overflow-clip rounded-lg border border-line bg-surface transition-[border-color,box-shadow] focus-within:border-line-strong hover:border-line-strong hover:shadow-raised ${
        lead ? "lg:grid lg:grid-cols-2" : "lg:row-span-2 lg:grid lg:grid-rows-subgrid"
      }`}
    >
      <ProjectVisual
        id={project.id}
        className={`reveal-print border-line p-4 max-lg:border-b sm:p-7 ${lead ? "lg:border-r lg:p-10" : "max-sm:hidden lg:border-b"}`}
      />
      <div className={`flex flex-col p-5 sm:p-7 ${lead ? "lg:justify-center lg:p-10" : ""}`}>
        <div>
          <StatusTag status={project.status} />
        </div>
        <h3 className={`mt-3 font-bold tracking-[-0.02em] ${lead ? "text-title lg:text-[1.875rem] lg:leading-tight" : "text-title"}`}>
          <Link href={`/work/${project.id}`} className="after:absolute after:inset-0 after:rounded-lg">
            {project.title}
          </Link>
        </h3>
        <p className="figure mt-1.5 text-small text-slate-text">
          {roleNames(project)}
          <span className="block">{periodOf(project.roles)}</span>
        </p>
        <p className="mt-4">{project.description}</p>
        {/* The lead project's results are already in the snapshot above. */}
        {lead ? null : (
          <p className="mt-3 text-small max-sm:hidden">
            <span className="font-semibold text-ink">{project.outcome.label}: </span>
            {project.outcome.text}
          </p>
        )}
        <p
          aria-hidden="true"
          className={`pt-5 text-small font-semibold text-emerald-text group-hover:underline group-hover:underline-offset-4 ${lead ? "" : "mt-auto"}`}
        >
          {project.id === "mis-reporting-framework" ? "View case study and explore the system" : "View case study"}
        </p>
      </div>
    </article>
  );
}

/** Shorter entry for the work that has less to tell. */
export function ProjectRow({ project }: { project: Project }) {
  return (
    <li
      id={`work-${project.id}`}
      className="group relative grid grid-cols-1 gap-x-10 gap-y-2 border-b border-line py-4 lg:grid-cols-12 lg:py-5 lg:items-baseline"
    >
      <h4 className="font-display text-lg font-bold leading-snug tracking-[-0.01em] text-ink lg:col-span-4">
        <Link
          href={`/work/${project.id}`}
          className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-emerald group-hover:underline-offset-4"
        >
          {project.title}
        </Link>
      </h4>
      <p className="lg:col-span-5">{project.description}</p>
      <p className="lg:col-span-3 lg:text-right">
        <StatusTag status={project.status} />
      </p>
    </li>
  );
}
