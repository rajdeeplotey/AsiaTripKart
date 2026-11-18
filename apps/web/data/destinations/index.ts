// Every destination with a page, in menu order. To add one: create data/destinations/<slug>.ts (a DestinationConfig),
// its photos (scripts/destination-images.mjs → data/destinations/<slug>/images.json) and map
// (scripts/generate-destination-maps.mjs → data/destinations/<slug>/map.json), then list it here and in lib/destinations.ts.
import { thailand } from './thailand';
import { vietnam } from './vietnam';
import { dubai } from './dubai';
import type { DestinationConfig } from './types';

export const DESTINATIONS: DestinationConfig[] = [thailand, vietnam, dubai];
