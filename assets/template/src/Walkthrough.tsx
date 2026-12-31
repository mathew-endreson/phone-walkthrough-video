import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  Sequence,
  Track,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Caption } from "./Caption";
import { EndCard } from "./EndCard";
import { Phone, PHONE_HEIGHT, PHONE_WIDTH } from "./phone/Phone";
import { PhoneScreens } from "./PhoneScreens";
import { theme } from "./theme";

// Broad diagonal bands in the brand colour, drifting slowly
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [0, 260]);

  return (
    <AbsoluteFill
      style={{ backgroundColor: theme.background, overflow: "hidden" }}
    >
      {[-420, 260, 940].map((x, i) => (
        <div
          key={x}
          style={{
            position: "absolute",
            left: x + drift * (i % 2 === 0 ? 1 : 0.6),
            top: -200,
            width: 330,
            height: 2400,
            backgroundColor: i % 2 === 0 ? theme.bandLight : theme.bandDark,
            rotate: "18deg",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// Scaling from the top edge keeps the phone clear of the caption. Zoom in for the
// upper half of the screen only, and back out before anything at the bottom is
// tapped. At 2.08 the frame ends 733px down the screen: check that it does not
// cut through a button or bar.
const PhoneCamera: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="Phone"
      style={{
        position: "absolute",
        left: (1080 - PHONE_WIDTH) / 2,
        top: 372,
        width: PHONE_WIDTH,
        height: PHONE_HEIGHT,
        transformOrigin: "50% 0%",
        translate: interpolate(
          frame,
          [0, 0.95 * fps],
          ["0px 760px", "0px 0px"],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          },
        ),
        rotate: interpolate(frame, [0, 0.95 * fps], ["7deg", "0deg"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
        scale: interpolate(
          frame,
          [3.4 * fps, 4.1 * fps, 5.45 * fps, 6.3 * fps],
          [1.7, 2.08, 2.08, 1.7],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.45, 0, 0.15, 1),
          },
        ),
      }}
    >
      <Phone shadow>{children}</Phone>
    </Interactive.Div>
  );
};

export const Walkthrough: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Background />
      <Track name="Captions">
        <Caption
          name="Caption: browse"
          from={0.3 * fps}
          durationInFrames={5.1 * fps}
        >
          {"Browse\nthe collection"}
        </Caption>
        <Caption
          name="Caption: save"
          from={5.45 * fps}
          durationInFrames={3 * fps}
        >
          {"Save what\nyou like"}
        </Caption>
      </Track>
      <PhoneCamera>
        <PhoneScreens />
      </PhoneCamera>
      <Sequence name="End card" from={8.4 * fps}>
        <EndCard />
      </Sequence>
    </AbsoluteFill>
  );
};
