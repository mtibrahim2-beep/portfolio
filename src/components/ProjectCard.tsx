import Link from "next/link";
import { periodOf, rolesById } from "@/content/experience";
import type { Project } from "@/content/projects";
import { ProjectVisual } from "./ProjectVisual";
import { StatusTag } from "./StatusTag";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-[border-color,box-shadow] focus-within:border-line-strong hover:border-line-strong hover:shadow-raised">
      <ProjectVisual id={project.id} className="min-h-[19rem] border-b border-line p-4 sm:p-7" />
      <div className="flex flex-1 flex-col p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-caption text-slate-text">
          <p className="figure">{periodOf(project.roles)}</p>
          <StatusTag status={project.status} />
        </div>
        <h3 className="mt-3 text-title font-bold tracking-[-0.02em]">
          <Link href={`/work/${project.id}`} className="after:absolute after:inset-0 after:rounded-lg">
            {project.title}
          </Link>
        </h3>
        <p className="mt-1 text-small text-slate-text">{rolesById(project.roles).map((r) => r.title).join(", then ")}</p>
        <p className="mt-4">{project.description}</p>
        <p className="mt-3 text-small">
          <span className="font-semibold text-navy">Result: </span>
          {project.result}
        </p>
        <p aria-hidden="true" className="mt-auto pt-5 text-small font-semibold text-emerald-text group-hover:underline group-hover:underline-offset-4">
          View case study
        </p>
      </div>
    </article>
  );
}
