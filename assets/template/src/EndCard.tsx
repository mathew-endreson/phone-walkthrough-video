import {
  AbsoluteFill,
  Easing,
  Img,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "./font";
import { theme } from "./theme";

export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Interactive.Div
        name="Panel"
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: theme.endCardBackground,
          translate: interpolate(
            frame,
            [0, 0.6 * fps],
            ["0px 1920px", "0px 0px"],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.2, 0.7, 0.2, 1),
            },
          ),
        }}
      />
      {theme.logo ? (
        <Img
          name="Logo"
          src={staticFile(theme.logo)}
          style={{
            position: "absolute",
            left: 130,
            top: 700,
            width: 820,
            height: 240,
            objectFit: "contain",
            opacity: interpolate(frame, [0.4 * fps, 0.75 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(
              frame,
              [0.4 * fps, 1 * fps],
              ["-90px 0px", "0px 0px"],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              },
            ),
          }}
        />
      ) : (
        <Interactive.Div
          name="Name"
          style={{
            position: "absolute",
            left: 80,
            top: 780,
            width: 920,
            textAlign: "center",
            fontFamily,
            fontSize: 150,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            color: theme.ink,
            opacity: interpolate(frame, [0.4 * fps, 0.75 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {theme.name}
        </Interactive.Div>
      )}
      <Interactive.Div
        name="Address"
        style={{
          position: "absolute",
          left: 0,
          top: 1010,
          width: 1080,
          textAlign: "center",
          fontFamily,
          fontSize: 60,
          fontWeight: 600,
          letterSpacing: "-0.03em",
          color: theme.ink,
          opacity: interpolate(frame, [0.7 * fps, 1.05 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [0.7 * fps, 1.2 * fps],
            ["0px 26px", "0px 0px"],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            },
          ),
        }}
      >
        {theme.address}
      </Interactive.Div>
    </AbsoluteFill>
  );
};
