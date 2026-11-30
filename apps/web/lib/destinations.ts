// Server-side registry: a destination's config, packages, photos and map, by slug. The pages pass the result to the
// client components through DestinationProvider (components/destination/DestinationContext.tsx).
import THAILAND_IMAGES from '@/data/thailand/images.json';
import THAILAND_MAP from '@/data/thailand/map.json';
import VIETNAM_IMAGES from '@/data/destinations/vietnam/images.json';
import VIETNAM_MAP from '@/data/destinations/vietnam/map.json';
import DUBAI_IMAGES from '@/data/destinations/dubai/images.json';
import DUBAI_MAP from '@/data/destinations/dubai/map.json';
import BALI_IMAGES from '@/data/destinations/bali/images.json';
import BALI_MAP from '@/data/destinations/bali/map.json';
import MALDIVES_IMAGES from '@/data/destinations/maldives/images.json';
import MALDIVES_MAP from '@/data/destinations/maldives/map.json';
import UZBEKISTAN_IMAGES from '@/data/destinations/uzbekistan/images.json';
import UZBEKISTAN_MAP from '@/data/destinations/uzbekistan/map.json';
import SRI_LANKA_IMAGES from '@/data/destinations/sri-lanka/images.json';
import SRI_LANKA_MAP from '@/data/destinations/sri-lanka/map.json';
import JAPAN_IMAGES from '@/data/destinations/japan/images.json';
import JAPAN_MAP from '@/data/destinations/japan/map.json';
import NEPAL_IMAGES from '@/data/destinations/nepal/images.json';
import NEPAL_MAP from '@/data/destinations/nepal/map.json';
import BHUTAN_IMAGES from '@/data/destinations/bhutan/images.json';
import BHUTAN_MAP from '@/data/destinations/bhutan/map.json';
import SINGAPORE_IMAGES from '@/data/destinations/singapore/images.json';
import SINGAPORE_MAP from '@/data/destinations/singapore/map.json';
import MALAYSIA_IMAGES from '@/data/destinations/malaysia/images.json';
import MALAYSIA_MAP from '@/data/destinations/malaysia/map.json';
import SOUTH_KOREA_IMAGES from '@/data/destinations/south-korea/images.json';
import SOUTH_KOREA_MAP from '@/data/destinations/south-korea/map.json';
import KASHMIR_IMAGES from '@/data/destinations/kashmir/images.json';
import KASHMIR_MAP from '@/data/destinations/kashmir/map.json';
import CAMBODIA_IMAGES from '@/data/destinations/cambodia/images.json';
import CAMBODIA_MAP from '@/data/destinations/cambodia/map.json';
import GEORGIA_IMAGES from '@/data/destinations/georgia/images.json';
import GEORGIA_MAP from '@/data/destinations/georgia/map.json';
import JORDAN_IMAGES from '@/data/destinations/jordan/images.json';
import JORDAN_MAP from '@/data/destinations/jordan/map.json';
import TURKEY_IMAGES from '@/data/destinations/turkey/images.json';
import TURKEY_MAP from '@/data/destinations/turkey/map.json';
import KERALA_IMAGES from '@/data/destinations/kerala/images.json';
import KERALA_MAP from '@/data/destinations/kerala/map.json';
import KAZAKHSTAN_IMAGES from '@/data/destinations/kazakhstan/images.json';
import KAZAKHSTAN_MAP from '@/data/destinations/kazakhstan/map.json';
import { PACKAGES as THAILAND_PACKAGES } from '@/data/thailand/packages';
import { DESTINATIONS } from '@/data/destinations';
import COVERS from '@/data/destinations/covers.json';
import { TRIP_COVERS } from '@/data/destinations/trip-covers';
import { heroLayoutOf } from '@/data/destinations/hero-layout';
import type { DestinationConfig, ImageMeta, MapData, Package } from '@/data/destinations/types';
import { cataloguePackages, sitePhotos } from './destination-packages';

export type DestinationData = {
  config: DestinationConfig;
  packages: Package[];
  images: Record<string, ImageMeta>;
  map: MapData;
};

