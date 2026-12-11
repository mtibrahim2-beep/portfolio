import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { contrast, original, palette, properties, readLook, themes } from "./theme.ts";

const extremes = ["#000000", "#ffffff", "#ff0000", "#00ff00", "#0000ff", "#ffff00", "#808080"];
const cases = [
  ...themes.map((t) => t.colours),
  ...extremes.flatMap((main) => extremes.flatMap((accent) => extremes.map((page) => ({ main, accent, highlight: accent, page })))),
];

test("text stays readable in both modes for every theme and for extreme colours", () => {
  for (const mode of ["light", "dark"] as const)
    for (const c of cases) {
      const p = palette(c, mode);
      const ok = (fg: string, bg: string, min: number, what: string) =>
        assert.ok(contrast(fg, bg) >= min, `${mode} ${what} ${contrast(fg, bg).toFixed(2)} for ${JSON.stringify(c)}`);
      for (const bg of [p.page, p.surface, p.tint, p.mint])
        for (const k of ["ink", "body", "slate-text", "emerald-text"] as const) ok(p[k], bg, 4.5, k);
      for (const bg of [p.navy, p.blue]) for (const k of ["mist", "jade", "gold", "coral"] as const) ok(p[k], bg, 4.5, k);
      ok("#ffffff", p.emerald, 4.5, "white on accent");
      ok(p.emerald, p.tint, 3, "accent icon");
      ok(p["line-strong"], p.surface, 3, "button outline");
      ok(p["line-strong"], p.page, 3, "button outline on the page");
      ok(p["on-primary"], p.primary, 4.5, "button");
      ok(p["on-primary"], p["primary-hover"], 4.5, "button hover");
      ok(p.loss, p.surface, 4.5, "loss");
    }
});

test("globals.css holds the published palette", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const split = css.indexOf(':root[data-theme="dark"]');
  assert.ok(split > 0);
  const tokens = (part: string) => Object.fromEntries([...part.matchAll(/--color-([a-z-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
  const lightTokens = tokens(css.slice(0, split));
  const darkTokens = tokens(css.slice(split));
  for (const [k, v] of Object.entries(palette(original))) assert.equal(lightTokens[k], v, `light ${k}`);
  for (const [k, v] of Object.entries(palette(original, "dark"))) assert.equal(darkTokens[k] ?? lightTokens[k], v, `dark ${k}`);
});

test("the original look overrides nothing", () => assert.deepEqual(properties(original), {}));

test("saved looks survive a round trip, and bad ones are ignored", () => {
  const look = { ...original, main: "#3d1422", corners: "round" as const };
  assert.deepEqual(readLook(JSON.stringify(look)), look);
  for (const bad of [null, "", "nope", "null", "[]", '{"main":"url(x)","corners":"toString","text":4}']) assert.deepEqual(readLook(bad), original);
});
