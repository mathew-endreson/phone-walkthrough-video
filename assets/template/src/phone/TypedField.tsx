import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../font";
import { theme } from "../theme";
import type { Rect } from "./Site";

/** Types text over a captured, empty input. `field` is the input's rect. */
export const TypedField: React.FC<{
  readonly text: string;
  readonly field: Rect;
  readonly startAt: number;
  readonly endAt: number;
  readonly paddingLeft?: number;
  readonly fontSize?: number;
}> = ({ text, field, startAt, endAt, paddingLeft = 12, fontSize = 16 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const typed = Math.floor(
    interpolate(t, [startAt, endAt], [0, text.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const typing = typed > 0 && typed < text.length;

  return (
    <div
      style={{
        position: "absolute",
        left: field.x + 4,
        top: field.y + 4,
        width: field.width - 8,
        height: field.height - 8,
        paddingLeft: paddingLeft - 4,
        display: "flex",
        alignItems: "center",
        fontFamily,
        fontSize,
        color: theme.ink,
        // Covers the placeholder that is part of the picture
        backgroundColor: typed > 0 ? "white" : "transparent",
        whiteSpace: "pre",
      }}
    >
      {text.slice(0, typed)}
      <span
        style={{
          width: 1.5,
          height: fontSize * 1.25,
          marginLeft: 1,
          backgroundColor: theme.ink,
          opacity: typing || Math.floor(t * 2) % 2 === 0 ? 1 : 0,
        }}
      />
    </div>
  );
};
