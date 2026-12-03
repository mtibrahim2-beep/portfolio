"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, ChartColumn, Download, Layers, Mail, UserRound, type LucideIcon } from "lucide-react";
import { contact } from "@/content/contact";
import { navigation, type NavId } from "@/content/navigation";
import { profile } from "@/content/profile";

const icons: Record<NavId, LucideIcon> = {
  about: UserRound,
  work: ChartColumn,
  experience: BriefcaseBusiness,
  expertise: Layers,
  contact: Mail,
};

// Sections without their own nav item light up the closest one.
const navFor: Record<string, string> = {
  toolkit: "expertise",
  education: "expertise",
  leadership: "expertise",
  philosophy: "contact",
};

/**
 * A navy rail down the left on wide screens. Below that, a slim top bar with the CV, and the same
 * sections in a bar along the bottom. `current` pins the highlighted item away from the homepage.
 */
export function SiteHeader({ current }: { current?: string }) {
  const [section, setSection] = useState<string | null>(null);
  const active = current ?? (section ? (navFor[section] ?? section) : null);

  // Highlight the section crossing the middle of the screen.
  useEffect(() => {
    if (current !== undefined) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setSection(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("main > section[id]").forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [current]);

  return (
    <header className="on-navy sticky top-0 z-50 flex h-14 items-center justify-between px-gutter lg:fixed lg:inset-y-0 lg:left-0 lg:h-auto lg:w-rail lg:flex-col lg:overflow-y-auto lg:px-0 lg:py-5">
      <Link
        href="/#top"
        aria-label={`TI, ${profile.shortName}, home`}
        className="flex min-h-11 items-center font-display text-lg font-bold tracking-[-0.02em] lg:size-11 lg:shrink-0 lg:justify-center lg:rounded-md lg:border lg:border-steel lg:tracking-normal lg:transition-colors lg:hover:border-white"
      >
        <span className="lg:hidden">{profile.shortName}</span>
        <span aria-hidden="true" className="max-lg:hidden">
          TI
        </span>
      </Link>

      <nav
        aria-label="Main"
        className="on-navy max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:border-t max-lg:border-navy-line max-lg:pb-[env(safe-area-inset-bottom)] lg:my-auto lg:w-full lg:py-4"
      >
        <ul className="grid grid-cols-5 lg:grid-cols-1 lg:gap-1">
          {navigation.map(({ id, label }) => {
            const Icon = icons[id];
            return (
              <li key={id}>
                <Link
                  href={`/#${id}`}
                  aria-current={active === id ? "location" : undefined}
                  className="relative flex h-tabbar flex-col items-center justify-center gap-1 text-[0.75rem] font-medium leading-none text-mist transition-colors -outline-offset-4 before:absolute before:bg-gold before:opacity-0 before:transition-opacity hover:text-white aria-[current]:text-white aria-[current]:before:opacity-100 max-lg:before:inset-x-3 max-lg:before:-top-px max-lg:before:h-0.5 lg:h-16 lg:before:inset-y-3 lg:before:left-0 lg:before:w-0.5 [&[aria-current]>svg]:text-gold"
                >
                  <Icon size={21} strokeWidth={1.75} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <a
        href={contact.cvPath}
        download={contact.cvFileName}
        className="inline-flex min-h-11 shrink-0 items-center gap-2 text-small font-semibold transition-colors hover:text-gold lg:w-full lg:flex-col lg:justify-center lg:gap-1 lg:py-2 lg:text-[0.75rem] lg:font-medium lg:leading-none"
      >
        <Download size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>
          <span className="lg:sr-only">Download </span>CV
        </span>
      </a>
    </header>
  );
}
