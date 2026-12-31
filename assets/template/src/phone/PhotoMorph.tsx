import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { type Rect, SCREEN_WIDTH, Shot } from "./Site";

const SECONDS = 0.42;

/**
 * Blanks the photo of the new page until the moving one has landed on it. Goes
 * inside that Page, so it fades in together with it and nothing shows double.
 */
export const PhotoMorphCover: React.FC<{ readonly to: Rect }> = ({ to }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return frame / fps > SECONDS ? null : (
    <div
      style={{
        position: "absolute",
        left: to.x,
        top: to.y - 5,
        width: to.width,
        height: to.height + 10,
        backgroundColor: "white",
      }}
    />
  );
};

/**
 * The tapped photo growing into its place on the next page. Put it above that
 * page, at the start of its scene. Both rects are on-screen positions, so take
 * the scroll position of the previous page off `from`.
 */
export const PhotoMorph: React.FC<{
  readonly screen: string;
  readonly from: Rect;
  readonly to: Rect;
}> = ({ screen, from, to }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const clamp = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;
  const progress = interpolate(t, [0, SECONDS], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.2, 0.7, 0.2, 1),
  });

  if (t > SECONDS + 0.03) {
    return null;
  }

  const width = interpolate(progress, [0, 1], [from.width, to.width]);
  const zoom = width / to.width;

  return (
    <div
      style={{
        position: "absolute",
        left: interpolate(progress, [0, 1], [from.x, to.x]),
        top: interpolate(progress, [0, 1], [from.y, to.y]),
        width,
        height: to.height * zoom,
        overflow: "hidden",
        borderRadius: interpolate(progress, [0, 1], [14, 0]),
      }}
    >
      <Shot
        src={`${screen}.jpg`}
        x={-to.x * zoom}
        y={-to.y * zoom}
        width={SCREEN_WIDTH * zoom}
      />
    </div>
  );
};
