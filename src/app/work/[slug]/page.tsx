import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProjectVisual } from "@/components/ProjectVisual";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StatusTag } from "@/components/StatusTag";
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
  const description = `${project.description} ${project.result}`;
  const url = `/work/${project.id}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title, description, siteName: profile.name, images: "/opengraph-image" },
    twitter: { card: "summary_large_image", title, description, images: "/opengraph-image" },
  };
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.id === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <>
      <SiteHeader current="work" />
      <main id="main" className="wrap pb-section pt-8">
        <Link href="/#work" className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-emerald-text hover:text-navy">
          <ArrowLeft size={16} aria-hidden="true" />
          All work
        </Link>

        <h1 className="mt-6 max-w-[22ch] text-[clamp(2rem,1.4rem+2.4vw,3.25rem)] font-extrabold leading-[1.08] tracking-[-0.035em]">
          {project.title}
        </h1>
        <p className="mt-5 max-w-[56ch] text-lg">{project.description}</p>

        <dl className="mt-8 grid grid-cols-1 gap-x-10 gap-y-4 border-y border-line py-5 text-small sm:grid-cols-[auto_auto_auto] sm:justify-start">
          <div>
            <dt className="text-slate-text">Role</dt>
            {rolesById(project.roles).map((r) => (
              <dd key={r.id} className="font-medium text-navy">
                {r.title}
                {r.partTime ? " (part-time)" : ""}
              </dd>
            ))}
            <dd>{employer}</dd>
          </div>
          <div>
            <dt className="text-slate-text">Period</dt>
            <dd className="figure font-medium text-navy">{periodOf(project.roles)}</dd>
          </div>
          <div>
            <dt className="text-slate-text">Status</dt>
            <dd className="mt-0.5">
              <StatusTag status={project.status} />
            </dd>
          </div>
        </dl>

        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <figure className="min-w-0 lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-line lg:sticky lg:top-24">
              <ProjectVisual id={project.id} className="p-4 sm:p-9" />
              <figcaption className="border-t border-line bg-white px-4 py-3 text-caption text-slate-text sm:px-9">
                {project.caption}
              </figcaption>
            </div>
          </figure>

          <div className="space-y-10 lg:col-span-6">
            <section aria-labelledby="context">
              <h2 id="context" className="text-title font-bold">
                Business context
              </h2>
              <p className="mt-3 max-w-[62ch]">{project.context}</p>
            </section>
            <section aria-labelledby="contribution">
              <h2 id="contribution" className="text-title font-bold">
                My contribution
              </h2>
              <ul className="mt-3 max-w-[62ch] list-disc space-y-2.5 pl-5 marker:text-gold">
                {project.contribution.map((c) => (
                  <li key={c.slice(0, 32)} className="pl-1">
                    {c}
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="methods">
              <h2 id="methods" className="text-title font-bold">
                Methods and tools
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2 text-small">
                {project.methods.map((m) => (
                  <li key={m} className="rounded-sm border border-line bg-white px-3 py-1 text-navy">
                    {m}
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="result" className="border-l-4 border-emerald pl-5">
              <h2 id="result" className="text-title font-bold">
                Result
              </h2>
              <p className="mt-2 max-w-[58ch] text-lg text-navy">{project.result}</p>
            </section>
            {project.id === "investor-reconciliation" ? (
              <p>
                <Link href="/#reconciliation" className="btn btn-secondary">
                  Try a bank reconciliation yourself
                </Link>
              </p>
            ) : null}
          </div>
        </div>

        <nav aria-label="More work" className="mt-section border-t-2 border-navy pt-6">
          <p className="text-small text-slate-text">Next case study</p>
          <Link href={`/work/${next.id}`} className="mt-1 inline-block py-1 font-display text-title font-bold text-navy hover:text-emerald-text">
            {next.title}
          </Link>
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}
