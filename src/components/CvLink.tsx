"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Download } from "lucide-react";
import { cvs } from "@/content/contact";

type Props = {
  className?: string;
  /** What the button shows. Defaults to "Download CV" with icons. */
  children?: ReactNode;
};

const gap = 6;
const margin = 8;

/**
 * A "Download CV" button that opens a small menu of the two CVs. The menu is a popover, so it sits above everything,
 * including the narrow side rail that would otherwise clip it, and closes on Escape or a click elsewhere.
 */
export function CvLink({ className = "btn btn-secondary", children }: Props) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // Below the button if it fits, otherwise above, kept inside the screen.
  const place = () => {
    const b = button.current?.getBoundingClientRect();
    const m = menu.current;
    if (!b || !m) return;
    const { width, height } = m.getBoundingClientRect();
    const below = b.bottom + gap + height + margin <= window.innerHeight;
    const top = below ? b.bottom + gap : Math.max(margin, b.top - gap - height);
    // Line up with the button's left edge, or its right edge when the menu would run off the screen.
    const start = b.left + width + margin <= window.innerWidth ? b.left : b.right - width;
    const left = Math.min(Math.max(margin, start), window.innerWidth - width - margin);
    m.style.top = `${top}px`;
    m.style.left = `${left}px`;
  };

  // A fixed menu would drift away from its button, so scrolling or resizing closes it.
  useEffect(() => {
    if (!open) return;
    const close = () => menu.current?.hidePopover();
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  return (
    <>
      <button ref={button} type="button" popoverTarget={id} className={className}>
        {children ?? (
          <>
            <Download size={16} aria-hidden="true" />
            Download CV
            <ChevronDown size={15} aria-hidden="true" />
          </>
        )}
      </button>
      <div
        ref={menu}
        id={id}
        popover="auto"
        onToggle={(e) => {
          const isOpen = e.newState === "open";
          setOpen(isOpen);
          if (isOpen) place();
        }}
        className="fixed m-0 w-64 rounded-md border border-line bg-surface p-1.5 text-ink shadow-raised [inset:auto]"
      >
        <ul>
          {cvs.map((cv) => (
            <li key={cv.path}>
              <a
                href={cv.path}
                download={cv.path.slice(1)}
                onClick={() => menu.current?.hidePopover()}
                className="flex min-h-11 items-start gap-3 rounded-sm px-3 py-2 transition-colors hover:bg-tint focus-visible:bg-tint"
              >
                <Download size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-text" />
                <span>
                  <span className="block text-small font-semibold">{cv.label}</span>
                  <span className="block text-caption text-slate-text">{cv.note}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
