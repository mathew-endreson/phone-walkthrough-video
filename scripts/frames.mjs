// Renders chosen frames of a composition into one contact sheet, to look at the
// whole video in a single picture.
// Usage: node <skill>/scripts/frames.mjs --comp Walkthrough --every 90 --out sheet.png
//        node <skill>/scripts/frames.mjs --comp Walkthrough --frames 800,804,808 --out morph.png
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ffmpeg, findChrome, parseArgs, projectRequire } from "./shared.mjs";

const args = parseArgs();
const { bundle } = projectRequire("@remotion/bundler");
const { selectComposition, renderStill, openBrowser } =
  projectRequire("@remotion/renderer");

const browserExecutable = findChrome();
const chromeMode = "chrome-for-testing";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable, chromeMode });
const composition = await selectComposition({
  serveUrl,
  id: args.comp ?? "Walkthrough",
  puppeteerInstance: browser,
  browserExecutable,
  chromeMode,
});

const last = composition.durationInFrames - 1;
const wanted = args.frames
  ? String(args.frames).split(",").map(Number)
  : Array.from(
      { length: Math.ceil((last + 1) / Number(args.every ?? 90)) },
      (_, i) => i * Number(args.every ?? 90),
    ).concat(last);
const list = [...new Set(wanted.map((f) => Math.min(Math.max(f, 0), last)))];

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "frames-"));
for (const [i, frame] of list.entries()) {
  await renderStill({
    composition,
    serveUrl,
    frame,
    output: path.join(dir, `${String(i).padStart(3, "0")}.png`),
    scale: Number(args.scale ?? 0.3),
    puppeteerInstance: browser,
    browserExecutable,
    chromeMode,
  });
}
await browser.close({ silent: true });

const out = String(args.out ?? "sheet.png");
const cols = Math.min(Number(args.cols ?? 8), list.length);
ffmpeg([
  "-i",
  path.join(dir, "%03d.png"),
  "-vf",
  `tile=${cols}x${Math.ceil(list.length / cols)}`,
  "-frames:v",
  "1",
  out,
]);
fs.rmSync(dir, { recursive: true, force: true });
console.log(
  `${out}: frames ${list.join(", ")} (left to right, ${cols} per row)`,
);
process.exit(0);
