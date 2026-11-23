// The detail panel on each "One country, four seasons" card on the Japan page (SeasonCards.tsx). Owner-editable.
//
// Not here, on purpose: the months shown and the temperatures. They come from the Japan config (seasons[].months and
// bestTimeByMonth, data/destinations/japan.ts), so the panel always agrees with "Best time to visit": the weather line
// reads "Highs <lowest>–<highest>°C" over the months listed below (Tokyo mean daily highs).
//
// Space is tight (a card is about 165px wide): keep `feel` to a word or two and each highlight under about 40
// characters (two lines on the card). The card shows as many highlights, in order, as fit without cutting text:
// up to 3 on desktop and up to 2 on phones. Put the most important one first.
export type SeasonDetail = {
  /** Month keys as in bestTimeByMonth, for the temperature range. */
  months: string[];
  /** Follows the temperatures on the weather line. */
  feel: string;
  highlights: string[];
};

export const JAPAN_SEASONS: Record<string, SeasonDetail> = {
  Spring: {
    months: ['Mar', 'Apr', 'May'],
    feel: 'mild',
    highlights: ['Cherry blossom, late Mar – early Apr', 'Hanami picnics in parks and by rivers', 'Golden Week is busy: book early'],
  },
  Summer: {
    months: ['Jun', 'Jul', 'Aug'],
    feel: 'humid',
    highlights: ['Fireworks and summer matsuri', 'Mount Fuji climbing, Jul – early Sep', 'Green hills and hot-spring towns'],
  },
  Autumn: {
    months: ['Oct', 'Nov'],
    feel: 'cooler',
    highlights: ['Maple leaves in Kyoto, Nikko and Hakone', 'Clear views of Mount Fuji', 'Chestnuts, mushrooms and seafood'],
  },
  Winter: {
    months: ['Dec', 'Jan', 'Feb'],
    feel: 'dry',
    highlights: ['Snowy villages, onsen and Hokkaido skiing', 'Winter illuminations in the cities', 'Fewer crowds, clearest Fuji views'],
  },
};
