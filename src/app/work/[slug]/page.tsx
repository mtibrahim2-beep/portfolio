import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { CvLink } from "@/components/CvLink";
import { MisSystem } from "@/components/MisSystem";
import { ProjectVisual } from "@/components/ProjectVisual";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StatusTag } from "@/components/StatusTag";
import { contact } from "@/content/contact";
import { employer, periodOf, rolesById } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.id === slug);
  if (!project) return {};
  const title = `${project.title} | ${profile.name}`;
  const description = `${project.description} ${project.outcome.text}`;
  const url = `/work/${project.id}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title, description, siteName: profile.name },
    twitter: { card: "summary_large_image", title, description },
  };
}

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-title font-bold">
        {title}
      </h2>
      <div className="mt-3 max-w-[62ch]">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2.5 pl-5 marker:text-slate">
      {items.map((c) => (
        <li key={c.slice(0, 32)} className="pl-1">
          {c}
        </li>
      ))}
    </ul>
  );
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.id === slug);
  if (index === -1) notFound();
  const project = projects[index];
  // The MIS study shows the working system in place of an illustration.
  const live = project.id === "mis-reporting-framework";
  const next = projects[(index + 1) % projects.length];

  const approach = project.approach ? (
      <Part id="approach" title="How I approached it">
        <div className="space-y-3">
          {project.approach.map((a) => (
            <p key={a.slice(0, 32)}>{a}</p>
          ))}
        </div>
      </Part>
    ) : null;

  return (
    <>
      <SiteHeader current="work" />
      <main id="main" className="wrap pb-section pt-8">
        <Link href={`/#work-${project.id}`} className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-emerald-text hover:text-ink">
          <ArrowLeft size={16} aria-hidden="true" />
          All work
        </Link>

        <h1 className="mt-6 max-w-[22ch] text-[clamp(2rem,1.4rem+2.4vw,3.25rem)] font-extrabold leading-[1.08] tracking-[-0.025em]">
          {project.title}
        </h1>
        <p className="mt-5 max-w-[56ch] text-lg">{project.description}</p>

        <dl className="mt-8 grid grid-cols-1 gap-x-10 gap-y-4 border-y border-line py-5 text-small sm:grid-cols-[auto_auto_auto] sm:justify-start">
          <div>
            <dt className="text-slate-text">Role</dt>
            {rolesById(project.roles).map((r) => (
              <dd key={r.id} className="font-medium text-ink">
                {r.title}
                {r.partTime ? " (part-time)" : ""}
              </dd>
            ))}
            <dd>{employer}</dd>
          </div>
          <div>
            <dt className="text-slate-text">Role period</dt>
            <dd className="figure font-medium text-ink">{periodOf(project.roles)}</dd>
          </div>
          <div>
            <dt className="text-slate-text">Status</dt>
            <dd className="mt-0.5">
              <StatusTag status={project.status} />
            </dd>
          </div>
        </dl>

        {live ? <MisSystem /> : null}

        {/* Context comes first on phones; on wide screens the visual holds the left column. */}
        <div className={`grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12 ${live ? "mt-section-minor border-t-2 border-ink pt-8" : "mt-10 lg:grid-rows-[auto_1fr]"}`}>
          <div className={`space-y-10 lg:col-span-6 ${live ? "" : "lg:col-start-7"}`}>
            <Part id="context" title="Business context">
              <p>{project.context}</p>
            </Part>
            {project.before ? (
              <Part id="before" title="Before">
                <p>{project.before}</p>
              </Part>
            ) : null}
            {live ? approach : null}
          </div>

          {live ? null : (
            <figure className="min-w-0 lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <div className="overflow-hidden rounded-lg border border-line lg:sticky lg:top-8">
                <ProjectVisual id={project.id} className="p-4 sm:p-9" />
                <figcaption className="border-t border-line bg-surface px-4 py-3 text-caption text-slate-text sm:px-9">
                  {project.caption}
                </figcaption>
              </div>
            </figure>
          )}

          <div className="space-y-10 lg:col-span-6 lg:col-start-7">
            <Part id="contribution" title="My contribution">
              <Bullets items={project.contribution} />
            </Part>
            {live ? null : approach}
            {project.hard ? (
              <Part id="hard" title="The hard part">
                <p>{project.hard}</p>
              </Part>
            ) : null}
            {project.audience ? (
              <Part id="audience" title="Who it was for">
                <p>{project.audience}</p>
              </Part>
            ) : null}
            <Part id="methods" title="Methods and tools">
              <ul className="flex flex-wrap gap-2 text-small">
                {project.methods.map((m) => (
                  <li key={m} className="badge h-auto border-line bg-surface px-3 py-1 text-small text-ink">
                    {m}
                  </li>
                ))}
              </ul>
            </Part>
            <section aria-labelledby="outcome" className="rounded-lg bg-mint p-5 sm:p-6">
              <h2 id="outcome" className="text-title font-bold">
                {project.outcome.label}
              </h2>
              <p className="mt-2 max-w-[58ch] text-lg text-ink">{project.outcome.text}</p>
            </section>
            {project.id === "investor-reconciliation" ? (
              <p>
                <Link href="/#reconciliation" className="btn btn-outline">
                  Try a bank reconciliation yourself
                </Link>
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-section-minor flex flex-wrap items-end justify-between gap-x-10 gap-y-8 border-t-2 border-ink pt-6">
          <nav aria-label="More work">
            <p className="text-small text-slate-text">Next case study</p>
            <Link href={`/work/${next.id}`} className="mt-1 inline-block py-1 font-display text-title font-bold text-ink hover:text-emerald-text">
              {next.title}
            </Link>
          </nav>
          <div className="flex flex-wrap gap-3">
            <a href={`mailto:${contact.email}`} className="btn btn-primary">
              <Mail size={16} aria-hidden="true" />
              Email me
            </a>
            <CvLink />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
