import {
  Interactive,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";
import { DRAG_SECONDS, fingerOffset, type Swipe } from "./physics";

const DOT = 46;

const Dot: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly opacity: number;
  readonly scale: number;
}> = ({ x, y, opacity, scale }) => (
  <div
    style={{
      position: "absolute",
      left: x - DOT / 2,
      top: y - DOT / 2,
      width: DOT,
      height: DOT,
      borderRadius: DOT,
      backgroundColor: "rgba(20, 21, 23, 0.34)",
      border: "2.5px solid rgba(255, 255, 255, 0.92)",
      boxShadow: "0 3px 12px rgba(0, 0, 0, 0.28)",
      opacity,
      scale,
    }}
  />
);

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const pointSchema = {
  x: {
    type: "number",
    default: 195,
    min: 0,
    max: 390,
    step: 1,
    hiddenFromList: false,
    description: "X",
  },
  y: {
    type: "number",
    default: 400,
    min: 0,
    max: 844,
    step: 1,
    hiddenFromList: false,
    description: "Y",
  },
} as const;

/** A finger tap. The press lands 0.2s after the item starts. */
export const TAP_LANDS_AT = 0.2;

const TapInner: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly style?: React.CSSProperties;
}> = ({ x, y, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <div style={{ position: "absolute", inset: 0, ...style }}>
      <div
        style={{
          position: "absolute",
          left: x - 40,
          top: y - 40,
          width: 80,
          height: 80,
          borderRadius: 80,
          border: `3px solid ${theme.tapRing}`,
          scale: interpolate(t, [0.2, 0.55], [0.5, 1.25], clamp),
          opacity: interpolate(t, [0.18, 0.2, 0.55], [0, 0.9, 0], clamp),
        }}
      />
      <Dot
        x={x}
        y={y}
        opacity={interpolate(t, [0, 0.12, 0.34, 0.5], [0, 1, 1, 0], clamp)}
        scale={interpolate(
          t,
          [0, 0.12, 0.2, 0.3, 0.42],
          [1.35, 1.1, 0.8, 0.8, 1.1],
          clamp,
        )}
      />
    </div>
  );
};

export const Tap = Interactive.create({
  Component: TapInner,
  layout: "none",
  schema: pointSchema,
});

const SwipeFinger: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly by: number;
  readonly axis?: "x" | "y";
}> = ({ x, y, by, axis = "y" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // The finger pushes the page the opposite way to the scroll position
  const moved = -fingerOffset(t, by);

  return (
    <>
      <Dot
        x={axis === "x" ? x + moved : x}
        y={axis === "y" ? y + moved : y}
        opacity={interpolate(
          t,
          [0, 0.05, DRAG_SECONDS, DRAG_SECONDS + 0.16],
          [0, 1, 1, 0],
          clamp,
        )}
        scale={interpolate(
          t,
          [0, 0.05, DRAG_SECONDS, DRAG_SECONDS + 0.16],
          [1.15, 0.9, 0.9, 1.2],
          clamp,
        )}
      />
    </>
  );
};

/**
 * Draws the finger for a list of swipes. Give it the same list the page scrolls
 * with, so that the finger and the page can never drift apart.
 */
export const SwipeFingers: React.FC<{
  readonly swipes: readonly Swipe[];
  readonly axis?: "x" | "y";
}> = ({ swipes, axis }) => {
  const { fps } = useVideoConfig();

  return (
    <>
      {swipes.map((swipe) => (
        <Sequence
          key={swipe.at}
          name={`Swipe at ${swipe.at}s`}
          from={Math.round(swipe.at * fps)}
          durationInFrames={Math.round(0.5 * fps)}
          layout="none"
        >
          <SwipeFinger x={swipe.x} y={swipe.y} by={swipe.by} axis={axis} />
        </Sequence>
      ))}
    </>
  );
};
