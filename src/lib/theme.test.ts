import assert from "node:assert/strict";
import test from "node:test";
import { contrast, original, palette, properties, readLook, themes } from "./theme.ts";

const extremes = ["#000000", "#ffffff", "#ff0000", "#00ff00", "#0000ff", "#ffff00", "#808080"];
const cases = [
  ...themes.map((t) => t.colours),
  ...extremes.flatMap((main) => extremes.flatMap((accent) => extremes.map((page) => ({ main, accent, highlight: accent, page })))),
];

test("text stays readable for every theme and for extreme colours", () => {
  for (const c of cases) {
    const p = palette(c);
    const ok = (fg: string, bg: string, min: number, what: string) =>
      assert.ok(contrast(fg, bg) >= min, `${what} ${contrast(fg, bg).toFixed(2)} for ${JSON.stringify(c)}`);
    for (const bg of [p.page, p.tint, p.mint, "#ffffff"])
      for (const k of ["navy", "blue", "body", "slate-text", "emerald-text"] as const) ok(p[k], bg, 4.5, k);
    for (const bg of [p.navy, p.blue]) for (const k of ["mist", "jade", "gold", "coral"] as const) ok(p[k], bg, 4.5, k);
    ok("#ffffff", p.emerald, 4.5, "white on accent");
    ok(p.navy, p["line-strong"], 4.5, "label on grey bar");
    ok(p["line-strong"], "#ffffff", 3, "button outline");
  }
});

test("the original look overrides nothing", () => assert.deepEqual(properties(original), {}));

test("saved looks survive a round trip, and bad ones are ignored", () => {
  const look = { ...original, main: "#3d1422", corners: "round" as const };
  assert.deepEqual(readLook(JSON.stringify(look)), look);
  for (const bad of [null, "", "nope", "null", "[]", '{"main":"url(x)","corners":"toString","text":4}']) assert.deepEqual(readLook(bad), original);
});
