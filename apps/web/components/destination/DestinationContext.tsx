'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { DestinationConfig, ImageKey, ImageMeta, MapData, Package } from '@/data/destinations/types';

export type ClientDestination = {
  config: DestinationConfig;
  packages: Package[];
  images: Record<string, ImageMeta>;
  map: MapData;
};

type Ctx = ClientDestination & { img: (key: ImageKey) => ImageMeta };

const DestinationCtx = createContext<Ctx | null>(null);

/** The destination this page shows: its config, packages, photos and map (server data, passed down once). */
export function DestinationProvider({ value, children }: { value: ClientDestination; children: ReactNode }) {
  const ctx = useMemo<Ctx>(() => ({ ...value, img: (key) => value.images[key]! }), [value]);
  return <DestinationCtx.Provider value={ctx}>{children}</DestinationCtx.Provider>;
}

/** The destination, or null outside a destination page (the wishlist page reuses the quote form). */
export const useDestOptional = () => useContext(DestinationCtx);

export const useDest = () => {
  const c = useContext(DestinationCtx);
  if (!c) throw new Error('useDest outside DestinationProvider');
  return c;
};
