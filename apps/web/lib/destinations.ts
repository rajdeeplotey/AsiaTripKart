// Server-side registry: a destination's config, packages, photos and map, by slug. The pages pass the result to the
// client components through DestinationProvider (components/destination/DestinationContext.tsx).
import THAILAND_IMAGES from '@/data/thailand/images.json';
import THAILAND_MAP from '@/data/thailand/map.json';
import VIETNAM_IMAGES from '@/data/destinations/vietnam/images.json';
import VIETNAM_MAP from '@/data/destinations/vietnam/map.json';
import DUBAI_IMAGES from '@/data/destinations/dubai/images.json';
import DUBAI_MAP from '@/data/destinations/dubai/map.json';
import { PACKAGES as THAILAND_PACKAGES } from '@/data/thailand/packages';
import { DESTINATIONS } from '@/data/destinations';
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
};

const cache = new Map<string, DestinationData>();

export function getDestination(slug: string): DestinationData | undefined {
  const hit = cache.get(slug);
  if (hit) return hit;
  const config = DESTINATIONS.find((d) => d.slug === slug);
  const assets = ASSETS[slug];
  if (!config || !assets) return undefined;
  const packages =
    slug === 'thailand'
      ? THAILAND_PACKAGES.map((p) => ({ ...p, destination: 'thailand' }))
      : cataloguePackages(config.catalogCountry, slug).map((p) => (config.packagePhotos?.[p.slug] ? { ...p, images: config.packagePhotos[p.slug]! } : p));
  const images = { ...assets.images, ...sitePhotos(packages.flatMap((p) => p.images.filter((k) => k.startsWith('site:')).map((k) => k.slice(5)))) };
  const data = { config, packages, images, map: assets.map };
  cache.set(slug, data);
  return data;
}

export const DESTINATION_SLUGS = DESTINATIONS.map((d) => d.slug).filter((s) => ASSETS[s]);
