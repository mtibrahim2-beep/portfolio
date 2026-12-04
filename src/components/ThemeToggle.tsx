"use client";

import { useEffect, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { darkQuery, THEME_KEY } from "@/lib/theme-script";

const saved = () => {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
};

function toggle() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Without storage the choice lasts until the page is reloaded.
  }
}

/** Both labels are in the HTML and CSS shows the right one, so the server does not need to know the mode. */
export function ThemeToggle({ className, labelClassName }: { className: string; labelClassName: string }) {
  // Follow the device while the visitor has not chosen.
  useEffect(() => {
    const media = matchMedia(darkQuery);
    const follow = () => {
      if (!saved()) document.documentElement.dataset.theme = media.matches ? "dark" : "light";
    };
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, []);

  const option = (icon: ReactNode, label: string, show: string) => (
    <span className={`contents ${show}`}>
      {icon}
      <span className={labelClassName}>{label}</span>
    </span>
  );
  return (
    <button type="button" onClick={toggle} className={className}>
      {option(<Moon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />, "Dark mode", "dark:hidden")}
      {option(<Sun size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />, "Light mode", "not-dark:hidden")}
    </button>
  );
}
