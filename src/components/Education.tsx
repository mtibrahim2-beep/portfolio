import { education } from "@/content/education";
import { SectionHeading } from "./SectionHeading";

/** Shares one white band with the toolkit above it. */
export function Education() {
  const [degree, ...school] = education;
  return (
    <section id="education" aria-labelledby="education-title" className="border-b border-line bg-white">
      <div className="wrap grid grid-cols-1 gap-x-10 gap-y-6 pb-section-minor lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading id="education-title" title="Education" minor />
        </div>
        <div className="lg:col-span-8">
          <article className="border-t-2 border-navy pt-5">
            <h3 className="text-title font-bold tracking-[-0.015em]">{degree.title}</h3>
            <p className="figure mt-1">
              {degree.school}, {degree.period}
            </p>
            <p className="figure mt-2 font-semibold text-emerald-text">
              {degree.result}, {degree.note}
            </p>
            {degree.courses ? (
              <p className="mt-3 max-w-[66ch] text-small">
                <span className="font-semibold text-navy">Relevant coursework: </span>
                {degree.courses.join(", ")}.
              </p>
            ) : null}
          </article>
          <ul className="mt-8 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2">
            {school.map((e) => (
              <li key={e.title} className="border-t border-line pt-4">
                <h3 className="font-bold">{e.title}</h3>
                <p className="mt-1 text-small">{e.school}</p>
                <p className="figure mt-1 text-small text-slate-text">
                  {e.period}, <span className="font-semibold text-navy">{e.result}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
