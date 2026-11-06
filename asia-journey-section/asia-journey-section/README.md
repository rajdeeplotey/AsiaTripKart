# "Where will Asia take you next?": real satellite map journey (v7.2)

A short scroll-scrubbed section (about 4.6 screens of scrolling) that sits **above "Offers For You"**.

1. **Opening.** A dark, cinematic start. On the left:
   - a "Departing New Delhi · DEL" tag
   - a bold headline (Poppins 700, orange gradient on "take you next?")
   - a one-line promise
   - destination photo bubbles and "Trips from ₹…"
   - a "Scroll to take off" cue

   As you scroll, the text lifts away, the shade clears and the map settles in.
2. **Take-off.** All six flights leave New Delhi (DEL) together, moments apart like a departures wave, and draw smoothly to Dubai, Maldives, Thailand, Vietnam, Bali and Japan. Movement is eased: slow take-off, cruise, gentle landing.
3. **One by one.** Each destination then gets its turn:
   - its route glows while the others stay as a quiet network
   - desktop: a destination card slides in on the left (photo, n/6, price, name, tagline, popular places), with a dotted line drawn to its pin
   - phones: a postcard photo with the price pops out of the pin instead
   - the info strip shows popular places, flight time, visa, best months, time vs IST, the price and Explore
4. **Ending.** "Best to visit this month" chips, then "See this week's offers", which scrolls to `#offers`.

## What's new in v7 (livelier middle)
- **Spotlight:** during the one-by-one tour the map dims around the active destination, so the eye goes straight to it.
- **Destination colour glow:** each place lights up in its own colour: Dubai gold, Maldives turquoise, Thailand yellow, Vietnam green, Bali pink, Japan blossom.
- **Moving route:** small lights keep flowing along the active route, so the map never looks frozen.
- **Desktop:** one dark glass card on the left now holds all the info (photo, places, flight, visa, best months, price, Explore). The bottom strip is phones only.
- **Phones:** the bottom sheet is dark too, matching the map.

## The map
- **Day (light mode):** NASA Blue Marble satellite imagery, toned down to a muted slate grey so the orange flight routes stand out.
- **Night (dark mode):** NASA Black Marble city lights.
- **Clouds:** real cloud cover that drifts slowly as you scroll.
- **Country borders:** Natural Earth 1:10m, **India point of view**, so Jammu & Kashmir and Ladakh follow India's official boundary.
- **No country names** on the map, so it stays clean (positions are still in `data/asiaRealMap.ts` if you want them back).
- **Phones:** the map fills the screen and glides to each flight.

All sources are public domain (NASA, Natural Earth).

## Install
1. Copy these files:
   - `components/AsiaJourney.tsx` and `components/asia-journey.css`
   - `data/asiaRealMap.ts` and `data/journey.ts`
   - `public/images/asia-real-day.webp`, `asia-real-night.webp`, `asia-clouds.webp` and `deals/*`
2. Install framer-motion: `npm i framer-motion`. The headline uses Poppins 700. Load it, or set `--aj-sans` to your site font.
3. In `app/page.tsx`, place `<AsiaJourney offersHref="#offers" />` directly above `<div id="offers">…</div>`.
4. **Fixed header:** if your site header is fixed or sticky, tell the section its height so the map sits below it:
   `.aj { --aj-header: 72px; }` (use your header's real height). The section measures the space left and fits every route, pin and postcard inside it.
5. The component is a client component (`'use client'`). Visitors with "reduce motion" switched on get a static version.

## Editing
- **Destinations, prices, months, links:** edit `data/journey.ts`. The home airport is `ORIGIN` (New Delhi, DEL).
- ⚠ **Flight times, visas and prices are examples.** Verify them before launch.
- **Re-render the map:** run `python3 scripts/make-real-map.py <textures dir> <natural-earth geojson dir>`.
  - Textures: `earth-blue-marble.jpg`, `earth-night.jpg`, `clouds.png` (NASA).
  - Borders: `ne_10m_admin_0_countries_ind.geojson` from Natural Earth.
  - The script also writes `data/asiaRealMap.ts` (projection and label positions).
