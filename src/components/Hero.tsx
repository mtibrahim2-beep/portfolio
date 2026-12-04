import { ExternalLink } from "lucide-react";
import { contact } from "@/content/contact";
import { currentPosition, profile } from "@/content/profile";
import { CvLink } from "./CvLink";
import { MisHero } from "./MisHero";

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-name">
      <div className="wrap grid grid-cols-1 items-center gap-10 pb-12 pt-10 md:pt-14 lg:grid-cols-2 lg:pb-16 xl:gap-16">
        <div className="min-w-0">
          <h1 id="hero-name" className="text-hero font-extrabold tracking-[-0.03em]">
            {profile.name}
          </h1>
          <p className="mt-5 font-display text-title font-semibold tracking-[-0.015em] text-ink">{profile.title}</p>
          <p className="mt-2 font-medium text-emerald-text">
            <span className="sr-only">Current role: </span>
            {currentPosition}
          </p>

          <p className="mt-5 max-w-[58ch] text-[1.0625rem]">{profile.description}</p>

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
          <MisHero />
        </div>
      </div>
    </section>
  );
}
