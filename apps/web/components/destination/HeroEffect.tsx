'use client';

import type { DestinationConfig } from '@/data/destinations/types';

type Kind = NonNullable<NonNullable<DestinationConfig['accent']>['effect']>;

/** One subtle, decorative hero effect per destination (filled in with the first destinations that use one). */
export function HeroEffect({ kind }: { kind: Kind }) {
  void kind;
  return null;
}
