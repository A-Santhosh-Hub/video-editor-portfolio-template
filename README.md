# Video Editor Portfolio — HTML / CSS / JS template

A one-page portfolio for video editors, built with plain HTML, CSS and JavaScript. It needs no frameworks, no build step and no libraries.

As you scroll, the page plays like an edit:
- the showreel plays inside the letters of the hero title
- a sticky "The Edit" section scrubs a video on a Premiere-style timeline
- long-form work slides past on a horizontal film strip
- reels autoplay as they come into view
- the stickers can be dragged around

All the photos, videos and names in this repo are **placeholders**. Replace them with your own.

## Features

- Preloader with a clapperboard and running timecode
- Hero with the video drawn inside the "SHOWREEL" letters on a canvas
- **The Edit**: a scroll-scrubbed video with a timeline, playhead, colour grade (LOG → graded), lower third and export bar
- About section with skills, experience, education and count-up stats
- **YouTube channels** section with an odometer view counter and a channel drawer: top videos, top Shorts and a thumbnail wall
- Services as flip notes
- Pinned horizontal film strip for long-form work
- Reels grid with filters, autoplay previews and 3D tilt
- Thumbnail section
- Contact section with a resume download
- Video player modal that plays Google Drive, YouTube or local files
- Custom cursor, film grain, torn-paper edges, draggable stickers
- Responsive layout that respects `prefers-reduced-motion`
- SEO and share preview tags (Open Graph, Twitter card, JSON-LD)

## Quick start

1. Download or clone this repo.
2. Run it from a small local server, so the videos and scrubbing work properly:
   ```bash
   cd portfolio-template
   python -m http.server 8000
   ```
3. Open http://localhost:8000

Opening `index.html` by double-clicking also mostly works, but some browsers limit video scrubbing for `file://` pages.

## Make it yours

| What | Where |
| --- | --- |
| Name, role, about text, education, experience, contact, footer | `index.html` (search for `Your Name`, `you@example.com`, `Company Name`) |
| Page title, description, share preview text, search data | the `<head>` of `index.html` |
| Long-form work and reels (titles, durations, links) | `LONG` and `REELS` near the top of `js/main.js` |
| YouTube channels and their top videos | `js/channels.js` |
| Showreel (hero + player) | `assets/reel/showreel.mp4` and `assets/reel/poster.webp` |
| Scroll-scrub video in "The Edit" | `assets/reel/scrub.mp4` (see the note below) |
| Preview loops and stills | `assets/clips/NN.mp4` and `assets/posters/NN.webp` |
| Your photos | `assets/img/profile-cutout.webp` (transparent background) and `assets/img/profile-polaroid.webp` |
| Share image (WhatsApp, LinkedIn…) | `assets/img/og-image.jpg`, 1200×630, face in the centre |
| Resume | `assets/resume.pdf`, or point the resume links to your own URL |
| Colours and fonts | CSS variables at the top of `css/style.css` |

### Videos

- **Previews** (`assets/clips/NN.mp4`) should be short (about 4–6 s), silent and small (640 px wide for 16:9, 360 px for 9:16).
- **Full videos** can stay on Google Drive. Put the file id in `id:` and remove `src:`. The player then opens the Drive preview.
  - For a Drive file the id is the part after `/file/d/` in the share link.
  - Set sharing to "Anyone with the link".
- **YouTube videos** are set up in `js/channels.js`:
  - Put the video id in `id`.
  - Remove `src`.
  - Save a thumbnail as `assets/yt/<id>.webp`.
- **The scrub video** must have a keyframe on every frame, or scrolling will stutter. Make one with ffmpeg:
  ```bash
  ffmpeg -i your-reel.mp4 -vf scale=960:-2 -c:v libx264 -g 1 -crf 28 -an assets/reel/scrub.mp4
  ```

### After publishing

1. Change `og:image` and `twitter:image` in `index.html` to the **full** address, for example `https://your-site.netlify.app/assets/img/og-image.jpg`. WhatsApp and other apps need it to show the preview image.
2. Optionally add a `<link rel="canonical" href="https://your-site/">` tag and a `sitemap.xml` file.

## Deploy

Any static host works:
- **Netlify Drop**: drag the folder onto https://app.netlify.com/drop
- **GitHub Pages**: Settings → Pages → deploy from the `main` branch, root folder
- Vercel and Cloudflare Pages work too.

## Credits

- Visual style inspired by the Behance project ["Video Editor & Motion Designer Portfolio 2026"](https://www.behance.net/gallery/253749437/Video-Editor-Motion-Designer-Portfolio-2026). All code in this repo was written from scratch.
- Fonts from [Google Fonts](https://fonts.google.com/) (SIL Open Font License): Anton, Archivo, Oswald, Rye, Bangers, Mrs Saint Delafield, Permanent Marker, JetBrains Mono and Catamaran.
- Adobe product names are trademarks of Adobe Inc. The small "Pr / Ae / Ps / Ai" badges are plain styled text, used only to name skills.

## License

[MIT](LICENSE). You are free to use this for your own portfolio, change it and share it.
