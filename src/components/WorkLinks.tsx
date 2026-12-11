import Link from "next/link";
import { projects, type ProjectId } from "@/content/projects";

export function WorkLinks({ ids, className = "" }: { ids: ProjectId[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-5 text-small ${className}`}>
      {projects
        .filter((p) => ids.includes(p.id))
        .map((p) => (
          <li key={p.id}>
            <Link href={`/work/${p.id}`} className="link text-emerald-text inline-flex min-h-11 items-center lg:min-h-8">
              {p.shortTitle}
            </Link>
          </li>
        ))}
    </ul>
  );
}
