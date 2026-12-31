// Records something the site animates itself (3D map, canvas, chart) at a perfect
// 60 fps. The page's clock is frozen and moved 1/60 s per screenshot, so nothing
// is dropped however slow a screenshot is.
// Usage, from the Remotion project: node <skill>/scripts/record.mjs record.json
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  addStyle,
  ffmpeg,
  goto,
  openPhone,
  parseArgs,
  screenshot,
  sleep,
} from "./shared.mjs";

const config = JSON.parse(
  fs.readFileSync(parseArgs()._[0] ?? "record.json", "utf8"),
);
const { width = 390, height = 797 } = config.viewport ?? {};
const fps = 60;
fs.mkdirSync("public/clips", { recursive: true });
fs.mkdirSync("public/shots", { recursive: true });
const frames = fs.mkdtempSync(path.join(os.tmpdir(), "walkthrough-"));

const { browser, page } = await openPhone({ width, height, dpr: 3 });
await page.evaluateOnNewDocument(() => {
  const realRaf = window.requestAnimationFrame.bind(window);
  const realCancel = window.cancelAnimationFrame.bind(window);
  const realNow = performance.now.bind(performance);
  const realDate = Date.now.bind(Date);
  let frozen = false;
  let now = 0;
  let startNow = 0;
  let startDate = 0;
  let id = 1e6;
  const queue = new Map();
  const seen = new WeakSet();
  const animations = () =>
    document.getAnimations().filter((a) => a.timeline === document.timeline);
  performance.now = () => (frozen ? now : realNow());
  Date.now = () => (frozen ? startDate + now - startNow : realDate());
  window.requestAnimationFrame = (fn) => {
    if (!frozen) return realRaf(fn);
    queue.set(++id, fn);
    return id;
  };
  window.cancelAnimationFrame = (handle) => {
    queue.delete(handle);
    realCancel(handle);
  };
  window.__freeze = () => {
    now = startNow = realNow();
    startDate = realDate();
    frozen = true;
    animations().forEach((a) => {
      a.pause();
      seen.add(a);
    });
  };
  window.__step = (ms) => {
    now += ms;
    const callbacks = [...queue.values()];
    queue.clear();
    callbacks.forEach((fn) => fn(now));
    // CSS animations too, except scroll-linked ones, which have no time. One that
    // a tap has just started begins at zero, whatever the real clock says.
    animations().forEach((a) => {
      a.pause();
      a.currentTime = (seen.has(a) ? Number(a.currentTime) || 0 : 0) + ms;
      seen.add(a);
    });
  };
});

await goto(page, new URL(config.path, config.origin).href);
await addStyle(
  page,
  `*:focus,*:focus-visible{outline:none!important}
   ${config.hide?.length ? `${config.hide.join(",")}{display:none!important}` : ""}`,
);
await sleep(config.ready ?? 2500);
await page.evaluate(() => window.__freeze());
await screenshot(page, `public/shots/${config.name}-start.jpg`, null, height);

for (const segment of config.segments) {
  let point = segment.tap;
  if (segment.tapSelector || segment.tapText) {
    point = await page.evaluate(
      (sel, text) => {
        const el = [
          ...document.querySelectorAll(sel ?? "button,a,[role=button]"),
        ].find((e) => !text || e.innerText?.includes(text));
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      },
      segment.tapSelector,
      segment.tapText,
    );
  }
  if (!point && !segment.noTap) {
    throw new Error(`Segment "${segment.name}": nothing to tap`);
  }
  if (point) await page.touchscreen.tap(...point);
  await sleep(200);

  const dir = path.join(frames, segment.name);
  fs.mkdirSync(dir);
  for (let i = 0; i < segment.frames; i++) {
    await page.evaluate((ms) => window.__step(ms), 1000 / fps);
    await page.screenshot({
      path: path.join(dir, `${String(i).padStart(4, "0")}.jpg`),
      type: "jpeg",
      quality: 94,
    });
  }
  const last = path.join(
    dir,
    `${String(segment.frames - 1).padStart(4, "0")}.jpg`,
  );
  fs.copyFileSync(last, `public/shots/${config.name}-${segment.name}-end.jpg`);
  ffmpeg([
    "-framerate",
    String(fps),
    "-i",
    path.join(dir, "%04d.jpg"),
    "-vf",
    "crop=trunc(iw/2)*2:trunc(ih/2)*2:0:0,format=yuv420p",
    "-c:v",
    "libx264",
    "-crf",
    "12",
    "-preset",
    "slow",
    "-g",
    "10",
    "-movflags",
    "+faststart",
    `public/clips/${config.name}-${segment.name}.mp4`,
  ]);
  console.log(
    `${segment.name}: ${segment.frames} frames (${(segment.frames / fps).toFixed(2)}s), tapped at ${point?.map(Math.round) ?? "nothing"}`,
  );
}

await browser.close();
fs.rmSync(frames, { recursive: true, force: true });
