import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    // 88: the offer pass photos (components/OffersThemedPassesView.tsx).
    qualities: [75, 80, 88, 90, 95],
    // deviceSizes / imageSizes stay at Next's defaults, which already include 640, 828 and 1080 (2x files for retina).
    // Preview photos are openly licensed Wikimedia Commons originals stored in public/images (credits at /credits),
    // until the Unsplash/Pexels → S3 → image CDN pipeline (backlog E9) lands.
  },
};

export default nextConfig;
