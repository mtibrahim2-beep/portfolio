"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, ChartColumn, Download, Layers, Mail, UserRound, type LucideIcon } from "lucide-react";
import { contact } from "@/content/contact";
import { navigation, type NavId } from "@/content/navigation";
import { profile } from "@/content/profile";
import { ThemeToggle } from "./ThemeToggle";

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

// Text that fades in when the rail opens. It stays in the page for screen readers.
const reveal =
  "rail:opacity-0 rail:transition-opacity rail:group-hover/rail:opacity-100 rail:group-has-[:focus-visible]/rail:opacity-100";

const action =
  "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap text-small font-semibold transition-colors -outline-offset-4 hover:text-gold lg:w-full lg:flex-col lg:justify-center lg:gap-1 lg:py-2 lg:text-[0.75rem] lg:font-medium lg:leading-none rail:flex-row rail:justify-start rail:gap-5 rail:pl-[1.6rem] rail:text-small";

/**
 * A dark rail down the left on wide screens: icons only, opening over the page on hover or keyboard
 * focus. Touch screens cannot hover, so there it keeps small labels. Below that, a slim top bar with the CV, and the same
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
    <header className="group/rail on-navy sticky top-0 z-50 flex h-14 items-center justify-between px-gutter lg:fixed lg:inset-y-0 lg:left-0 lg:h-auto lg:w-rail lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:px-0 lg:py-5 rail:transition-[width,box-shadow] rail:duration-200 rail:hover:w-52 rail:hover:shadow-raised rail:has-[:focus-visible]:w-52">
      <Link
        href="/#top"
        aria-label={`TI, ${profile.shortName}, home`}
        className="flex min-h-11 items-center gap-3 whitespace-nowrap font-display text-lg font-bold tracking-[-0.02em] -outline-offset-4 lg:w-full lg:shrink-0 lg:px-3.5"
      >
        <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-md border border-steel tracking-normal max-lg:hidden">
          TI
        </span>
        <span className={`lg:hidden rail:inline rail:text-base ${reveal}`}>{profile.shortName}</span>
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
                  className="relative flex h-tabbar flex-col items-center justify-center gap-1 text-[0.75rem] font-medium leading-none text-mist transition-colors -outline-offset-4 before:absolute before:bg-gold before:opacity-0 before:transition-opacity hover:text-white aria-[current]:text-white aria-[current]:before:opacity-100 max-lg:before:inset-x-3 max-lg:before:-top-px max-lg:before:h-0.5 lg:h-16 rail:h-13 rail:flex-row rail:justify-start rail:gap-5 rail:whitespace-nowrap rail:pl-[1.6rem] rail:text-small rail:hover:bg-blue lg:before:inset-y-3 lg:before:left-0 lg:before:w-0.5 [&[aria-current]>svg]:text-gold"
                >
                  <Icon size={21} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                  <span className={reveal}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex items-center gap-1 lg:w-full lg:flex-col">
        <ThemeToggle className={`${action} max-lg:w-11 max-lg:justify-center`} labelClassName={`max-lg:sr-only ${reveal}`} />
        <a href={contact.cvPath} download={contact.cvFileName} className={action}>
          <Download size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
          <span className={reveal}>
            <span className="lg:sr-only rail:not-sr-only">Download </span>CV
          </span>
        </a>
      </div>
    </header>
  );
}
