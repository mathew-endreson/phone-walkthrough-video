import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "./font";
import { theme } from "./theme";

const CaptionInner: React.FC<{
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({ children, style }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const clamp = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;

  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        top: 112,
        width: 920,
        height: 210,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        whiteSpace: "pre-line",
        fontFamily,
        fontSize: 92,
        fontWeight: 600,
        lineHeight: 1.06,
        letterSpacing: "-0.035em",
        color: theme.captionColor,
        ...style,
      }}
    >
      <div
        style={{
          opacity:
            interpolate(frame, [0, 0.25 * fps], [0, 1], clamp) *
            interpolate(
              frame,
              [durationInFrames - 0.16 * fps, durationInFrames - 1],
              [1, 0],
              clamp,
            ),
          translate: `0px ${interpolate(frame, [0, 0.45 * fps], [34, 0], {
            ...clamp,
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          })}px`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const Caption = Interactive.create({
  Component: CaptionInner,
  layout: "none",
  schema: {
    ...Interactive.textSchema,
    ...Interactive.childrenSchema,
  },
});
