// EXAMPLE SCENE: the tapped photo opens its page, a button changes state.
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FadeIn } from "../phone/FadeIn";
import { PhotoMorph, PhotoMorphCover } from "../phone/PhotoMorph";
import {
  getScreen,
  Header,
  Layer,
  Page,
  STATUS_BAR,
  TabBar,
  Viewport,
} from "../phone/Site";
import { Tap, TAP_LANDS_AT } from "../phone/Touch";
import { HOME_SCROLL_AT_TAP } from "./HomeScene";

const SAVE_TAP = 1.6;

const DetailPage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const savedAt = SAVE_TAP + TAP_LANDS_AT;
  const from = getScreen("home").rects.cardPhoto;
  const to = getScreen("detail").rects.photo;

  return (
    <Viewport>
      <FadeIn>
        <Page screen="detail" scrollY={0}>
          <PhotoMorphCover to={to} />
          {t >= savedAt ? (
            <Layer
              screen="saved"
              name="save"
              style={{
                scale: interpolate(
                  t,
                  [savedAt, savedAt + 0.12, savedAt + 0.35],
                  [0.97, 1.035, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                ),
              }}
            />
          ) : null}
        </Page>
      </FadeIn>
      <PhotoMorph
        screen="detail"
        from={{ ...from, y: from.y - HOME_SCROLL_AT_TAP }}
        to={to}
      />
      <Header screen="detail" />
      <Layer screen="detail" name="buyBar" />
      <TabBar screen="detail" />
    </Viewport>
  );
};

export const DetailScene: React.FC = () => {
  const { fps } = useVideoConfig();
  const save = getScreen("saved").layers.save;

  return (
    <>
      <DetailPage />
      <Tap
        name="Tap: save"
        from={SAVE_TAP * fps}
        durationInFrames={0.6 * fps}
        x={save.x + save.width / 2}
        y={STATUS_BAR + save.y + save.height / 2}
      />
    </>
  );
};
