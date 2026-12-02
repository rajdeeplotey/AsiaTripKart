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
