/*
 * Turns four chosen colours into the site's full set of colour tokens. Each shade is moved until it
 * reaches the contrast its job needs, so any choice stays readable.
 */
export type Look = {
  main: string;
  accent: string;
  highlight: string;
  page: string;
  font: string;
  corners: "square" | "soft" | "round";
  text: "small" | "normal" | "large";
  spacing: "compact" | "normal" | "airy";
};

/** The published design. Its colours are hand-picked in globals.css, so it needs no overrides. */
export const original: Look = {
  main: "#14283f", accent: "#16866a", highlight: "#c5a46d", page: "#f7f8f6",
  font: "manrope", corners: "soft", text: "normal", spacing: "normal",
};

export const themes: { name: string; colours: Pick<Look, "main" | "accent" | "highlight" | "page"> }[] = [
  { name: "Original", colours: { main: original.main, accent: original.accent, highlight: original.highlight, page: original.page } },
  { name: "Forest", colours: { main: "#16301f", accent: "#a6572b", highlight: "#d9b65c", page: "#f7f8f4" } },
  { name: "Burgundy", colours: { main: "#3d1422", accent: "#9c3350", highlight: "#d8ad7a", page: "#faf8f8" } },
  { name: "Graphite", colours: { main: "#23272e", accent: "#2563c9", highlight: "#e0a83e", page: "#f6f7f8" } },
  { name: "Indigo", colours: { main: "#1e1f4b", accent: "#5a4fcf", highlight: "#e8b04a", page: "#f8f8fc" } },
  { name: "Lagoon", colours: { main: "#0b2f36", accent: "#0f7c8a", highlight: "#f0946c", page: "#f5f9f9" } },
];

type Rgb = [number, number, number];
const parse = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const toHex = (c: Rgb) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
export const isHex = (s: unknown): s is string => typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s);

/** `share` of b mixed into a. */
export const mix = (a: string, b: string, share: number) => {
  const y = parse(b);
  return toHex(parse(a).map((v, i) => v + (y[i] - v) * share) as Rgb);
};

const luminance = (hex: string) => {
  const [r, g, b] = parse(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Moves a colour towards black or white in small steps until it stands out enough from every background. */
function until(colour: string, towards: "#000000" | "#ffffff", ratio: number, ...backgrounds: string[]) {
  for (let s = 0; s <= 1; s += 0.02) {
    const c = mix(colour, towards, s);
    if (backgrounds.every((b) => contrast(c, b) >= ratio)) return c;
  }
  return towards;
}

const white = "#ffffff";
const black = "#000000";

export function palette({ main, accent, highlight, page: paper }: Pick<Look, "main" | "accent" | "highlight" | "page">) {
  const navy = until(main, black, 14, white);
  const blue = mix(navy, white, 0.13);
  const page = until(paper, white, 18.5, black);
  const tint = mix(page, navy, 0.05);
  const emerald = until(accent, black, 4.55, white);
  const mint = mix(white, emerald, 0.1);
  const grey = mix(navy, white, 0.45);
  return {
    navy,
    blue,
    page,
    tint,
    mint,
    emerald,
    "emerald-text": until(emerald, black, 4.8, page, tint, mint),
    gold: until(highlight, white, 5.5, navy, blue),
    slate: until(grey, black, 4.5, white),
    "slate-text": until(grey, black, 4.8, page, tint, mint),
    body: until(mix(navy, white, 0.2), black, 7, page, tint, mint),
    line: mix(page, navy, 0.12),
    "line-strong": until(mix(navy, white, 0.6), black, 3.05, white),
    "navy-line": mix(navy, white, 0.2),
    steel: until(mix(navy, white, 0.4), white, 4.5, navy),
    mist: until(mix(navy, white, 0.6), white, 5, navy, blue),
    jade: until(mix(emerald, white, 0.3), white, 5.5, navy, blue),
    coral: until("#f0a08e", white, 5, navy, blue),
  };
}

const scale = { corners: { square: 0, soft: 1, round: 2 }, text: { small: 93.75, normal: 100, large: 112.5 }, spacing: { compact: 0.7, normal: 1, airy: 1.3 } };

/** CSS properties for the page root. Anything left at the original is not overridden. */
export function properties(look: Look): Record<string, string> {
  const out: Record<string, string> = {};
  if ((["main", "accent", "highlight", "page"] as const).some((k) => look[k] !== original[k]))
    for (const [name, value] of Object.entries(palette(look))) out[`--color-${name}`] = value;
  if (look.corners !== "soft") {
    const k = scale.corners[look.corners];
    for (const [name, px] of [["sm", 3], ["md", 6], ["lg", 10]] as const) out[`--radius-${name}`] = `${px * k}px`;
  }
  if (look.text !== "normal") out["font-size"] = `${scale.text[look.text]}%`;
  if (look.spacing !== "normal") {
    const k = scale.spacing[look.spacing];
    out["--spacing-section"] = `calc(clamp(3rem, 7vw, 6rem) * ${k})`;
    out["--spacing-section-minor"] = `calc(clamp(2.5rem, 5vw, 4.25rem) * ${k})`;
  }
  return out;
}

/** Reads a saved look, ignoring anything missing or unexpected. */
export function readLook(saved: string | null): Look {
  const look = { ...original };
  try {
    const data = JSON.parse(saved ?? "{}") as Partial<Record<keyof Look, unknown>> | null;
    for (const k of ["main", "accent", "highlight", "page"] as const) {
      const value = data?.[k];
      if (isHex(value)) look[k] = value;
    }
    if (typeof data?.font === "string") look.font = data.font;
    for (const k of ["corners", "text", "spacing"] as const) {
      const value = data?.[k];
      if (typeof value === "string" && Object.hasOwn(scale[k], value)) Object.assign(look, { [k]: value });
    }
  } catch {
    // A damaged save falls back to the published design.
  }
  return look;
}
