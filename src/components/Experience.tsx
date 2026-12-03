import { ChevronDown } from "lucide-react";
import { employer, formatPeriod, roles } from "@/content/experience";
import { contentUpdated } from "@/lib/site";
import { SectionHeading } from "./SectionHeading";
import { TenureChart } from "./TenureChart";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="border-y border-line bg-white">
      <div className="wrap grid grid-cols-1 gap-12 py-section lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading id="experience-title" title="Professional experience" note={`Four roles at ${employer}, Dhaka.`} />
            <TenureChart asOf={contentUpdated.slice(0, 7)} />
          </div>
        </div>

        <ol className="lg:col-span-7 lg:col-start-6">
          {roles.map((role, i) => (
            <li key={role.id} className="relative pb-12 pl-8 last:pb-0 sm:pl-10">
              {i < roles.length - 1 ? (
                <span aria-hidden="true" className="absolute -bottom-1.5 left-1.5 top-3 w-0.5 bg-line" />
              ) : null}
              <span
                aria-hidden="true"
                className={`absolute left-0 top-1.5 size-3.5 rounded-full border-2 ${
                  role.end === null ? "border-emerald bg-emerald" : "border-line-strong bg-white"
                }`}
              />
              <p className="figure flex flex-wrap items-center gap-x-3 text-small text-slate-text">
                {formatPeriod(role.start, role.end)}
                {role.partTime ? <span className="rounded-sm bg-tint px-2 py-0.5 text-caption text-body">Part-time</span> : null}
              </p>
              <h3 className="mt-1 text-title font-bold tracking-[-0.015em]">{role.title}</h3>
              <p className="mt-2 max-w-[60ch]">{role.summary}</p>

              <details className="group mt-2" open={i === 0}>
                <summary className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-emerald-text hover:text-navy">
                  Responsibilities<span className="sr-only"> as {role.title}</span>
                  <ChevronDown size={16} aria-hidden="true" className="transition-transform group-open:rotate-180" />
                </summary>
                <ul className="mt-2 max-w-[66ch] list-disc space-y-2.5 pl-5 text-small marker:text-gold">
                  {role.points.map((pt) => (
                    <li key={pt.slice(0, 32)} className="pl-1">
                      {pt}
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
