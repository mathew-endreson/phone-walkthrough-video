import { Img, staticFile } from "remotion";
import shotsJson from "../shots.json";
import { theme } from "../theme";

export type Rect = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

type Screen = {
  readonly height: number;
  readonly header: Rect | null;
  readonly tabBar: Rect | null;
  /** Measured elements, in page coordinates */
  readonly rects: Record<string, Rect>;
  readonly strips: Record<string, Rect & { readonly tiles: number }>;
  readonly layers: Record<string, Rect & { readonly fixed: boolean }>;
};

const shots = shotsJson as unknown as {
  readonly viewport: { readonly width: number; readonly height: number };
  readonly screens: Record<string, Screen>;
};

// Everything inside the phone is laid out in the site's own CSS pixels
export const SCREEN_WIDTH = shots.viewport.width;
export const SITE_HEIGHT = shots.viewport.height;
export const STATUS_BAR = 47;
const HOME_BAR = 16;
export const SCREEN_HEIGHT = STATUS_BAR + SITE_HEIGHT + HOME_BAR;

export const getScreen = (name: string): Screen => {
  const found = shots.screens[name];
  if (!found) {
    throw new Error(
      `"${name}" is not in src/shots.json. Captured: ${Object.keys(shots.screens).join(", ") || "nothing yet, run capture.mjs"}`,
    );
  }

  return found;
};

/** The browser area below the status bar */
export const Viewport: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => (
  <div
    style={{
      position: "absolute",
      top: STATUS_BAR,
      left: 0,
      width: SCREEN_WIDTH,
      // Down to the bottom edge, so a new page covers all of the last tap's ring
      height: SITE_HEIGHT + HOME_BAR,
      overflow: "hidden",
      backgroundColor: "white",
    }}
  >
    {children}
  </div>
);

export const Shot: React.FC<{
  readonly src: string;
  readonly x?: number;
  readonly y?: number;
  readonly width?: number;
  readonly style?: React.CSSProperties;
}> = ({ src, x = 0, y = 0, width = SCREEN_WIDTH, style }) => (
  <Img
    src={staticFile(`shots/${src}`)}
    style={{
      position: "absolute",
      left: x,
      top: y,
      width,
      height: "auto",
      display: "block",
      ...style,
    }}
  />
);

/**
 * The scrolling page. Children are placed in page coordinates and scroll along.
 * It stops short of the outer edges of the header and tab bar, so no picture ever
 * touches the edge of the screen area: it would shine through as a hairline.
 */
export const Page: React.FC<{
  readonly screen: string;
  readonly scrollY: number;
  readonly children?: React.ReactNode;
}> = ({ screen, scrollY, children }) => {
  const { header, tabBar } = getScreen(screen);
  const inset = Math.min(30, (header?.height ?? 0) / 2);
  const bottomInset = Math.min(30, (tabBar?.height ?? 0) / 2);

  return (
    <div
      style={{
        position: "absolute",
        top: inset,
        left: 0,
        width: SCREEN_WIDTH,
        height: SITE_HEIGHT - inset - bottomInset,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -inset,
          width: SCREEN_WIDTH,
          translate: `0px ${-scrollY}px`,
        }}
      >
        <Shot src={`${screen}.jpg`} />
        {children}
      </div>
    </div>
  );
};

/** A carousel inside a Page, stitched from tiles one carousel-width apart */
export const Strip: React.FC<{
  readonly screen: string;
  readonly name: string;
  readonly scrollX: number;
}> = ({ screen, name, scrollX }) => {
  const strip = getScreen(screen).strips[name];

  return (
    <div
      style={{
        position: "absolute",
        left: strip.x,
        top: strip.y,
        width: strip.width,
        height: strip.height,
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", translate: `${-scrollX}px 0px` }}>
        {Array.from({ length: strip.tiles }, (_, i) => (
          <Shot
            key={i}
            src={`${screen}-${name}-${i}.png`}
            x={i * strip.width}
            width={strip.width}
          />
        ))}
      </div>
    </div>
  );
};

/** A separately captured element, where the site had it */
export const Layer: React.FC<{
  readonly screen: string;
  readonly name: string;
  readonly style?: React.CSSProperties;
}> = ({ screen, name, style }) => {
  const layer = getScreen(screen).layers[name];

  return (
    <Shot
      src={`${screen}-${name}.png`}
      x={layer.x}
      y={layer.y}
      width={layer.width}
      style={style}
    />
  );
};

// The white backing hides the page that scrolls underneath, also at the edges
export const Header: React.FC<{ readonly screen: string }> = ({ screen }) => {
  const { header } = getScreen(screen);
  if (!header) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: -2,
        left: 0,
        width: SCREEN_WIDTH,
        height: header.y + header.height + 2,
        backgroundColor: theme.statusBar,
      }}
    >
      <Shot
        src={`${screen}-header.png`}
        x={header.x}
        y={header.y + 2}
        width={header.width}
      />
    </div>
  );
};

export const TabBar: React.FC<{ readonly screen: string }> = ({ screen }) => {
  const { tabBar } = getScreen(screen);

  return tabBar ? (
    <Shot
      src={`${screen}-tabBar.png`}
      x={tabBar.x}
      y={tabBar.y}
      width={tabBar.width}
    />
  ) : null;
};
