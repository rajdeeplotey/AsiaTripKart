// Every destination with a page, in menu order. To add one: create data/destinations/<slug>.ts (a DestinationConfig),
// its photos (scripts/destination-images.mjs → data/destinations/<slug>/images.json) and map
// (scripts/generate-destination-maps.mjs → data/destinations/<slug>/map.json), then list it here and in lib/destinations.ts.
import { thailand } from './thailand';
import { vietnam } from './vietnam';
import { dubai } from './dubai';
import { bali } from './bali';
import { maldives } from './maldives';
import { uzbekistan } from './uzbekistan';
import { sriLanka } from './sri-lanka';
import { japan } from './japan';
import { nepal } from './nepal';
import { bhutan } from './bhutan';
import { singapore } from './singapore';
import { malaysia } from './malaysia';
import { southKorea } from './south-korea';
import { kashmir } from './kashmir';
import { cambodia } from './cambodia';
import { georgia } from './georgia';
import { jordan } from './jordan';
import { turkey } from './turkey';
import { kerala } from './kerala';
import { kazakhstan } from './kazakhstan';
import type { DestinationConfig } from './types';

export const DESTINATIONS: DestinationConfig[] = [thailand, vietnam, dubai, bali, maldives, uzbekistan, sriLanka, japan, nepal, bhutan, singapore, malaysia, southKorea, kashmir, cambodia, georgia, jordan, turkey, kerala, kazakhstan];
