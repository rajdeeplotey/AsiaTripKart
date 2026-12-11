import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // staleTimes.dynamic: a page made per visit (Trips, Account) that this browser has just opened is kept, in this tab's
  // memory only, for 2 minutes, so going back to it from the phone task bar is instant (the same as the full site,
  // where a return took 0.9s on a phone without it). Nothing is cached on a server or shared.
  experimental: { staleTimes: { dynamic: 120 } },
  images: {
    // WebP only (owner's decision): Next encodes AVIF at quality × 50/80 (q=90 → AVIF 56), which kept only 77–79% of the
    // hero photos' fine detail at any quality, against 98–99% for WebP (measured on the Vietnam slide).
    formats: ['image/webp'],
    // 88: the offer pass photos (components/OffersThemedPassesView.tsx). 92: the homepage hero photos.
    qualities: [75, 80, 88, 90, 92, 95],
    // (Re-checked Dec 2026 for the image speed work: AVIF still kept only 76–81% of the covers' fine detail at q90–92,
    // against 85–98% for WebP, so WebP stays: no visible loss is the rule. AVIF would be about a third of the bytes.)
    // Next's defaults plus 1280, 1440 and 1680 (the common laptop widths: a 1440px screen now gets a 1440 file, not a
    // 1920 one, still one file pixel per screen pixel) and 2560, so a 1920px-wide screen at 125% scaling (2400 device
    // px) gets a 2560 file, not 3840. imageSizes stay at Next's defaults (16–384: logos, avatars, small cards); the
    // deviceSizes include 640, 828 and 1080 (2x files for retina cards and phone screens).
    // 2160 and 2880: the homepage hero on phones (drawn about 2100–2800 device px wide, its full height in a tall screen)
    // and on 1440px retina laptops (2880), which would otherwise jump to a 3840 file, about twice the bytes.
    deviceSizes: [640, 750, 828, 1080, 1200, 1280, 1440, 1680, 1920, 2048, 2160, 2560, 2880, 3840],
    // Resized copies are kept (in .next/cache/images) and sent with "Cache-Control: public, max-age=31536000": a year.
    // So a photo replaced under the same name can stay old in browsers for up to a year: give a new photo a new name.
    minimumCacheTTL: 31536000,
    // Preview photos are openly licensed Wikimedia Commons originals stored in public/images (credits at /credits),
    // until the Unsplash/Pexels → S3 → image CDN pipeline (backlog E9) lands.
  },
};

export default nextConfig;
