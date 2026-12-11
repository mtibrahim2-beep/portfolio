import { ChevronDown } from "lucide-react";
import { employer, employerDescription, formatPeriod, monthYear, roles } from "@/content/experience";
import { projects } from "@/content/projects";
import { contentUpdated } from "@/lib/site";
import { CareerChart } from "./CareerChart";
import { SectionHeading } from "./SectionHeading";
import { WorkLinks } from "./WorkLinks";

const list = "max-w-[66ch] list-disc space-y-2.5 pl-5 text-small marker:text-slate";

function Points({ points, className }: { points: string[]; className: string }) {
  return (
    <ul className={`${list} ${className}`}>
      {points.map((pt) => (
        <li key={pt.slice(0, 32)} className="pl-1">
          {pt}
        </li>
      ))}
    </ul>
  );
}

export function Experience() {
  const first = roles[roles.length - 1];
  return (
    <section id="experience" aria-labelledby="experience-title" className="border-y border-line bg-surface">
      <div className="wrap grid grid-cols-1 gap-10 py-section lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-16">
            <SectionHeading
              id="experience-title"
              title="Professional experience"
              note={`${employer}, Dhaka, is ${employerDescription}.`}
            />
            <p className="mt-4 font-semibold text-ink">
              Continuous since {monthYear(first.start)}, across four roles.
            </p>
            <CareerChart asOf={contentUpdated.slice(0, 7)} />
          </div>
        </div>

        <ol className="timeline timeline-vertical timeline-compact timeline-snap-icon lg:col-span-7 lg:col-start-6">
          {roles.map((role, i) => {
            const related = projects.filter((p) => p.roles.includes(role.id)).map((p) => p.id);
            const shown = i === 0 ? 3 : 2;
            return (
              <li key={role.id}>
                {i > 0 ? <hr aria-hidden="true" className="w-0.5 bg-line" /> : null}
                <div className="timeline-middle">
                  <span
                    aria-hidden="true"
                    className={`block size-3.5 rounded-full border-2 ${
                      role.end === null ? "border-emerald bg-emerald" : "border-line-strong bg-surface"
                    }`}
                  />
                </div>
                <div className={`timeline-end ms-4 sm:ms-6 ${i < roles.length - 1 ? "mb-9 sm:mb-12" : "mb-0"}`}>
                  <p className="figure flex flex-wrap items-center gap-x-3 text-small leading-none text-slate-text">
                    {formatPeriod(role.start, role.end)}
                    {role.partTime ? <span className="badge badge-sm border-transparent bg-tint text-caption text-body">Part-time</span> : null}
                  </p>
                  <h3 className="mt-2 text-title font-bold tracking-[-0.015em]">{role.title}</h3>
                  <p className="mt-2 max-w-[60ch] max-sm:hidden">{role.summary}</p>
                  <Points points={role.points.slice(0, shown)} className="mt-3 sm:mt-4" />

                  {role.points.length > shown ? (
                    <details className="group mt-1">
                      <summary className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-emerald-text hover:text-ink">
                        More detail<span className="sr-only"> on {role.title}</span>
                        <ChevronDown size={16} aria-hidden="true" className="transition-transform group-open:rotate-180" />
                      </summary>
                      <Points points={role.points.slice(shown)} className="mb-2 mt-1" />
                    </details>
                  ) : null}

                  <div className="mt-1 flex flex-wrap items-baseline gap-x-4 text-small">
                    <p className="text-slate-text">Related work</p>
                    <WorkLinks ids={related} />
                  </div>
                </div>
                {i < roles.length - 1 ? <hr aria-hidden="true" className="w-0.5 bg-line" /> : null}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
