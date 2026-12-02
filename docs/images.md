# Images: how they are stored and served

## The originals are kept on purpose

Every photo you added to `apps/web/public/` is still there, **byte for byte unchanged**. Nothing was renamed, edited,
shrunk or deleted. They are your masters: keep them.

Many of them are far bigger than any screen needs: up to 6922 px wide and up to 17.5 MB each. They are also often
PNG files that hold a photo. The site now shows **right-sized copies** of these files instead. The copies live in
their own folder:

    apps/web/public/optimized/   (same sub-folders and names as the originals)

Each copy follows these rules:

- The longest side is at most **2560 px**, which is enough for a sharp cover on a 1920 or 2560 px wide screen.
  Smaller photos keep their size, and no copy is ever enlarged.
- Format and quality:
  - JPEG photos become high-quality progressive JPEG (quality 86, full colour detail).
  - PNG photos become JPEG too, so `thailandcover.png` becomes `thailandcover.jpg`.
  - WebP photos stay WebP (quality 88).
  - Logos, masks and cut-outs, which need transparency, stay PNG.
- Colours are converted to sRGB (what browsers show), and camera metadata is removed.
- **Foreground masks** are the cut-outs that let a building or ridge pass in front of the big word on the Kerala,
  Kashmir, Turkey and South Korea covers. Each mask copy is resized to exactly the same pixel size as its photo copy,
  so the two still line up to the pixel.

The list of copies (`original -> copy`, with the copy's size) is in `apps/web/scripts/optimized-images.json`. The code
and data files (`data/images.json`, `data/destinations/covers.json`, `data/destinations/*/images.json`,
`data/trending.ts`, `data/deals.ts` and a few components) point at `/optimized/...`.

**Exception: the homepage hero photos** (THAILAND1.jpg, JAPAN1 ENHANCED.jpg, DUBAI ENHANCED.jpg, MALDIVES.jpg,
SINGAPORE ENHANCED.jpg) are still read from the full-size originals.
- On a 1440 px laptop with a high-density (retina) screen, the hero is drawn 2880 pixels wide, so a 2560 px copy
  looked visibly softer there.
- Visitors still never download the originals: the site resizes them to each screen and sends WebP, as for every
  other photo.

**Exception: the South Korea cover** (`southkoera.jpg`, 2919 px wide) and its mask still use the originals. The
photo has fine film grain, and shrinking it to 2560 px visibly smoothed that grain on high-density (retina) screens.
Being only slightly over the limit, a copy would have saved visitors nothing: the site resizes it for each screen
anyway.

Some photos over 600 KB were **not** copied: those already 2560 px or smaller, where a re-encoded copy would save less
than 10%. The site already resizes them for each screen (see below), so a copy would gain nothing.

## How to rebuild the copies, or add one

From `apps/web`:

    node scripts/optimize-images.cjs                         rebuild every copy from its original
    node scripts/optimize-images.cjs "cover images/new.png"  make a copy of a new photo

Rebuilding gives byte-for-byte the same files. When you add a photo:

1. Run the second command for it.
2. Point the code or data at `/optimized/<same path>`. Use `.jpg` if the original was a PNG photo.
3. Use the width and height the command prints.

If a new cover has a foreground mask, it is made and resized together with its photo.

**To replace a photo,** save the new original in `public/` and run the command again for it. Do not edit files inside
`public/optimized/` by hand; they are regenerated.

## How the site sends photos to visitors

- **Right size for each screen.** Every photo goes through Next.js's image service (`/_next/image?...`). It shrinks
  the photo to the width the screen needs (for example 1440 px for a 1440 px laptop, 828 px for a phone) and sends it
  as WebP.
  - **Why not AVIF:** it would be about a third of the bytes, but it visibly loses fine detail (we measured about 20%
    less), so it stays off.
- **First screen first.** The cover or hero photo is requested first, at high priority. Only the first hero slide
  loads at once; the next one loads after the page has finished loading.
- **Photos further down the page** start loading about 1.5 screens before the visitor reaches them, once the page is
  idle. Inside card rows and carousels they load one row-width to each side.
- **Placeholders.** While a photo loads, its box shows the photo's own average colour, or a blurred preview where one
  exists, so there are no empty boxes.
  - After adding photos, run `node scripts/photo-tones.cjs` so new photos get their colour too.

## What the server and hosting must provide

Plain-language checklist for whoever runs the live site.

1. **Run the production build**, not the development server: `pnpm build`, then `pnpm start` (or your host's Next.js
   preset).
2. **Image library: sharp.** Next.js resizes photos with a library called *sharp*. It comes with Next.js and is
   already installed for this project, so nothing extra is needed. Check the server log on first start: there should
   be no "sharp is missing" warning.
3. **Memory.** Resizing a large photo for the first time takes about 100–300 MB of memory for a moment.
   - Give the server at least **1 GB RAM**; 2 GB is comfortable.
   - On very small servers, resizes can fail or be slow the first time a photo is asked for.
4. **A folder that survives restarts.** Every resized photo is saved in `apps/web/.next/cache/images` and reused for a
   year.
   - On hosts that wipe the disk on every deploy or restart (some container and "serverless" hosts), every photo is
     resized again on the first visit after a restart, which is slow for that visitor.
   - Keep this folder on a **persistent disk or volume**, or put a CDN in front (point 6).
   - Vercel handles this for you.
5. **Cache headers.** Browsers and CDNs can only keep files if the server says they may.

   | Files | Header to send | Who sets it |
   |---|---|---|
   | `/_next/static/...` | `Cache-Control: public, max-age=31536000, immutable` | Already sent by Next.js. These file names change on every build, so they never need clearing. |
   | `/_next/image?...` (resized photos) | `Cache-Control: public, max-age=31536000, must-revalidate` | Sent by Next.js (set in `next.config.ts`, `minimumCacheTTL`). |
   | Everything else in `public/` (`/optimized/...`, `/images/...`, logos, videos) | `Cache-Control: public, max-age=31536000` | **Must be set by the hosting.** Next.js sends `max-age=0` for these, and our rules don't allow changing it in code (`next.config` may only hold image settings). |

   For the last row, set it on the host, the web server (nginx: `location ~* \.(jpg|jpeg|png|webp|avif|svg|mp4|woff2)$ { add_header Cache-Control "public, max-age=31536000"; }`) or the CDN (point 6).

   Because files are kept for a year, **give a replaced photo a new file name** (or a new folder) rather than saving
   over the old one. Otherwise returning visitors may keep seeing the old photo.
6. **A CDN in front (recommended), for example Cloudflare.** A CDN keeps copies of the photos in data centres close to
   visitors, so they download much faster in India and abroad, and the server resizes each photo only once.
   1. Add the domain to Cloudflare (free plan is fine). Change the domain's name servers to the two Cloudflare gives
      you, at the company where the domain is registered.
   2. SSL/TLS: set to **Full (strict)**.
   3. Caching → Cache Rules: create a rule for URI path starting with `/_next/image`, `/_next/static`, `/optimized/`,
      `/images/` or `/videos/`. Set it to "Eligible for cache", Edge TTL "Use cache-control header if present"
      (fallback 1 year), Browser TTL "Respect origin" (or 1 year).
   4. Do **not** cache HTML pages at first. Leave everything else on default.
   5. Do not turn on Cloudflare "Polish" or "Mirage". Next.js already makes the photos, and a second recompression
      can soften them.
   6. After a deploy that replaces photos under the same names, use Caching → Purge Cache → Custom purge for those
      URLs (or simply rename the photos).

   No account was set up as part of this work.
