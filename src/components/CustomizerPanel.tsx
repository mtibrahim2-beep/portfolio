"use client";

import { Figtree, Manrope, Source_Serif_4 } from "next/font/google";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Palette, X } from "lucide-react";
import { original, properties, readLook, themes, type Look, type Mode } from "@/lib/theme";

const serif = Source_Serif_4({ subsets: ["latin"], display: "swap", preload: false });
const figtree = Figtree({ subsets: ["latin"], display: "swap", preload: false });
const manrope = Manrope({ subsets: ["latin"], display: "swap", preload: false });

const fonts: { id: string; name: string; family?: string }[] = [
  { id: "bricolage", name: "Bricolage Grotesque (live)" },
  { id: "manrope", name: "Manrope", family: manrope.style.fontFamily },
  { id: "serif", name: "Source Serif", family: serif.style.fontFamily },
  { id: "figtree", name: "Figtree", family: figtree.style.fontFamily },
];

const colours = [
  ["main", "Main"],
  ["accent", "Accent"],
  ["highlight", "Highlight"],
  ["page", "Page"],
] as const;

const choices = [
  ["corners", "Corners", ["square", "soft", "round"]],
  ["text", "Text size", ["small", "normal", "large"]],
  ["spacing", "Spacing", ["compact", "normal", "airy"]],
] as const;

const readMode = (): Mode => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
const watchMode = (update: () => void) => {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
};

export default function CustomizerPanel({ storageKey, onTurnOff }: { storageKey: string; onTurnOff: () => void }) {
  const [look, setLook] = useState<Look>(() => readLook(localStorage.getItem(storageKey)));
  const [open, setOpen] = useState(() => new URLSearchParams(location.search).has("customize"));
  const [copied, setCopied] = useState<"" | "done" | "failed">("");
  const mode = useSyncExternalStore(watchMode, readMode, () => "light" as const);
  const toggle = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const root = document.documentElement.style;
    const set = properties(look, mode);
    const family = fonts.find((f) => f.id === look.font)?.family;
    if (family) set["--font-display"] = family;
    for (const [name, value] of Object.entries(set)) root.setProperty(name, value);
    return () => {
      for (const name of Object.keys(set)) root.removeProperty(name);
    };
  }, [look, mode]);

  useEffect(() => localStorage.setItem(storageKey, JSON.stringify(look)), [look, storageKey]);

  const change = (part: Partial<Look>) => {
    setLook((l) => ({ ...l, ...part }));
    setCopied("");
  };
  const close = () => {
    setOpen(false);
    toggle.current?.focus();
  };
  const copy = () =>
    navigator.clipboard.writeText(JSON.stringify(look, null, 2)).then(
      () => setCopied("done"),
      () => setCopied("failed"),
    );

  return (
    <aside
      aria-label="Design panel"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) close();
      }}
      className="fixed bottom-[calc(var(--spacing-tabbar)+env(safe-area-inset-bottom)+0.75rem)] right-3 z-[55] flex flex-col items-end gap-2 text-[14px] leading-snug lg:bottom-4 lg:right-4"
    >
      {open ? (
        <div className="max-h-[min(38rem,calc(100dvh-12.5rem))] w-[min(20rem,calc(100vw-1.5rem))] overflow-y-auto rounded-lg border border-line-strong bg-surface p-4 shadow-raised lg:max-h-[min(44rem,calc(100dvh-6rem))]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-bold">Customise the design</h2>
              <p className="mt-0.5 text-[13px] text-slate-text">Only you see these changes, in this browser.</p>
            </div>
            <button type="button" aria-label="Close the design panel" onClick={close} className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-md text-ink hover:bg-tint">
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <fieldset className="mt-4">
            <legend className="font-semibold text-ink">Theme</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {themes.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  aria-pressed={colours.every(([k]) => look[k] === t.colours[k])}
                  onClick={() => change(t.colours)}
                  className="flex min-h-11 items-center gap-2 rounded-md border border-line-strong px-2.5 text-left text-ink hover:bg-tint aria-pressed:border-ink aria-pressed:font-semibold aria-pressed:ring-1 aria-pressed:ring-ink"
                >
                  <span aria-hidden="true" className="flex overflow-hidden rounded-sm">
                    {[t.colours.main, t.colours.accent, t.colours.highlight].map((c) => (
                      <span key={c} className="h-5 w-2.5" style={{ background: c }} />
                    ))}
                  </span>
                  {t.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="font-semibold text-ink">Your own colours</legend>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {colours.map(([k, name]) => (
                <label key={k} className="text-[12px] text-ink">
                  <input
                    type="color"
                    value={look[k]}
                    onChange={(e) => change({ [k]: e.target.value })}
                    className="mb-1 block h-11 w-full cursor-pointer rounded-md border border-line-strong bg-surface p-1"
                  />
                  {name}
                </label>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-slate-text">Shades adjust themselves so text stays readable. The page colour is for light mode.</p>
          </fieldset>

          <label className="mt-5 block font-semibold text-ink">
            Heading font
            <select
              value={fonts.some((f) => f.id === look.font) ? look.font : "bricolage"}
              onChange={(e) => change({ font: e.target.value })}
              className="mt-2 block h-11 w-full rounded-md border border-line-strong bg-surface px-2.5 font-normal"
            >
              {fonts.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>

          {choices.map(([k, name, options]) => (
            <fieldset key={k} className="mt-5">
              <legend className="font-semibold text-ink">{name}</legend>
              <div className="mt-2 grid grid-cols-3 rounded-md border border-line-strong p-0.5">
                {options.map((o) => (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={look[k] === o}
                    onClick={() => change({ [k]: o })}
                    className="min-h-11 rounded-sm capitalize text-ink hover:bg-tint aria-pressed:bg-primary aria-pressed:text-on-primary"
                  >
                    {o}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}

          <div className="mt-6 grid grid-cols-2 gap-2 border-t border-line pt-4">
            <button type="button" onClick={copy} className="btn btn-primary col-span-2">
              Copy settings
            </button>
            <button type="button" onClick={() => change(original)} className="btn btn-secondary">
              Reset
            </button>
            <button type="button" onClick={onTurnOff} className="btn btn-secondary">
              Turn off
            </button>
          </div>
          <p role="status" className="mt-2 text-[13px] text-slate-text">
            {copied === "done" ? "Copied. Paste them to Claude to make this the live design." : copied === "failed" ? "Your browser blocked copying. Allow clipboard access and try again." : ""}
          </p>
        </div>
      ) : null}
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="btn btn-primary border-surface shadow-raised"
      >
        <Palette size={18} aria-hidden="true" />
        Customise
      </button>
    </aside>
  );
}
