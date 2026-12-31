// EXAMPLE SCENE: scroll a page, swipe a carousel, tap a card.
// Replace the names, seconds and distances with those of the site's own journey.
import { useCurrentFrame, useVideoConfig } from "remotion";
import { scrollPosition, type Swipe } from "../phone/physics";
import {
  getScreen,
  Header,
  Page,
  STATUS_BAR,
  Strip,
  TabBar,
  Viewport,
} from "../phone/Site";
import { SwipeFingers, Tap } from "../phone/Touch";

const PAGE_SWIPES: readonly Swipe[] = [
  { at: 1.2, by: 500, x: 262, y: 640 },
  { at: 2.3, by: -500, x: 255, y: 330 },
];
const ROW_SWIPES: readonly Swipe[] = [{ at: 3.8, by: 280, x: 335, y: 280 }];

/** How far the home page is scrolled when the card is tapped */
export const HOME_SCROLL_AT_TAP = 0;

const HomePage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <Viewport>
      <Page screen="home" scrollY={scrollPosition(t, PAGE_SWIPES)}>
        <Strip
          screen="home"
          name="row"
          scrollX={scrollPosition(t, ROW_SWIPES)}
        />
      </Page>
      <Header screen="home" />
      <TabBar screen="home" />
    </Viewport>
  );
};

export const HomeScene: React.FC = () => {
  const { fps } = useVideoConfig();
  const card = getScreen("home").rects.card;

  return (
    <>
      <HomePage />
      <SwipeFingers swipes={PAGE_SWIPES} />
      <SwipeFingers swipes={ROW_SWIPES} axis="x" />
      <Tap
        name="Tap: card"
        from={5.2 * fps}
        durationInFrames={0.6 * fps}
        x={card.x + card.width / 2}
        y={STATUS_BAR + card.y + card.height / 2 - HOME_SCROLL_AT_TAP}
      />
    </>
  );
};
