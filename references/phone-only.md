# The phone on its own

`PhoneOnly` shows the same scenes with the whole phone, still, at the largest size that fits, and without background, captions, camera or shadow. A moving or cropped phone cannot be placed freely in another edit, and a soft shadow leaves a dirty edge.

Someone asking for a green screen wants a file for an editor, so render it.

## Which one

**Transparent** is the better file whenever the editor accepts it (Premiere, After Effects, DaVinci Resolve, Final Cut): nothing to key, nothing to damage. It is large.

```bash
npx remotion render PhoneTransparent out/phone.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png --muted
```

**Green screen** works everywhere, phone apps included. Make it if that is what was asked for, and mention the other.

```bash
npx remotion render PhoneGreenScreen out/phone-green.mp4 --image-format=png --crf=14 --pixel-format=yuv420p --color-space=bt709 --muted
```

## Check the key colour against the site

A key removes that colour everywhere, including inside the site: a green WhatsApp or Buy button goes with the background, and spill removal turns it dark. Test a moment where such a button is visible:

```bash
node <skill>/scripts/check-key.mjs out/phone-green.mp4 --at 16.6 --out key.png
```

View `key.png`, and compare the percentages: a small constant figure is normal, a jump from one strength to the next is a part of the screen disappearing.

If something is damaged, in this order: offer the transparent file, or change `keyColor` in `theme.ts` to a colour the site does not use (`#0000ff`, `#ff00ff`; pass `--color 0x0000ff` to the check), or, if it has to be green, tell the person the range that works. As a guide, with a mid-green button the usable range was narrow: about 20% strength without spill removal kept the button and gave a clean edge, 15% left a green fringe on the phone, and 25% removed the button. Editors number their scales differently, so say what to watch for as well as the figure.
