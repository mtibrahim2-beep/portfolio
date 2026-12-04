import { ImageResponse } from "next/og";
import { original, palette } from "@/lib/theme";
import { actual, lines, statement, waterfall } from "@/lib/statement";

export const socialImageSize = { width: 1200, height: 630 };

const steps = waterfall(statement(actual));
const WIDTH = 380;
const colours = palette(original);

/** Shared layout for link previews: words on the left, the statement waterfall on the right. */
export function socialImage({ title, line, note }: { title: string; line: string; note: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: colours.navy,
          color: "#ffffff",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 600 }}>
          <div style={{ display: "flex", fontSize: title.length > 32 ? 56 : 68, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: "flex", marginTop: 32, fontSize: 29, color: colours.jade }}>{line}</div>
          <div style={{ display: "flex", marginTop: 12, fontSize: 23, color: colours.mist }}>{note}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: WIDTH }}>
          {lines.map(({ id, total }) => {
            const [a, b] = steps[id];
            const left = (Math.min(a, b) / actual.revenue) * WIDTH;
            const width = Math.max(4, (Math.abs(b - a) / actual.revenue) * WIDTH);
            const background = total ? colours.jade : id === "revenue" ? colours.gold : colours.steel;
            return (
              <div key={id} style={{ display: "flex", height: 34, marginBottom: 16, paddingLeft: left }}>
                <div style={{ display: "flex", width, background }} />
              </div>
            );
          })}
        </div>
      </div>
    ),
    socialImageSize,
  );
}
