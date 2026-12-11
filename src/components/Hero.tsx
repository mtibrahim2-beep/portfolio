import type { CSSProperties } from "react";
import { ExternalLink } from "lucide-react";
import { contact } from "@/content/contact";
import { currentPosition, profile } from "@/content/profile";
import { CvLink } from "./CvLink";
import { MisHero } from "./MisHero";

const step = (n: number) => ({ "--step": n }) as CSSProperties;

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-name">
      <div className="wrap grid grid-cols-1 items-center gap-10 pb-14 pt-10 md:pt-16 lg:min-h-[min(100svh,56rem)] lg:grid-cols-2 lg:pb-20 xl:grid-cols-[1.1fr_1fr] xl:gap-16">
        <div className="min-w-0">
          <h1 id="hero-name" className="settle text-hero font-extrabold tracking-[-0.035em] [text-wrap:balance]">
            {profile.name}
          </h1>
          <span aria-hidden="true" className="double-rule settle-rule mt-6 w-24 text-emerald sm:w-32" />
          <p className="settle mt-7 font-display text-title font-semibold tracking-[-0.015em] text-ink sm:text-[1.625rem] sm:leading-tight" style={step(2)}>
            {profile.title}
          </p>
          <p className="settle mt-2 font-medium text-emerald-text" style={step(3)}>
            <span className="sr-only">Current role: </span>
            {currentPosition}
          </p>

          <p className="settle mt-5 max-w-[52ch] text-[1.0625rem] sm:text-lg sm:leading-relaxed" style={step(4)}>
            {profile.description}
          </p>

          <div className="settle mt-9 flex flex-wrap gap-3" style={step(5)}>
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
        <div className="settle min-w-0" style={step(3)}>
          <MisHero />
        </div>
      </div>
    </section>
  );
}
