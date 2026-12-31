import { Composition } from "remotion";
import { PhoneOnly } from "./PhoneOnly";
import { theme } from "./theme";
import { Walkthrough } from "./Walkthrough";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Walkthrough"
        component={Walkthrough}
        durationInFrames={660}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="PhoneGreenScreen"
        component={PhoneOnly}
        durationInFrames={540}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={{ background: theme.keyColor }}
      />
      <Composition
        id="PhoneTransparent"
        component={PhoneOnly}
        durationInFrames={540}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={{ background: "transparent" }}
      />
    </>
  );
};
