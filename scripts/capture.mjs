// Captures a mobile site as layers: the long page, and separately everything
// that stays put or moves on its own (header, tab bar, carousels, sheets).
// Usage, from the Remotion project: node <skill>/scripts/capture.mjs capture.json
import fs from "node:fs";
import path from "node:path";
import {
  addStyle,
  clearStyles,
  goto,
  openPhone,
  parseArgs,
  screenshot,
  sleep,
} from "./shared.mjs";

const args = parseArgs();
const config = JSON.parse(fs.readFileSync(args._[0] ?? "capture.json", "utf8"));
const { width = 390, height = 797 } = config.viewport ?? {};
const only = args.only ? String(args.only).split(",") : null;

const shotsDir = path.resolve("public/shots");
const jsonFile = path.resolve("src/shots.json");
fs.mkdirSync(shotsDir, { recursive: true });
const shots =
  only && fs.existsSync(jsonFile)
    ? JSON.parse(fs.readFileSync(jsonFile, "utf8"))
    : { screens: {} };
shots.viewport = { width, height };

const { browser, page } = await openPhone({ width, height, dpr: 3 });
const problems = [];

/** Page coordinates, or viewport coordinates for anything pinned to the screen */
const measure = (selector) =>
  page.evaluate((sel) => {
    const el = [...document.querySelectorAll(sel)].find(
      (e) => e.getBoundingClientRect().height > 0,
    );
    if (!el) return null;
    let fixed = false;
    for (let e = el; e; e = e.parentElement) {
      if (getComputedStyle(e).position === "fixed") fixed = true;
    }
    const r = el.getBoundingClientRect();
    return {
      x: r.x,
      y: fixed ? r.y : r.y + scrollY,
      width: r.width,
      height: r.height,
      fixed,
    };
  }, selector);

const loadLazyImages = (max) =>
  page.evaluate(async (limit) => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    document.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
    const end = Math.min(document.documentElement.scrollHeight, limit);
    for (let y = 0; y < end; y += 350) {
      scrollTo(0, y);
      await wait(200);
    }
    scrollTo(0, 0);
    const decoded = [...document.images]
      .slice(0, 120)
      .map((i) => i.decode().catch(() => {}));
    await Promise.race([Promise.all(decoded), wait(6000)]);
  }, max);

for (const screen of config.screens) {
  if (only && !only.includes(screen.name)) continue;
  const file = (suffix) => path.join(shotsDir, `${screen.name}${suffix}`);
  const url = new URL(screen.path, config.origin).href;
  const header = screen.header === undefined ? config.header : screen.header;
  const tabBar = screen.tabBar === undefined ? config.tabBar : screen.tabBar;
  const layers = screen.layers ?? [];
  // A screen's own list replaces the general one, so a pop-up can be captured too
  const hide = screen.hide ?? config.hide ?? [];

  if (screen.localStorage) {
    await goto(page, url);
    await page.evaluate((entries) => {
      for (const [k, v] of Object.entries(entries)) {
        localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
      }
    }, screen.localStorage);
  }
  await goto(page, url);

  const base = async () => {
    await addStyle(
      page,
      `html,body{overflow-y:auto!important;scroll-behavior:auto!important}
       ::-webkit-scrollbar{display:none!important}
       input{caret-color:transparent!important}
       ${hide.length ? `${hide.join(",")}{display:none!important}` : ""}`,
    );
  };
  await base();

  for (const step of screen.steps ?? []) {
    if (step.click) await page.click(step.click);
    if (step.type) await page.type(step.type[0], step.type[1]);
    await sleep(step.wait ?? 500);
  }

  const maxHeight = Math.min(screen.maxHeight ?? 3000, 5300);
  if (screen.page !== false) await loadLazyImages(maxHeight);
  await sleep(400);

  const out = {
    height,
    header: null,
    tabBar: null,
    rects: {},
    strips: {},
    layers: {},
  };
  const pinned = [header, tabBar, ...layers.map((l) => l.selector)].filter(
    Boolean,
  );
  const isolate = async (selector) => {
    await clearStyles(page);
    await base();
    await addStyle(
      page,
      `${pinned.join(",") || "x-none"}{visibility:hidden!important}
       ${selector ? `${selector}{visibility:visible!important}` : ""}`,
    );
    await sleep(250);
  };

  // One pinned element at a time: two that overlap would end up in each other's picture
  for (const [key, selector] of [
    ["header", header],
    ["tabBar", tabBar],
  ]) {
    if (!selector) continue;
    const rect = await measure(selector);
    if (!rect) {
      problems.push(`${screen.name}: ${key} "${selector}" not found`);
      continue;
    }
    await isolate(selector);
    await screenshot(page, file(`-${key}.png`), rect, height);
    out[key] = rect;
  }
  for (const layer of layers) {
    const rect = await measure(layer.selector);
    if (!rect) {
      problems.push(`${screen.name}: layer "${layer.selector}" not found`);
      continue;
    }
    await isolate(layer.selector);
    await screenshot(page, file(`-${layer.name}.png`), rect, height);
    out.layers[layer.name] = rect;
  }

  await isolate(null);
  for (const strip of screen.strips ?? []) {
    const rect = await measure(strip.selector);
    if (!rect) {
      problems.push(`${screen.name}: strip "${strip.selector}" not found`);
      continue;
    }
    const total = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      el.style.scrollSnapType = "none";
      el.style.scrollBehavior = "auto";
      return el.scrollWidth;
    }, strip.selector);
    const tiles = Math.min(strip.tiles ?? 3, Math.floor(total / rect.width));
    for (let i = 0; i < tiles; i++) {
      await page.evaluate(
        (sel, left) => (document.querySelector(sel).scrollLeft = left),
        strip.selector,
        i * rect.width,
      );
      await sleep(300);
      await screenshot(page, file(`-${strip.name}-${i}.png`), rect, height);
    }
    await page.evaluate(
      (sel) => (document.querySelector(sel).scrollLeft = 0),
      strip.selector,
    );
    out.strips[strip.name] = { ...rect, tiles, scrollWidth: total };
  }

  for (const [name, selector] of Object.entries(screen.rects ?? {})) {
    const rect = await measure(selector);
    if (rect) out.rects[name] = rect;
    else problems.push(`${screen.name}: rect "${selector}" not found`);
  }

  if (screen.page !== false) {
    const full = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    out.height = Math.max(height, Math.min(full, maxHeight));
    await screenshot(
      page,
      file(".jpg"),
      { x: 0, y: 0, width, height: out.height },
      height,
    );
  }

  shots.screens[screen.name] = out;
  console.log(
    `${screen.name}: page ${out.height}px, layers [${Object.keys(out.layers)}], strips [${Object.keys(out.strips)}]`,
  );
}

await browser.close();
fs.writeFileSync(jsonFile, `${JSON.stringify(shots, null, 2)}\n`);
console.log("wrote src/shots.json");
if (problems.length) {
  console.log(`\nNOT CAPTURED:\n- ${problems.join("\n- ")}`);
  process.exitCode = 1;
}
