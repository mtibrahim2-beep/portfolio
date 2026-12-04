"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/**
 * A word with its meaning attached, for use on the dark panels. The meaning shows on hover, keyboard focus or tap,
 * stays while the pointer is on it, and closes with Escape.
 */
export function Term({ children, meaning }: { children: ReactNode; meaning: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPress = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  return (
    <span
      ref={ref}
      className="relative inline-block"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-describedby={id}
        onClick={(e) => {
          // A mouse has already opened it by hovering.
          const mouse = (e.nativeEvent as PointerEvent).pointerType === "mouse";
          setOpen((o) => mouse || !o);
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        className="min-h-10 cursor-help text-left leading-tight underline decoration-mist decoration-dotted decoration-1 underline-offset-4 hover:decoration-white"
      >
        {children}
      </button>
      <span
        id={id}
        role="tooltip"
        hidden={!open}
        className="absolute left-0 top-full z-20 w-[min(17rem,70vw)] rounded-md bg-white px-3.5 py-2.5 text-left text-caption font-normal text-navy shadow-raised"
      >
        {meaning}
      </span>
    </span>
  );
}
