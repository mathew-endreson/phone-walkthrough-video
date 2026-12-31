import { AbsoluteFill, Interactive } from "remotion";
import { Phone, PHONE_HEIGHT, PHONE_WIDTH } from "./phone/Phone";
import { PhoneScreens } from "./PhoneScreens";

/**
 * Only the phone, whole and never moving, for use in another edit. It has no
 * shadow: a soft shadow on a key colour leaves a dirty edge once keyed.
 */
export const PhoneOnly: React.FC<{ readonly background: string }> = ({
  background,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: background }}>
      <Interactive.Div
        name="Phone"
        style={{
          position: "absolute",
          left: (1080 - PHONE_WIDTH) / 2,
          top: (1920 - PHONE_HEIGHT) / 2,
          width: PHONE_WIDTH,
          height: PHONE_HEIGHT,
          scale: 2.08,
        }}
      >
        <Phone shadow={false}>
          <PhoneScreens />
        </Phone>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
