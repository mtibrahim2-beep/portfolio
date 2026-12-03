import Link from "next/link";
import { projects } from "@/content/projects";
import { skills } from "@/content/skills";
import { SectionHeading } from "./SectionHeading";

const titleOf = (id: string) => projects.find((p) => p.id === id)!.title;

export function Expertise() {
  return (
    <section id="expertise" aria-labelledby="expertise-title">
      <div className="wrap py-section">
        <SectionHeading id="expertise-title" title="Expertise" note="Each area links to the work behind it." />
        <ul className="mt-10 border-t-2 border-navy">
          {skills.map((s) => (
            <li key={s.name} className="grid grid-cols-1 gap-x-10 gap-y-3 border-b border-line py-7 lg:grid-cols-12">
              <h3 className="text-title font-bold tracking-[-0.015em] lg:col-span-4">{s.name}</h3>
              <p className="max-w-[62ch] lg:col-span-5">{s.detail}</p>
              <ul className="text-small lg:col-span-3">
                {s.evidence.map((id) => (
                  <li key={id}>
                    <Link href={`/work/${id}`} className="text-link inline-block py-1">
                      {titleOf(id)}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
