# Forward Companion & Transport — website

Static site: `index.html`, `styles.css`, `main.js`, `assets/`. No build step, no dependencies.
Works on any static host (Vercel, Netlify, GitHub Pages) or dropped into an existing project's `public/` folder.

## Add the hero video

The page expects your Adobe Stock clip at:

```
assets/hero.mp4    (required)
assets/hero.webm   (optional, smaller in Chrome/Firefox)
```

Until it's there, `assets/hero-poster.jpg` shows instead, so the page never looks broken.

Stock 4K masters are far too heavy for a background. Compress before committing (target 2–5 MB, 10–20 s loop, no audio):

```bash
# MP4 (H.264): plays everywhere
ffmpeg -i stock-master.mov -t 15 -an -vf "scale=1920:-2,fps=30" \
  -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart assets/hero.mp4

# WebM (VP9): optional, usually 30–40% smaller
ffmpeg -i stock-master.mov -t 15 -an -vf "scale=1920:-2,fps=30" \
  -c:v libvpx-vp9 -crf 36 -b:v 0 assets/hero.webm

# Poster frame from the same clip, so the swap from image to video is seamless
ffmpeg -ss 2 -i assets/hero.mp4 -frames:v 1 -q:v 4 assets/hero-poster.jpg
```

Check that your Adobe Stock license covers website use (the standard license does for most web use).

## Before launch

- **Map routes** in `index.html` (search `ROUTES ARE PLACEHOLDERS`) go from New York to six example states. Replace them with the states Forward actually serves.
- **"Call any time"**: keep only if the line is answered 24/7.
- **"From the first phone call to arrival at admissions, one team handles the whole trip."** (Services intro) is new copy. Confirm it's accurate.
- Add the production URL to the `og:image` tag (social previews need an absolute URL).

## Accessibility and motion

- The video autoplays muted and loops. Visitors with "reduce motion" turned on see the still poster instead, and the video pauses while scrolled out of view.
- There is no pause control (by request). Strict WCAG 2.2.2 asks for one on moving content over 5 seconds; add it back if you need formal AA compliance.
- Reduced motion also stops the drifting text, the scroll parallax and the map draw-in.
- Services accordion: real buttons with `aria-expanded`; collapsed panels are `inert`. With JS off, every panel shows open.
- The drifting values are hidden from screen readers; a visually hidden line reads them once.
