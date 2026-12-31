# Scene recipes

Contents: coordinates and timing, scroll and tap, carousel, photo opening a page, button changing state, pop-up with typing, recorded map, drawing attention without a tap

## Coordinates and timing

- Inside `Viewport` and `Page`: the site's own coordinates.
- `Tap` and swipes sit outside `Viewport`: add `STATUS_BAR` (47) to y, and take off the scroll position when the target is in the page.
- `Tap` lands `TAP_LANDS_AT` (0.2s) after its `from`. Start the next scene 0.25s after that `from`, and let the old scene run 0.3s longer.
- A swipe of about 600px settles in roughly 1.2s; swipes can follow each other every 0.8s. Prefer several of 500 to 700px over one long one, which coasts for too long.
- After moving scenes, update `durationInFrames` in `Root.tsx`.

## Scroll and tap

```tsx
const SWIPES: readonly Swipe[] = [
  { at: 0.9, by: 630, x: 262, y: 620 }, // by > 0 goes down the page
  { at: 1.7, by: 640, x: 266, y: 630 },
];

<Viewport>
  <Page screen="list" scrollY={scrollPosition(t, SWIPES)} />
  <Header screen="list" />
  <TabBar screen="list" />
</Viewport>
<SwipeFingers swipes={SWIPES} />
<Tap name="Tap: item" from={3.6 * fps} durationInFrames={0.6 * fps}
  x={card.x + card.width / 2} y={STATUS_BAR + card.y - 1270 + 130} />
```

The final scroll position is the sum of all `by` values. Start a finger low (y around 620) to scroll down and high (around 330) to scroll up, so it never leaves the screen. Slightly different x values look less mechanical. Read `useCurrentFrame()` in the page component, not in the whole scene.

## Carousel

`<Strip screen="home" name="brands" scrollX={...} />` as a child of `Page`. If the next page shows the same carousel already scrolled, end on that same position, so the change of page does not make it jump.

## Photo opening a page

`PhotoMorph` moves the tapped photo to its place on the next page, with `PhotoMorphCover` inside that `Page`. See `DetailScene.tsx`. Both photos must have about the same proportions. Take the last page's scroll position off `from.y`.

## Button changing state

Capture the changed button in a second screen (`localStorage` or `steps`) and show that `Layer` over the original from the moment the tap lands, with a short 0.97 to 1.035 to 1 scale. Change the header and tab bar at the same moment if a badge appears on them.

## Pop-up with typing

```tsx
<div style={{ position: "absolute", width: SCREEN_WIDTH, height: SCREEN_HEIGHT,
  backgroundColor: "rgba(10, 12, 18, 0.6)", opacity: fadeOut }}>
  <div style={{ position: "absolute", top: STATUS_BAR }}>
    <Layer screen="welcome" name="card" style={{ borderRadius: 16 }} />
    <TypedField text="Sam Example" field={getScreen("welcome").rects.field} startAt={1} endAt={1.7} />
  </div>
</div>
```

Dim the status bar as well, as a phone does. Match the backdrop colour to the site's. Keep a form under 4 seconds.

## Recorded map

```tsx
import { Video } from "@remotion/media";

<FadeIn>
  <Viewport>
    <Shot src="map-start.jpg" />
    <Sequence name="Hold" from={2 * fps} layout="none">
      <Shot src="map-zoom-end.jpg" />
    </Sequence>
    <Video src={staticFile("clips/map-zoom.mp4")} from={1.3 * fps}
      durationInFrames={1.2 * fps} muted
      style={{ position: "absolute", top: 0, left: 0, width: SCREEN_WIDTH }} />
  </Viewport>
</FadeIn>
```

Put the still of the end underneath and start it while the clip is running, so there is never an empty frame when the clip ends. The recording contains the header and tab bar already.

## Drawing attention without a tap

To point at a button that would leave the site (WhatsApp, a phone call), pulse a soft ring in the button's colour around its rect twice, with a caption. Do not tap it: a tap with no result looks broken, and the other app's screen would have to be invented. Leave the ring out of the phone-only version.
