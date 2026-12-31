// Shared helpers. Every script is run from the root of the Remotion project and
// loads its packages from there, so the skill folder itself needs no install.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

export const projectRequire = createRequire(
  path.join(process.cwd(), "package.json"),
);

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const parseArgs = () => {
  const out = { _: [] };
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith("--")) {
      const [key, inline] = args[i].slice(2).split("=");
      const next = args[i + 1];
      if (inline !== undefined) out[key] = inline;
      else if (next !== undefined && !next.startsWith("--")) {
        out[key] = next;
        i++;
      } else out[key] = true;
    } else out._.push(args[i]);
  }
  return out;
};

export const findChrome = () => {
  const local = process.env.LOCALAPPDATA ?? "";
  const candidates = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    local && `${local}/Google/Chrome/Application/chrome.exe`,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  const found = candidates.find((c) => c && fs.existsSync(c));
  if (!found) {
    throw new Error("No Chrome found. Set CHROME_PATH to a Chrome executable.");
  }
  return found;
};

/** System ffmpeg when there is one, otherwise the one Remotion ships. */
export const ffmpeg = (args) => {
  const quiet = ["-v", "error", "-y", ...args];
  let run = spawnSync("ffmpeg", quiet, { encoding: "utf8" });
  if (run.error) {
    const cli = path.join(
      process.cwd(),
      "node_modules/@remotion/cli/remotion-cli.js",
    );
    run = spawnSync(process.execPath, [cli, "ffmpeg", ...quiet], {
      encoding: "utf8",
    });
  }
  if (run.status !== 0) {
    throw new Error(`ffmpeg failed: ${run.stderr || run.stdout || run.error}`);
  }
  return run;
};

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

/**
 * Opens a phone-sized page that can only read from the site: anything but
 * GET/HEAD/OPTIONS is dropped, so a capture can never submit a form, place an
 * order or post analytics on somebody's live site.
 */
export const openPhone = async ({ width, height, dpr }) => {
  const puppeteer = projectRequire("puppeteer-core");
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
  });
  const page = await browser.newPage();
  await page.emulate({
    viewport: {
      width,
      height,
      deviceScaleFactor: dpr,
      isMobile: true,
      hasTouch: true,
    },
    userAgent: IPHONE,
  });
  // A PC with animations turned off would otherwise make the site skip its own
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "no-preference" },
  ]);
  await page.setRequestInterception(true);
  page.on("request", (request) => {
    if (["GET", "HEAD", "OPTIONS"].includes(request.method())) {
      request.continue();
    } else {
      console.log("blocked", request.method(), request.url());
      request.abort();
    }
  });
  return { browser, page };
};

export const goto = async (page, url) => {
  await page
    .goto(url, { waitUntil: "networkidle2", timeout: 60000 })
    .catch((err) => console.log("still loading:", url, err.message));
  await sleep(800);
};

export const addStyle = (page, css) =>
  page.evaluate((text) => {
    const style = document.createElement("style");
    style.className = "walkthrough-capture";
    style.textContent = text;
    document.head.append(style);
  }, css);

export const clearStyles = (page) =>
  page.evaluate(() =>
    document
      .querySelectorAll("style.walkthrough-capture")
      .forEach((s) => s.remove()),
  );

/** Retries, because Chrome now and then refuses a large 3x screenshot. */
export const screenshot = async (page, file, clip, viewportHeight) => {
  const jpeg = file.endsWith(".jpg");
  const box = clip && {
    x: Math.round(clip.x),
    y: Math.round(clip.y),
    width: Math.round(clip.width),
    height: Math.round(clip.height),
  };
  for (let attempt = 0; ; attempt++) {
    try {
      await page.screenshot({
        path: file,
        type: jpeg ? "jpeg" : "png",
        ...(jpeg ? { quality: 92 } : {}),
        ...(box ? { clip: box } : {}),
        captureBeyondViewport:
          Boolean(box) && box.y + box.height > viewportHeight + 1,
      });
      return;
    } catch (err) {
      if (attempt >= 4) throw err;
      await sleep(700);
    }
  }
};