/** Photos and map outline per destination (generated files). */
const ASSETS: Record<string, { images: Record<string, ImageMeta>; map: MapData }> = {
  thailand: { images: THAILAND_IMAGES as Record<string, ImageMeta>, map: THAILAND_MAP as MapData },
  vietnam: { images: VIETNAM_IMAGES as Record<string, ImageMeta>, map: VIETNAM_MAP as MapData },
  dubai: { images: DUBAI_IMAGES as Record<string, ImageMeta>, map: DUBAI_MAP as MapData },
  bali: { images: BALI_IMAGES as Record<string, ImageMeta>, map: BALI_MAP as MapData },
  maldives: { images: MALDIVES_IMAGES as Record<string, ImageMeta>, map: MALDIVES_MAP as MapData },
  uzbekistan: { images: UZBEKISTAN_IMAGES as Record<string, ImageMeta>, map: UZBEKISTAN_MAP as MapData },
  'sri-lanka': { images: SRI_LANKA_IMAGES as Record<string, ImageMeta>, map: SRI_LANKA_MAP as MapData },
  japan: { images: JAPAN_IMAGES as Record<string, ImageMeta>, map: JAPAN_MAP as MapData },
  nepal: { images: NEPAL_IMAGES as Record<string, ImageMeta>, map: NEPAL_MAP as MapData },
  bhutan: { images: BHUTAN_IMAGES as Record<string, ImageMeta>, map: BHUTAN_MAP as MapData },
  singapore: { images: SINGAPORE_IMAGES as Record<string, ImageMeta>, map: SINGAPORE_MAP as MapData },
  malaysia: { images: MALAYSIA_IMAGES as Record<string, ImageMeta>, map: MALAYSIA_MAP as MapData },
  'south-korea': { images: SOUTH_KOREA_IMAGES as Record<string, ImageMeta>, map: SOUTH_KOREA_MAP as MapData },
  kashmir: { images: KASHMIR_IMAGES as Record<string, ImageMeta>, map: KASHMIR_MAP as MapData },
  cambodia: { images: CAMBODIA_IMAGES as Record<string, ImageMeta>, map: CAMBODIA_MAP as MapData },
  georgia: { images: GEORGIA_IMAGES as Record<string, ImageMeta>, map: GEORGIA_MAP as MapData },
  jordan: { images: JORDAN_IMAGES as Record<string, ImageMeta>, map: JORDAN_MAP as MapData },
  turkey: { images: TURKEY_IMAGES as Record<string, ImageMeta>, map: TURKEY_MAP as MapData },
  kerala: { images: KERALA_IMAGES as Record<string, ImageMeta>, map: KERALA_MAP as MapData },
  kazakhstan: { images: KAZAKHSTAN_IMAGES as Record<string, ImageMeta>, map: KAZAKHSTAN_MAP as MapData },
};

const cache = new Map<string, DestinationData>();

export function getDestination(slug: string): DestinationData | undefined {
  const hit = cache.get(slug);
  if (hit) return hit;
  const config = DESTINATIONS.find((d) => d.slug === slug);
  const assets = ASSETS[slug];
  if (!config || !assets) return undefined;
  const packages = (
    slug === 'thailand'
      ? THAILAND_PACKAGES.map((p) => ({ ...p, destination: 'thailand' }))
      : cataloguePackages(config.catalogCountry, slug).map((p) => (config.packagePhotos?.[p.slug] ? { ...p, images: config.packagePhotos[p.slug]! } : p))
  ).map((p) => ({ ...p, ...TRIP_COVERS[p.slug] })); // each trip's cover photo and focus (data/destinations/trip-covers.ts)
  // The owner's cover photo (scripts/destination-covers.mjs), when the destination has one, is its hero.
  const cover = (COVERS as Record<string, Record<string, ImageMeta>>)[slug];
  const images = { ...assets.images, ...cover, ...sitePhotos(packages.flatMap((p) => p.images.filter((k) => k.startsWith('site:')).map((k) => k.slice(5)))) };
  const slides = cover ? Object.keys(cover).filter((k) => k.startsWith('cover-')) : [];
  // A destination may have extra slides (cover-2, …) without a cover of its own: its hero photo stays and leads them.
  const hero = cover?.cover ? { image: 'cover' } : config.hero;
  const withCover = { ...config, hero: { ...hero, ...(slides.length ? { slides } : {}) }, heroLayout: heroLayoutOf(slug) };
  const data = { config: withCover, packages, images, map: assets.map };
  cache.set(slug, data);
  return data;
}

export const DESTINATION_SLUGS = DESTINATIONS.map((d) => d.slug).filter((s) => ASSETS[s]);
