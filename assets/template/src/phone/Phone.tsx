import { SCREEN_HEIGHT, SCREEN_WIDTH, STATUS_BAR } from "./Site";
import { fontFamily } from "../font";
import { theme } from "../theme";

const BEZEL = 11;
export const PHONE_WIDTH = SCREEN_WIDTH + BEZEL * 2;
export const PHONE_HEIGHT = SCREEN_HEIGHT + BEZEL * 2;

const SideButton: React.FC<{
  readonly side: "left" | "right";
  readonly top: number;
  readonly height: number;
}> = ({ side, top, height }) => (
  <div
    style={{
      position: "absolute",
      [side]: -3,
      top,
      width: 5,
      height,
      borderRadius: 2,
      backgroundColor: "#2b2c2f",
    }}
  />
);

const StatusBar: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      width: SCREEN_WIDTH,
      height: STATUS_BAR,
      backgroundColor: theme.statusBar,
      color: theme.ink,
      fontFamily,
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 38,
        top: 15,
        fontSize: 16,
        fontWeight: 600,
        letterSpacing: "-0.01em",
      }}
    >
      9:41
    </div>
    <svg
      width={68}
      height={14}
      viewBox="0 0 68 14"
      style={{ position: "absolute", right: 28, top: 18 }}
    >
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={i * 4.6}
          y={9 - i * 2.6}
          width={3}
          height={4 + i * 2.6}
          rx={0.9}
          fill={theme.ink}
        />
      ))}
      <path
        d="M24 5.2a10 10 0 0 1 13.4 0M26.4 7.9a6.4 6.4 0 0 1 8.6 0"
        fill="none"
        stroke={theme.ink}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <circle cx={30.7} cy={11.2} r={1.5} fill={theme.ink} />
      <rect
        x={43.6}
        y={1.6}
        width={20}
        height={10.8}
        rx={3.2}
        fill="none"
        stroke={theme.ink}
        strokeOpacity={0.45}
      />
      <rect
        x={45.2}
        y={3.2}
        width={14.5}
        height={7.6}
        rx={1.9}
        fill={theme.ink}
      />
      <rect
        x={64.8}
        y={5.2}
        width={1.6}
        height={3.8}
        rx={0.8}
        fill={theme.ink}
        fillOpacity={0.5}
      />
    </svg>
  </div>
);

export const Phone: React.FC<{
  readonly children: React.ReactNode;
  readonly shadow: boolean;
}> = ({ children, shadow }) => (
  <div
    style={{ position: "relative", width: PHONE_WIDTH, height: PHONE_HEIGHT }}
  >
    <SideButton side="left" top={150} height={30} />
    <SideButton side="left" top={204} height={56} />
    <SideButton side="left" top={272} height={56} />
    <SideButton side="right" top={226} height={88} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 63,
        backgroundColor: "#0b0b0c",
        boxShadow: shadow
          ? "inset 0 0 0 1.5px #56585c, inset 0 0 0 3.5px #1d1e20, 0 26px 60px rgba(0, 0, 0, 0.45), 0 6px 18px rgba(0, 0, 0, 0.35)"
          : "inset 0 0 0 1.5px #56585c, inset 0 0 0 3.5px #1d1e20",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: BEZEL,
        top: BEZEL,
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
        borderRadius: 52,
        overflow: "hidden",
        backgroundColor: "white",
      }}
    >
      <StatusBar />
      {children}
      <div
        style={{
          position: "absolute",
          left: (SCREEN_WIDTH - 112) / 2,
          top: 10,
          width: 112,
          height: 32,
          borderRadius: 20,
          backgroundColor: "#050505",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: (SCREEN_WIDTH - 130) / 2,
          bottom: 6,
          width: 130,
          height: 4.5,
          borderRadius: 4,
          backgroundColor: "#141517",
        }}
      />
    </div>
  </div>
);
