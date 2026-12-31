// Simulates what an editor does with a green screen, at rising strengths, and
// reports how much of the phone's own screen the key eats.
// Usage: node <skill>/scripts/check-key.mjs out/phone.mp4 --at 16.6 --out key.png
import { spawnSync } from "node:child_process";
import { ffmpeg, parseArgs } from "./shared.mjs";

const args = parseArgs();
const input = args._[0];
const seek = ["-ss", String(args.at ?? 1), "-i", input];
const color = String(args.color ?? "0x00ff00");
const out = String(args.out ?? "key.png");
// The phone's screen in the 1080x1920 template, without the background around it
const [x, y, w, h] = String(args.inner ?? "135,66,810,1788")
  .split(",")
  .map(Number);

for (const strength of [0.1, 0.2, 0.25, 0.3]) {
  const run = spawnSync(
    "ffmpeg",
    [
      "-v",
      "info",
      ...seek,
      "-frames:v",
      "1",
      "-vf",
      `format=yuv444p,chromakey=${color}:${strength}:0.02,format=yuva444p,alphaextract,crop=${w}:${h}:${x}:${y},signalstats,metadata=print`,
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8" },
  );
  const average = Number(/YAVG=([\d.]+)/.exec(run.stderr ?? "")?.[1]);
  const lost = Number.isFinite(average)
    ? `${(100 - (average / 255) * 100).toFixed(2)}% of the screen lost`
    : "could not measure (needs ffmpeg on the PATH)";
  console.log(`strength ${Math.round(strength * 100)}%: ${lost}`);
}

// Left: a gentle key. Middle: a strong key. Right: gentle key with spill removal.
const key = (strength, extra = "") =>
  `chromakey=${color}:${strength}:0.05${extra},format=rgba`;
ffmpeg([
  ...seek,
  "-frames:v",
  "1",
  "-filter_complex",
  [
    "[0]split=3[a][b][c]",
    `[a]${key(0.2)}[ka]`,
    `[b]${key(0.3)}[kb]`,
    `[c]${key(0.2, ",despill=green")}[kc]`,
    "color=0x2255cc:s=1080x1920,split=3[p][q][r]",
    "[p][ka]overlay=shortest=1[oa]",
    "[q][kb]overlay=shortest=1[ob]",
    "[r][kc]overlay=shortest=1[oc]",
    "[oa][ob][oc]hstack=3,scale=1620:-1",
  ].join(";"),
  out,
]);
console.log(`${out}: gentle key | strong key | gentle key + spill removal`);
