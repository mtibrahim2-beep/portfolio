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
            <button type="button" aria-label="Close the design panel" onClick={close} className="btn btn-ghost btn-square -mr-2 -mt-2 shrink-0 text-ink">
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <fieldset className="fieldset mt-3 p-0">
            <legend className="fieldset-legend text-[14px] text-ink">Theme</legend>
            <div className="grid grid-cols-2 gap-2">
              {themes.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  aria-pressed={colours.every(([k]) => look[k] === t.colours[k])}
                  onClick={() => change(t.colours)}
                  className="btn btn-outline justify-start px-2.5 text-left text-[14px] font-normal text-ink aria-pressed:border-ink! aria-pressed:font-semibold aria-pressed:ring-1 aria-pressed:ring-ink"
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

          <fieldset className="fieldset mt-2 p-0">
            <legend className="fieldset-legend text-[14px] text-ink">Your own colours</legend>
            <div className="grid grid-cols-4 gap-2">
              {colours.map(([k, name]) => (
                <label key={k} className="text-[12px] text-ink">
                  <input
                    type="color"
                    value={look[k]}
                    onChange={(e) => change({ [k]: e.target.value })}
                    className="input mb-1 block h-11 w-full cursor-pointer p-1"
                  />
                  {name}
                </label>
              ))}
            </div>
            <p className="label mt-1 whitespace-normal text-[13px] text-slate-text">Shades adjust themselves so text stays readable. The page colour is for light mode.</p>
          </fieldset>

          <label className="fieldset mt-2 p-0">
            <span className="fieldset-legend text-[14px] text-ink">Heading font</span>
            <select
              value={fonts.some((f) => f.id === look.font) ? look.font : "bricolage"}
              onChange={(e) => change({ font: e.target.value })}
              className="select w-full text-[14px]"
            >
              {fonts.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>

          {choices.map(([k, name, options]) => (
            <fieldset key={k} className="fieldset mt-2 p-0">
              <legend className="fieldset-legend text-[14px] text-ink">{name}</legend>
              <div className="join w-full">
                {options.map((o) => (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={look[k] === o}
                    onClick={() => change({ [k]: o })}
                    className={`btn join-item flex-1 text-[14px] font-normal capitalize ${look[k] === o ? "btn-primary" : "btn-outline"}`}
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
            <button type="button" onClick={() => change(original)} className="btn btn-outline">
              Reset
            </button>
            <button type="button" onClick={onTurnOff} className="btn btn-outline">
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
