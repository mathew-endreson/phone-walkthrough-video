// Swap for the typeface the site uses, see @remotion/google-fonts
import { loadFont } from "@remotion/google-fonts/InstrumentSans";

export const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin", "latin-ext"],
});
