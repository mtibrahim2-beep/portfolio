"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { navigation } from "@/content/navigation";
import { profile } from "@/content/profile";
import { CvLink } from "./CvLink";

// Sections without their own nav item light up the closest one.
const navFor: Record<string, string> = {
  toolkit: "expertise",
  education: "expertise",
  leadership: "expertise",
  philosophy: "contact",
};

/** `current` pins the highlighted item on pages that are not the homepage. */
export function SiteHeader({ current }: { current?: string }) {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const active = current ?? (section ? (navFor[section] ?? section) : null);
  // The hero has its own main button, so the header steps back while it is on screen.
  const onHero = current === undefined && (section === null || section === "top");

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

  useEffect(() => {
    if (!open) return;
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  // Close when keyboard focus leaves the header, so the menu never covers the focused element.
  const onBlur = (e: React.FocusEvent) => {
    if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  };

  return (
    <header onBlur={onBlur} className="sticky top-0 z-50 border-b border-line bg-page">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link
          href="/#top"
          aria-label={`${profile.shortName}, home`}
          className="flex min-h-11 items-center font-display text-lg font-bold tracking-[-0.02em] text-navy"
        >
          {profile.shortName}
        </Link>

        <div className="flex items-center gap-2 lg:gap-8">
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-7 text-small">
              {navigation.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/#${item.id}`}
                    aria-current={active === item.id ? "location" : undefined}
                    className="relative flex h-16 items-center font-medium text-slate-text transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:scale-x-0 after:bg-emerald after:transition-transform hover:text-navy aria-[current]:text-navy aria-[current]:after:scale-x-100"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <CvLink className={`btn max-sm:hidden ${onHero ? "btn-secondary" : "btn-primary"}`} />
          <button
            ref={toggleRef}
            type="button"
            className="-mr-2 inline-flex size-11 items-center justify-center rounded-md text-navy hover:bg-tint lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-line bg-page shadow-raised lg:hidden"
      >
        <nav aria-label="Main, mobile" className="wrap pb-6 pt-2">
          <ul className="divide-y divide-line">
            {navigation.map((item, i) => (
              <li key={item.id}>
                <Link
                  ref={i === 0 ? firstLinkRef : undefined}
                  href={`/#${item.id}`}
                  onClick={() => setOpen(false)}
                  aria-current={active === item.id ? "location" : undefined}
                  className="flex min-h-12 items-center text-lg font-medium text-navy aria-[current]:text-emerald-text"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <CvLink className="btn btn-primary mt-4 w-full sm:hidden" onClick={() => setOpen(false)} />
        </nav>
      </div>
    </header>
  );
}
