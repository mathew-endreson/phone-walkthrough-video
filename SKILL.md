---
name: phone-walkthrough-video
description: Make a motion graphic of a real mobile website or web app being used on a phone, built in Remotion - finger taps, natural scrolling, carousels, page transitions, captions and an end card inside a phone frame, plus a phone-only green screen or transparent version for editing. Use this whenever someone gives a URL and wants a video, promo, demo, app walkthrough, mockup, reel, story or screen recording of it "on mobile", "on the phone" or "like we use it", or asks for a phone on a green screen, even if they do not mention Remotion or motion graphics.
compatibility: Node.js 20 or later, Google Chrome (or Edge), internet access to the site. ffmpeg on the PATH is recommended.
---

# Phone walkthrough video

Turns a live mobile site into a video of somebody using it on a phone. The screens are the real site, captured at 3x as separate layers, and everything that moves is animated in Remotion. A screen recording cannot do this: it is soft, it stutters, and nothing in it can be retimed afterwards.

Made by the bundled files (paths relative to this skill's folder):

| File | Purpose |
|---|---|
| `scripts/capture.mjs` | Captures pages, headers, tab bars, carousels and buttons as layers, and measures them into `src/shots.json` |
| `scripts/record.mjs` | Records something the site animates itself (3D map, canvas, chart) at exact 60 fps |
| `scripts/frames.mjs` | Puts chosen frames of a composition in one picture, to check the work |
| `scripts/check-key.mjs` | Shows what a green-screen key will do to the phone |
| `assets/template/src/` | Working Remotion project source: phone frame, touches, scroll physics, scenes, three compositions |
| `references/capture.md` | The settings of both capture scripts. Read before writing `capture.json` |
| `references/recipes.md` | Code for pop-ups, typing, saved states, recorded maps, timing. Read before writing scenes |
| `references/phone-only.md` | Green screen and transparent exports. Read when the phone is wanted on its own |

If Remotion's own skills are installed (`remotion:remotion-best-practices`), load them too; they cover Remotion itself.

## Workflow

### 1. Look at the site at phone size

Open it at 390 x 797 in a browser and follow the journey a customer takes. Find the pages worth showing, the fixed header and tab bar, the carousels, any pop-up, and the one feature nobody else has (a 3D map, a configurator): that is usually the best shot in the video.

Settle the journey before capturing: about 5 to 7 beats, 25 to 35 seconds, one action per beat, ending on the payoff. If the person has not said otherwise, use portrait 1080 x 1920, the site's own language, no sound. Say which defaults you took instead of asking about each one.

### 2. Set up the project

In an empty folder:

```bash
npx create-video@latest --yes --blank --no-tailwind .
npm i
npx remotion add @remotion/google-fonts @remotion/media
npm i -D puppeteer-core
```

Replace `src/` with a copy of `assets/template/src/`. Then edit `src/theme.ts` and `src/font.ts` with the site's real colours, typeface, logo and address, read from its CSS. The template's blue is a placeholder; a video in the wrong colours looks like somebody else's.

Two Windows notes. If the folder path is long (over about 150 characters), Remotion's downloaded browser fails to start with `ENOENT`; add `Config.setBrowserExecutable("<path to chrome.exe>")` and `Config.setChromeMode("chrome-for-testing")` to `remotion.config.ts`. And restart Studio after changing that file, because it is only read at start.

### 3. Capture

Write `capture.json` (see `references/capture.md`), then run from the project root:

```bash
node <skill>/scripts/capture.mjs capture.json
```

It prints anything it could not find. Then look at the pictures in `public/shots/`: missing images, a cookie bar, or one bar baked into the picture of another are far cheaper to fix now than in the video. For parts the site animates itself, use `record.mjs`, and run it on its own: two browsers sharing the graphics card can crash a WebGL canvas.

### 4. Build the scenes

`HomeScene.tsx` and `DetailScene.tsx` are examples of the pattern, not a structure to keep. Write one scene per page, using `references/recipes.md`, and take positions from `getScreen(...)` rather than typing them in, so that a new capture moves the taps with it.

What makes it read as a real phone:

- **Scrolling follows a finger.** Use `scrollPosition` with a list of swipes and give the same list to `SwipeFingers`. The page follows the finger, then coasts to a stop. An eased scroll with no finger looks like a slideshow.
- **Every change has a cause.** A tap lands 0.2s after it starts; the next page appears about 0.05s after that.
- **Let people read.** Hold about a second after the scroll settles before the next touch.
- **One caption per beat**, two short lines, saying what the person gets rather than what the finger is doing.
- **The camera zooms only for the top half of the screen**, and is back out before anything at the bottom is tapped.

### 5. Check it in pictures

```bash
npx tsc --noEmit
node <skill>/scripts/frames.mjs --comp Walkthrough --every 60 --out sheet.png
node <skill>/scripts/frames.mjs --comp Walkthrough --frames 324,327,330,333,336 --scale 0.5 --out transition.png
```

View the sheets. Look closely at every transition, since that is where the faults are: something showing double, a hairline at the edge of a bar, the frame cutting a button in half, a finger that misses its target, a caption colliding with the phone. Then play the whole thing once in Studio.

### 6. Deliver

Open Studio (`npx remotion studio`) for the person to watch and adjust. Render when they ask for the file, or ask for something that only exists as a file, such as a green screen:

```bash
npx remotion render Walkthrough out/walkthrough.mp4 --image-format=png --crf=14 --color-space=bt709
```

About 30 seconds at 60 fps takes several minutes, so run it in the background. When it is done, check the length and size, look at a few frames of the finished file, and only then hand it over.

## Being careful with somebody's live site

Both capture scripts drop every request except reading, so they cannot submit a form, place an order or post analytics. Keep to the same rule when you explore by hand.

- **Pop-ups and lead forms:** hide them in your own browser with `hide`. To show such a form in the video, capture the empty form and type into it in Remotion with an obviously made-up name and the site's own example number or a reserved one, never a stranger's real details. Do this for the owner's or client's site; do not use it to get past a login or a paywall.
- **Saved or logged-in looks:** `localStorage` in the capture settings can put the site's own interface in a state such as "saved". Do not invent screens or results the site does not have.
- **View counters:** loading a page can count as a visit. Load product pages as few times as you can (`--only` recaptures single screens) and mention it if a public counter went up.

## What to tell the person

Lead with the video. Then, briefly: any sample name or number shown, figures in captions that will go out of date, anything captured in a state that is not live, and that there is no sound if there is none.
