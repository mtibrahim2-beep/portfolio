// Prints cv/academic.html to public/ as a PDF with headless Chrome or Edge. Run with `npm run cv`.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const browsers = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];
const browser = browsers.find((b) => b && existsSync(b));
if (!browser) throw new Error("No Chrome or Edge found. Set CHROME_PATH to one.");

const source = pathToFileURL(resolve("cv/academic.html")).href;
const output = resolve("public/Mohammad-Tauhid-Ibrahim-Academic-CV.pdf");
execFileSync(browser, [
  "--headless",
  "--disable-gpu",
  "--no-pdf-header-footer",
  "--virtual-time-budget=10000",
  `--print-to-pdf=${output}`,
  source,
]);
console.log(`Wrote ${output}`);
