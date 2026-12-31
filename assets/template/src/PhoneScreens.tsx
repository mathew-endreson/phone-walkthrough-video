import { Sequence, useVideoConfig } from "remotion";
import { DetailScene } from "./scenes/DetailScene";
import { HomeScene } from "./scenes/HomeScene";

/**
 * Everything that happens on the phone, shared by all compositions. Each scene
 * starts about 0.05s after the tap that opens it lands, and the scene before it
 * lasts 0.3s longer so there is something to fade from.
 */
export const PhoneScreens: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <>
      <Sequence name="Home" durationInFrames={5.75 * fps} layout="none">
        <HomeScene />
      </Sequence>
      <Sequence
        name="Detail"
        from={5.45 * fps}
        durationInFrames={3.55 * fps}
        layout="none"
      >
        <DetailScene />
      </Sequence>
    </>
  );
};
