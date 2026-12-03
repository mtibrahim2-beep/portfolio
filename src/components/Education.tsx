import { education } from "@/content/education";
import { SectionHeading } from "./SectionHeading";

export function Education() {
  const [degree, ...school] = education;
  return (
    <section id="education" aria-labelledby="education-title">
      <div className="wrap py-section">
        <SectionHeading id="education-title" title="Education" />
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <article className="border-t-2 border-navy pt-6 lg:col-span-7">
            <p className="figure text-small text-slate-text">{degree.period}</p>
            <h3 className="mt-1 text-[1.625rem] font-bold leading-tight tracking-[-0.02em]">{degree.title}</h3>
            <p className="mt-1">{degree.school}</p>
            <p className="figure mt-4 font-semibold text-emerald-text">
              {degree.result}, {degree.note}
            </p>
            {degree.courses ? (
              <>
                <h4 className="mt-7 text-small font-semibold text-navy">Relevant coursework</h4>
                <ul className="mt-2 grid grid-cols-1 gap-x-8 text-small sm:grid-cols-2">
                  {degree.courses.map((c) => (
                    <li key={c} className="border-b border-line py-2">
                      {c}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </article>
          <ul className="space-y-8 lg:col-span-4 lg:col-start-9">
            {school.map((e) => (
              <li key={e.title} className="border-t border-line-strong pt-5">
                <p className="figure text-small text-slate-text">{e.period}</p>
                <h3 className="mt-1 text-lg font-bold">{e.title}</h3>
                <p className="text-small">{e.school}</p>
                <p className="figure mt-1 text-small font-semibold text-navy">{e.result}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
