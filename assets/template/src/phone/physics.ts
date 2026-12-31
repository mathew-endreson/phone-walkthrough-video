// Touch scrolling as a phone does it: the page follows the finger, then keeps
// going and slows down by itself at the speed the finger left it with.
export type Swipe = {
  /** Second, in the scene, at which the finger touches the screen */
  readonly at: number;
  /** Total distance the page travels, in CSS pixels. Positive = further down/right */
  readonly by: number;
  /** Where the finger lands, in screen pixels (status bar included) */
  readonly x: number;
  readonly y: number;
};

export const DRAG_SECONDS = 0.22;
const MAX_FINGER_TRAVEL = 270;

export const fingerTravel = (by: number) =>
  Math.min(Math.abs(by) * 0.5, MAX_FINGER_TRAVEL);

/** How far the finger itself has moved since it touched the screen */
export const fingerOffset = (seconds: number, by: number) => {
  const progress = Math.min(Math.max(seconds / DRAG_SECONDS, 0), 1);
  return Math.sign(by) * fingerTravel(by) * Math.pow(progress, 1.6);
};

const swipeDistance = (seconds: number, by: number) => {
  if (seconds <= 0) {
    return 0;
  }

  const travel = fingerTravel(by);
  if (seconds <= DRAG_SECONDS) {
    return fingerOffset(seconds, by);
  }

  const releaseSpeed = (1.6 * travel) / DRAG_SECONDS;
  const remaining = Math.abs(by) - travel;
  const slowdown = remaining / releaseSpeed;
  const momentum =
    remaining * (1 - Math.exp(-(seconds - DRAG_SECONDS) / slowdown));
  return Math.sign(by) * (travel + momentum);
};

export const scrollPosition = (seconds: number, swipes: readonly Swipe[]) =>
  swipes.reduce((sum, s) => sum + swipeDistance(seconds - s.at, s.by), 0);
