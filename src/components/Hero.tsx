import { ExternalLink } from "lucide-react";
import { contact } from "@/content/contact";
import { profile } from "@/content/profile";
import { CvLink } from "./CvLink";
import { StatementVisual } from "./StatementVisual";

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-name">
      <div className="wrap grid grid-cols-1 items-center gap-12 pb-20 pt-12 md:pt-16 lg:grid-cols-2 lg:pb-28 xl:gap-16">
        <div className="min-w-0">
          <h1 id="hero-name" className="text-hero font-extrabold tracking-[-0.045em]">
            {profile.name}
          </h1>
          <p className="mt-5 font-display text-title font-semibold tracking-[-0.015em] text-blue">{profile.title}</p>
          <p className="mt-1 font-medium text-emerald-text">{profile.positioning}</p>

          <p className="mt-7 max-w-[58ch] text-[1.0625rem]">{profile.description}</p>
          <p className="mt-5 font-display text-lg font-semibold text-navy">{profile.tagline}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#work" className="btn btn-primary">
              Explore My Work
            </a>
            <CvLink />
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              LinkedIn
              <ExternalLink size={15} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
        <div className="min-w-0">
          <StatementVisual />
        </div>
      </div>
    </section>
  );
}
