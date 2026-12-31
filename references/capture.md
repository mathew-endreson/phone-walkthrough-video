# Capture settings

Contents: capture.json, what comes out, finding selectors, record.json

## capture.json

```json
{
  "origin": "https://shop.example",
  "viewport": { "width": 390, "height": 797 },
  "header": "header.site-header",
  "tabBar": "nav.app-bar",
  "hide": [".cookie-banner", ".welcome-popup"],
  "screens": [
    {
      "name": "home",
      "path": "/",
      "maxHeight": 2700,
      "strips": [{ "name": "brands", "selector": ".brand-row", "tiles": 3 }],
      "rects": { "card": ".card a[href*='item-42']", "cardPhoto": ".card a[href*='item-42'] img" }
    },
    {
      "name": "detail",
      "path": "/item-42",
      "layers": [{ "name": "buyBar", "selector": ".buy-bar" }],
      "rects": { "photo": ".gallery img" }
    },
    {
      "name": "saved",
      "path": "/item-42",
      "page": false,
      "localStorage": { "saved-items": ["42"] },
      "layers": [
        { "name": "save", "selector": "button.save" },
        { "name": "buyBar", "selector": ".buy-bar" }
      ]
    },
    {
      "name": "welcome",
      "path": "/",
      "page": false,
      "hide": [],
      "layers": [{ "name": "card", "selector": ".welcome-popup .card" }],
      "rects": { "field": ".welcome-popup input", "button": ".welcome-popup button" }
    }
  ]
}
```

| Setting | Meaning |
|---|---|
| `viewport` | The site area of the phone. 390 x 797 leaves room for a status bar and home bar. |
| `header`, `tabBar` | Fixed or sticky bars. A screen can override them; use `null` for none. |
| `hide` | Removed from the page. A screen's own `hide` replaces the general list, so `[]` shows the pop-up. |
| `page` | `false` skips the long picture when only layers are needed. |
| `maxHeight` | How much of a long page to capture. Up to 5300. Capture a little more than the video scrolls. |
| `strips` | Carousels. The video can scroll at most (tiles - 1) x the carousel's width. |
| `layers` | Anything that is pinned, changes state or moves separately. |
| `rects` | Measures without a picture: tap targets, photos that will move, input fields. |
| `localStorage` | Set before the page loads. Find the key in the site's scripts or by using the feature once. |
| `steps` | For example `[{ "click": ".next" }, { "type": ["#name", "Sam"] }, { "wait": 800 }]`, to reach the second step of a form. Only things that stay in the page: anything that would send data is blocked. |

**List every pinned bar on every screen where it exists**, even when the layer itself is not needed there (`saved` above lists `buyBar`). Everything listed is hidden while the others are pictured. A bar that is not listed ends up printed across whatever it overlaps.

Run one screen again with `--only home` or `--only home,detail`.

## What comes out

In `public/shots/`: `<screen>.jpg`, `<screen>-header.png`, `<screen>-tabBar.png`, `<screen>-<layer>.png`, `<screen>-<strip>-<n>.png`. In `src/shots.json`: the position of each, in CSS pixels. Pinned things are measured from the top of the screen, everything else from the top of the page.

A layer is a rectangle, so round corners contain what was behind them. Give it the element's own `borderRadius` through `style`.

## Finding selectors

In a browser at phone size, this lists what is pinned and what scrolls sideways:

```js
[...document.querySelectorAll("body *")]
  .filter((e) => {
    const s = getComputedStyle(e);
    return (
      ["fixed", "sticky"].includes(s.position) ||
      (["auto", "scroll"].includes(s.overflowX) && e.scrollWidth > e.clientWidth + 20)
    );
  })
  .map((e) => [e.tagName, e.className, getComputedStyle(e).position, e.scrollWidth]);
```

## record.json

For a map, canvas or chart that the site animates itself. The page's clock is stepped 1/60 s per picture, so the result is smooth however slow the computer is.

```json
{
  "origin": "https://shop.example",
  "path": "/map",
  "name": "map",
  "ready": 2500,
  "hide": [".cookie-banner"],
  "segments": [
    { "name": "zoom", "tap": [232, 340], "frames": 72 },
    { "name": "route", "tapText": "Directions", "frames": 250 }
  ]
}
```

Each segment starts with a touch: `tap` (x, y on the site area), `tapText`, `tapSelector`, or `"noTap": true`. The segments continue from one another. The script prints where it tapped, which is where the finger goes in the video, plus 47 for the status bar.

It writes `public/clips/map-zoom.mp4`, `public/shots/map-start.jpg` (before anything moved) and `public/shots/map-zoom-end.jpg`. The stills hold the picture between clips.

If the canvas shows a small sad face, its graphics context crashed: close other browsers and run it again alone.
