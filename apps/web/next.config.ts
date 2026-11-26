import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // WebP only (owner's decision): Next encodes AVIF at quality × 50/80 (q=90 → AVIF 56), which kept only 77–79% of the
    // hero photos' fine detail at any quality, against 98–99% for WebP (measured on the Vietnam slide).
    formats: ['image/webp'],
    // 88: the offer pass photos (components/OffersThemedPassesView.tsx). 92: the homepage hero photos.
    qualities: [75, 80, 88, 90, 92, 95],
    // Next's defaults plus 2560, so a 1920px-wide screen at 125% scaling (2400 device px) gets a 2560 file, not 3840.
    // imageSizes stay at Next's defaults; deviceSizes already include 640, 828 and 1080 (2x files for retina).
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2560, 3840],
    // Preview photos are openly licensed Wikimedia Commons originals stored in public/images (credits at /credits),
    // until the Unsplash/Pexels → S3 → image CDN pipeline (backlog E9) lands.
  },
};

export default nextConfig;
