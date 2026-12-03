// Types shared by every destination page (listing + trip pages). One destination = one DestinationConfig
// (data/destinations/<slug>.ts) plus its packages, photos (images.json) and map outline (map.json).

/** Key of a photo in the destination's images.json (made by scripts/destination-images.mjs; Thailand's by
 *  scripts/thailand-images.mjs). */
export type ImageKey = string;

/** A cover photo's focus (CSS object-position): `desktop`, and `phone` below 760px (falls back to desktop). */
export type CoverPosition = { desktop: string; phone?: string };

/** A place packages stay in. Its position on the map comes from the destination's map.json. */
export type City = string;

/** One photo: what next/image needs plus its caption and credit. */
export type ImageMeta = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  blurDataURL?: string;
  /** Centre of the subject as fractions of the photo; photos are positioned around it when cropped. */
  focal?: { fx: number; fy: number };
  /** The object-position on phones, when it differs (the owner's covers keep their subject in view there). */
  focalSm?: { fx: number; fy: number };
  /**
   * Hero fit: 'cover' (default) fills the hero and crops; 'whole' shows the whole picture, anchored right, on bg;
   * 'poster' shows the picture from `top` (a fraction of its height) down to its bottom edge, never cropping that part:
   * the hero takes that part's shape (within its usual minimum and 86svh) and any spare width is filled with bg.
   */
  fit?: 'cover' | 'whole' | 'poster';
  /** fit 'poster': where the shown part starts, as a fraction of the picture's height (what is above stays hidden). */
  top?: number;
  /** fit 'poster', full: the whole picture edge to edge at the page's full width, the cover taking the picture's own
   *  shape (cut at the bottom only on a short window), the breadcrumb on the picture and the hero column along its
   *  bottom edge (phones: the picture alone, the column in a block under it). Dubai, Thailand. */
  full?: boolean;
  /** fit 'poster', full: a destination's own values for that cover (each one defaults to Dubai's).
   *  bg: the cover's colour while the picture loads; cut: on desktop and tablet the cover is never taller than the
   *  window less the header and this many px (Dubai: 40); tip: when that cuts the picture, its subject's top (y, a
   *  share of the picture's height) sits gap px below the cover's top, only spare sky goes at the top and the rest
   *  comes off the bottom (Dubai: the picture's top edge is kept); colBottom: the column's bottom edge in px above the
   *  cover's bottom edge (Dubai: 50, the facts strip's 32px overlap plus 18px);
   *  shade / shadeFrom / shadeHeight: the soft bottom shade's colours (foot, top) and height as a share of the cover
   *  (Dubai: dark blue, .38); block: background of the phones' block under the picture; accent: the colour of
   *  "& trips" in the tagline; lightButtons: both hero buttons as white pills with dark text; tagShade: strength of the
   *  patch behind the tagline (0 = none); tagPad: how far it reaches above and below the line, in px (Dubai: 8);
   *  tagRgb: the patch's colour as "r g b" (Dubai: dark blue 4 40 90); pos: instead of tip, a fixed object-position
   *  for the picture when the window cuts it (Thailand: '50% 46%'); quality: next/image quality for the picture
   *  (Dubai: 90); tagShadow: the tagline's text-shadow (Dubai: 0 2px 14px rgb(4 40 90 / .75)); colCenter:
   *  instead of colBottom, the column's vertical centre as a share of the cover's height (desktop and tablet), with no
   *  bottom shade and a soft ellipse behind the column (Thailand: 0.5); firstScreen: the first screen ends exactly at the
   *  facts strip's bottom edge (desktop and tablet; listing.module.css .firstScreen); fillScreen (with firstScreen):
   *  that block is exactly the window less the header, the cover filling all the strip leaves (Vietnam); whole: the cover is the
   *  photo's own shape at full width with no height cap, so the whole photo shows (Vietnam); colBottomShare: the
   *  column's bottom edge at this share of the cover's height above its bottom; colWidth / colGap: the column's max
   *  width and row gap in px; glow: one soft ellipse behind the column (its radial-gradient, and how far it reaches
   *  beyond the column as a CSS inset); title: the tagline is the page's visible H1 ("<Name> tours & trips <year>",
   *  one line on desktop); alignLeftSm: the phones' block under the photo is left aligned; leftCol (Bali): instead of
   *  the centred column, one left-aligned column (the region label, the H1 on two lines "<Name> <em>tours & trips</em>"
   *  / year, the intro, the search bar and both buttons): from 1440px wide on the photo's bright sky in dark text with
   *  no shade, 32px from the page's left edge, its top at `top` (a share of the cover's height), at most `width` px
   *  wide; narrower, in the primary block under the photo, as on phones (listing.module.css .heroPosterLeft);
   *  layer (Vietnam): one flat colour over the whole photo, desktop and tablet only (phones: nothing on the photo);
   *  caption: the photo's caption at the cover's bottom right, desktop and tablet only; centreCol (Vietnam): the column
   *  centred, its top at `top` (a share of the cover's height), at most `width` px wide, text centred: the region label,
   *  the H1 as the name on its own large line and "tours & trips <year>" under it, the intro, the search bar and both
   *  buttons (desktop and tablet; phones keep the block under the photo with the title on one line, search and buttons). */
  poster?: {
    leftCol?: {
      top: number; width: number;
      /** Bali: from 1440px the column and breadcrumb 32px from the page's left edge. */ pageEdge?: boolean;
      /** Below this width (from 760px), the column in the primary block under the whole photo, as on phones (Bali 1280,
       *  Maldives 1200: there the column would cross the temple / the island). */ stack?: 1280 | 1200;
      /** Maldives: 1200–1439px, the column 400px wide (at 1366 the search bar would touch the beach umbrellas). */ narrow?: boolean;
      /** Maldives: the H1 as the name on its own large line, then "tours & trips <year>". */ split?: boolean;
      /** Colours of the label, title, accent words, intro and breadcrumb on the photo (desktop and tablet). */
      colors?: { kicker?: string; title?: string; accent?: string; text?: string; crumbs?: string };
      /** Accent words upright (Bali: italic). */ upright?: boolean;
      /** Title weight (Bali: 700). */ titleWeight?: number;
      /** Intro's max width (Bali: 44ch). */ textWidth?: string;
    };
    /** Maldives: the cover about one screen tall (height, a CSS length) with the photo at pos (an object-position). */
    screen?: { height: string; pos: string };
    /** Singapore: the whole photo at its own shape with nothing on it but the breadcrumb and the caption; under it a band
     *  (primaryDark → primary) with the H1 on one line, the search bar and the two buttons in one row. Phones: the photo
     *  cropped to 58vw high at posSm (an object-position), the band with the title, intro, search bar and buttons.
     *  light (Cambodia): the band on the page background (no fill), the title in the main text with "tours & trips" in
     *  the primary, the search button and "View all journeys" in the primary, the row on one line down to 1200px;
     *  phones keep the primary block and add the region label. hSm: the phones' photo height (CSS length; 58vw). */
    band?: { posSm: string; light?: boolean; hSm?: string };
    /** Malaysia: the whole photo at its own shape with nothing on it but the breadcrumb and the caption; a white card
     *  across its bottom edge (78px over the photo, inside the container) with the region label, the H1 on one line and
     *  the intro on the left, the search bar and the two buttons on the right; the facts strip 18px below the card.
     *  Phones: the photo cropped to 58vw high at posSm, then the card's content in a primary block. */
    card?: { posSm: string };
    /** Sri Lanka: with firstScreen, the one-screen cover with nothing on the photo but the breadcrumb; a frosted white
     *  bar near its bottom (52px clear of the facts strip) with the H1 on one line, the search bar and the two buttons
     *  in one row, the caption just above it. Phones: the photo at most 62vw high (posSm), then the bar's content (region
     *  label, title, intro, search bar, buttons) in a primary block. */
    frost?: { posSm: string };
    /** Bhutan: nothing on the photo but the breadcrumb, the caption and one centred column (at most `width` px), its
     *  bottom edge at `bottom` (a share of the cover's height) above the cover's bottom and at least 18px clear of the
     *  facts strip: the H1 on one line ("<Name> <em>tours & trips</em> <year>", white, the accent words in the accent,
     *  at `titleSize`, a CSS length), the search bar and the two buttons ("View all journeys" in the primary, the other a
     *  white pill), 12px apart. No shade, no text shadow. The region label and the intro show on phones only, where the
     *  column is a left-aligned primary block under the photo. */
    low?: {
      width: number; bottom: number; titleSize: string;
      /** Kerala: on desktop the name is visually hidden and the visible tagline is "Tours <em>& trips</em> <year>";
       *  phones show "<Name> tours & trips <year>" with "tours & trips" in the accent. */
      tagline?: boolean;
      /** Kerala: the highest the column's bottom edge may sit (a CSS length, % of the cover's height allowed), so on a
       *  short window it moves down (never closer than 18px to the facts strip) to keep clear of the cover word. */
      maxBottom?: string;
      /** The search bar's height on desktop, px (50 when left out). */
      searchH?: number;
      /** false (Kashmir): no search bar and no buttons in the hero, on desktop or phones. */
      actions?: false;
      /** Kashmir: the H1 is screen-reader-only on desktop (the cover word names the page) and the visible title of the
       *  phones' block, which then holds only the title and the intro (no region label). */
      hideTitle?: boolean;
      /** Phones: the photo's height (a CSS length; its own shape when left out) and object-position. */
      hSm?: string; posSm?: string;
      /** South Korea: the phones' visible title all in white ("tours & trips" not in the accent). */
      plainTitleSm?: boolean;
      /** Uzbekistan: the accent words of the phones' visible title in this colour (the accent when left out), where the
       *  accent is too dark on the block. */
      accentSm?: string;
      /** Vietnam: on desktop and tablet the H1 is one centred group in the photo's sky, `top` (a share of the cover's
       *  height) below the cover's top, all in `ink`: the name in capitals (Cormorant Garamond 700), "tours & trips
       *  <year>" in the site's sans under it, then a short rule. Phones: the H1 in the block under the photo, Cormorant
       *  Garamond 700, 34px, "tours & trips" in the accent. */
      sky?: {
        ink: string; top: string;
        /** Bali: a vertical shift of the group by a share of its own height (translateY), so `top: 50%` with `shift:
         *  -58%` centres it a little above the middle; the name's face ('philosopher': Philosopher 700, the page's former
         *  heading face; Cormorant Garamond when left out) and size (a CSS length; Vietnam's clamp when left out); a fill
         *  inside the name's letters (a CSS gradient, with background-clip: text) and a mask over them (a CSS gradient:
         *  the letters' lower part melts into the photo); the short rule's colour (the ink when left out). */
        shift?: string; font?: 'philosopher'; size?: string; fill?: string; mask?: string; rule?: string;
      };
    };
    /** Kerala: a big word set in the photo's sky (real text, decoration only): `text` in Anton, centred, one line, its
     *  top `top` below the cover's top (a CSS length in vw, so it keeps its place on the top-anchored photo however
     *  tall the cover is), `size` high (a CSS length), filled with a deep blue that fades out
     *  towards its bottom; over it a second copy of the photo masked with `mask` (a PNG of the photo's shape, transparent
     *  where the photo shows sky), so the ridges pass in front of the letters. Phones: `topSm` / `sizeSm`. */
    word?: {
      /** mask: left out (Uzbekistan) when the word sits fully in the sky, so no masked copy of the photo is drawn. */
      text: string; mask?: string; top: string; size: string; topSm: string; sizeSm: string;
      /** The fill inside the letters (a CSS gradient; Kerala's deep blue fade when left out) and the letter-spacing
       *  (also the left padding that keeps the word optically centred; .05em when left out). */
      fill?: string; spacing?: string;
      /** Kashmir: a small line above everything, centred at the cover's top (3% of its height): "<accent words> <year>"
       *  in capitals, the site's sans, white (desktop and tablet only). */
      line?: boolean;
      /** Turkey: the word in the page's heading face (theme.headingFont) at this weight instead of Anton. */
      headingWeight?: number;
      /** The word's line-height (1 when left out). */
      lineHeight?: number;
      /** The small line's top (a share of the cover's height; 3% when left out) and the colour of its "&" (Turkey: the
       *  accent gold; white when left out). */
      lineTop?: string; lineAmp?: string;
      /** South Korea: the small line's colour (white when left out) and the word's word-spacing (normal when left out). */
      lineInk?: string; gap?: string;
    };
    /** The caption's colour (white when left out; Kashmir: dark ink, as it sits on snow). */
    captionInk?: string;
    /** South Korea: the breadcrumb on the photo in this colour, no shadow (white with a shadow when left out), as it
     *  sits on a pale sky. Desktop and tablet (phones show no breadcrumb on the photo). */
    crumbInk?: string;
    centreCol?: { top: number; width: number }; layer?: string; caption?: boolean; bg?: string; cut?: number; tip?: { y: number; gap: number }; pos?: string; quality?: number; tagShadow?: string; colCenter?: number; firstScreen?: boolean; fillScreen?: boolean; whole?: boolean; colBottomShare?: number; colWidth?: number; colGap?: number; glow?: { color: string; inset: string }; title?: boolean; alignLeftSm?: boolean; colBottom?: number; shade?: string; shadeFrom?: string; shadeHeight?: number; block?: string; accent?: string; lightButtons?: boolean; tagShade?: number; tagPad?: number; tagRgb?: string };
  /** Fill colour beside a 'whole' picture (sampled from the picture's own background). */
  bg?: string;
  credit: { photographer: string; profile: string | null; source: string; licence?: string };
};

/** Map outline + city positions, in viewBox units (scripts/generate-destination-maps.mjs). */
export type MapData = { width: number; height: number; path: string; cities: Record<string, { x: number; y: number }> };

/** Quick-access chips and the "Trip style" filter. */
export type TripStyle =
  | 'honeymoon' | 'family' | 'group' | 'customisable' | 'island-hopping' | 'budget' | 'luxury' | 'festival'
  | 'adventure' | 'wellness' | 'pilgrimage' | 'wildlife';

export type TripType = 'Group' | 'Private' | 'Customisable';
export type Tier = 'standard' | 'premium' | 'luxury';
export type RoomType = 'twin' | 'triple' | 'single';
export type Meal = 'Breakfast' | 'Lunch' | 'Dinner';

/** What the package price covers. Flights are a separate flag (Package.flightsIncluded): unless a package's data
 *  says they are included, the UI says "Flights: optional". */
export type InclusionKey = 'hotels' | 'sightseeing' | 'transfers' | 'meals' | 'visa' | 'tourManager';

/** Shown on cards only when present in the data. Never derived or invented. */
export type Badge = 'Most booked' | 'Best seller' | 'Honeymoon pick' | 'New' | 'Trending';

export type Sight = { name: string; description: string; image?: ImageKey };

export type ItineraryDay = {
  day: number;
  /** Short title for the day timeline, e.g. "Arrive Bangkok". */
  title: string;
  /** Where the day is spent (the pin). The hotel shown for the day is this city's hotel in the chosen tier. */
  location: City;
  description: string;
  transfer?: string;
  sightseeing: Sight[];
  meals: Meal[];
  note?: string;
  /** false on the departure day (no hotel that night). */
  overnight?: boolean;
};

export type Hotel = { city: City; name: string; stars: 3 | 4 | 5; nights: number };

/** Per-person prices in INR for one hotel tier. */
export type TierPrices = { twin: number; triple?: number; single?: number; childWithBed?: number; childNoBed?: number };

export type Departures =
  | { kind: 'daily' }
  /** Fixed departure dates (YYYY-MM-DD); `prices` overrides the twin-sharing price of the default tier for a date. */
  | { kind: 'fixed'; dates: string[]; prices?: Record<string, number> };

export type InfoSection = { title: string; items: string[] };

/**
 * A trip. Thailand's packages fill every field. Packages from the site-wide catalogue (lib/content.ts) carry less:
 * fields marked optional are then missing, and every section or line that needs one is hidden, never filled in.
 */
export type Package = {
  slug: string;
  title: string;
  /** Destination slug (/destinations/<destination>/<slug>). Thailand's data leaves it out: it defaults to thailand. */
  destination?: string;
  /** How many words at the end of the title are set in the italic accent on the detail hero. */
  accentWords: number;
  /** Kicker on the detail hero, e.g. "Honeymoon · Island hopping". */
  category: string;
  styles: TripStyle[];
  tripType?: TripType;
  groupSize?: string;
  nights: number;
  days: number;
  cities: { name: City; nights: number }[];
  /** 1–2 lines for cards. */
  description?: string;
  /** 2-line intro under the detail H1. */
  intro?: string;
  /** "What makes this trip special". Place names in [[double brackets]] open an info popover. */
  overview?: string;
  highlights: { icon: 'boat' | 'temple' | 'villa' | 'food' | 'elephant' | 'beach' | 'city' | 'festival' | 'sunset' | 'shopping'; text: string }[];
  images: ImageKey[];
  /** The trip's cover (trip page hero and booking summary strip). Chosen in this order: the owner's photo
   *  public/trip covers/<slug>.jpg|.jpeg|.png|.webp (lib/trip-cover-files.ts), else this field, else images[0]. Either one
   *  of the trip's own photos (an image key; its alt text from the photo data) or a file in public/ written as on disk
   *  (spaces allowed; encoded in code) with its alt text. Set per trip in data/destinations/trip-covers.ts. images[0]
   *  stays first in the gallery. */
  coverImage?: ImageKey | { src: string; alt: string };
  /** Focus of the cover (CSS object-position): `desktop`, and `phone` below 760px (falls back to desktop). */
  coverPosition?: CoverPosition;
  inclusions: Record<InclusionKey, boolean>;
  /** True only when the package's data says flights are included. */
  flightsIncluded?: boolean;
  itinerary: ItineraryDay[];
  included: string[];
  notIncluded: string[];
  addOns: { title: string; detail: string; fromPrice?: number }[];
  /** Tiers that exist for this package, with their hotels. A tier missing here is not offered. */
  hotelsByTier: Partial<Record<Tier, Hotel[]>>;
  pricesByTier: Partial<Record<Tier, TierPrices>>;
  /** Per-person "from" price when the package has no tier prices. */
  price?: number;
  defaultTier: Tier;
  /** Real discount in percent on the listed price (shown as strikethrough + "X% OFF"). Omit when there is none. */
  discountPct?: number;
  /** The real pre-discount price, when the data has one (shown instead of the price worked back from discountPct). */
  compareAt?: number;
  taxes?: 'included' | 'extra';
  departures?: Departures;
  badge?: Badge;
  /** Only from real reviews. Leave undefined until verified reviews exist: the UI then hides every rating. */
  rating?: number;
  reviewCount?: number;
  /** Lower = more popular. Used only for the "Most popular" sort, never shown. */
  popularity: number;
  faq: { q: string; a: string }[];
  /** Package-specific notes added to "Things to note" (the shared policies are in the destination's config). */
  thingsToNote: string[];
  /** Wishlist id when the trip is also saved from elsewhere on the site (lib/content.ts packages: "pkg:<slug>"). */
  wishId?: string;
};

// ── Destination config ──────────────────────────────────────────────────────────────────────────────────────

export type Month = { month: string; level: 'peak' | 'good' | 'rainy' | 'hot'; temp: string; note: string };

/** DestinationConfig.theme. Hex colours. */
export type DestinationTheme = {
  /** Replaces the site's dark green: solid buttons, active chips and tabs, large blocks, eyebrows, icons, links. */
  primary: string;
  /** Hover / pressed state of primary, and the darkest bands. */
  primaryDark: string;
  /** Replaces the yellow and red highlights: labels and words on coloured blocks, buttons on them, badges, hairlines. */
  accent: string;
  /** Text on the accent colour. */
  accentInk: string;
  /** Replaces the pale green backgrounds (chip counts, soft panels, selected options). */
  tint: string;
  /** Text on primary. */
  onPrimary: string;
  /** Typeface for the themed content (components/destination/theme.ts); the site's own fonts when left out. */
  font?: 'zen-kaku-gothic-new';
  /** Typeface for headings only (section and block headings, the cover tagline); body, buttons and forms keep the
   *  site's sans. Weight 600, upright; 'philosopher' (Bali): weight 700, the accent words in its italic; 'tenor-sans'
   *  (Maldives): its one weight, 400, upright, never synthesised bold or italic. */
  headingFont?: 'reem-kufi' | 'sarabun' | 'be-vietnam-pro' | 'philosopher' | 'tenor-sans' | 'plus-jakarta-sans' | 'lexend' | 'outfit' | 'marcellus' | 'mukta' | 'jost' | 'el-messiri' | 'poppins';
  /** Borders on tint panels and the heading ornament row (a shade between tint and accent). */
  tintLine?: string;
  /** The page background (cards stay white); the site's cream when left out. */
  pageBg?: string;
  /** The theme also covers the hero and the facts strip (Japan's starts below them). */
  cover?: boolean;
  /** 'standard': only the colours and the heading face change; the page keeps the standard layout (Discover first, the
   *  sections in their usual order, "Let us help you decide" inside the trips grid) and none of the themed pages' own
   *  shapes or type changes (Thailand). Left out: the themed layout (Japan, Dubai). */
  layout?: 'standard';
  /** Main and muted text colours (standard layout only); the site's own when left out. */
  ink?: string;
  muted?: string;
  /** Hairline colour (standard layout only; the site's --line, #ECE7DF, when left out). */
  line?: string;
  /** The facts strip's labels in the primary and its border in the tint line (standard layout; Bali). */
  factsInPrimary?: boolean;
  /** The dashed border of the "New <name> trips are being added" / no-results box in the tint line instead of the
   *  faint accent (standard layout; Singapore). */
  emptyInTintLine?: boolean;
  /** Small text in the primary (below 14px bold: eyebrows, the facts strip's labels, "Read more", the quote form's
   *  step tab, the section bar's links) in this darker shade instead, so it reaches 4.5:1 (Malaysia). */
  textPrimary?: string;
  /** The heading accent words ("Sri Lanka", "journey", …) on the pale page in this colour instead of the primary
   *  (Sri Lanka: primaryDark, as the primary is under 4.5:1 there). */
  headingAccent?: string;
  /** The short line before eyebrows in the primary instead of the accent (standard layout; Cambodia, Nepal). */
  kickerLinePrimary?: boolean;
  /** The accent is white (Malaysia): the site's gold (borders and rings on light backgrounds) becomes the tint line; on
   *  the coloured blocks the labels are white at 85%, the highlight words white with a 2px underline, the step circles
   *  and buttons white with accentInk text, and their small body text solid white; the eyebrow line and the best-time
   *  cards' left border are in the primary; trip card badges in primaryDark with white text. */
  whiteAccent?: boolean;
  /** With whiteAccent (Kashmir): the highlight words and small labels inside the coloured blocks in this colour (a pale
   *  tint of the primary) instead of white with an underline. */
  highlight?: string;
  /** Badges on trip cards in this colour with onPrimary text (whiteAccent alone uses primaryDark). */
  badgeBg?: string;
  /** South Korea: the heading accent words on the pale page ("South Korea", "journey", "quote", …) in this colour; the
   *  eyebrows, icons and other primary-coloured details keep the primary (headingAccent changes those too). */
  headingWords?: string;
  /** South Korea: a deeper shade of the accent for the fills that carry accentInk text (buttons on the coloured blocks,
   *  numbered step circles, trip card badges, place counts), where the accent itself is under 4.5:1 with that text.
   *  The accent stays for borders and lines. */
  accentFill?: string;
  /** 'star': eyebrows open with a small four-point star, section headings end in a row of eight-point stars, coloured
   *  blocks carry a faint eight-point-star lattice, and arch shapes are pointed (Dubai). */
  ornament?: 'star';
};

/** A heading face from components/destination/theme.ts (HEADING_FONTS). */
export type HeadingFont = NonNullable<DestinationTheme['headingFont']>;

/**
 * Trip-page colours (components/destination/theme.ts tripTheme): the one set every trip page and booking step uses is
 * TRIP_PAGE_COLOURS (data/destinations/trip-page-theme.ts). A destination may set its own (config.tripColours) to
 * replace it on its trip pages; none does now. Country pages never use these. Cards stay white.
 */
export type TripPageColours = {
  primary: string;
  primaryDark: string;
  accent: string;
  /** Text on the accent colour. */
  accentInk: string;
  tint: string;
  tintLine: string;
  /** Text on primary; white when left out. */
  onPrimary?: string;
  pageBg: string;
  ink: string;
  muted: string;
  line: string;
};

/**
 * Everything one destination's pages say and show that is not package data. Packages, counts and prices are never
 * typed here: they come from the package data. Facts carry their sources in comments in the config file.
 */
export type DestinationConfig = {
  slug: string;
  /** As the site names it: "Thailand", "Bali", "Dubai". */
  name: string;
  /** The country for JSON-LD when the destination is a city or region (Dubai → "United Arab Emirates"). */
  jsonLdCountry?: string;
  /** Hero kicker, e.g. "South-East Asia". */
  region: string;
  /** H1: "<name> <em>{accentWords}</em> {year}". */
  heading: { accentWords: string; year: string };
  /** One sentence under the H1. */
  heroIntro: string;
  /** A shorter line for the cover only (hero.poster.leftCol; Maldives); heroIntro stays for everything else. */
  heroLine?: string;
  /** 'full': a full-screen cover under a see-through header (set in data/destinations/hero-layout.ts). */
  heroLayout?: 'wide' | 'full';
  /** The `country` value of this destination's packages in the site-wide catalogue (lib/content.ts), e.g.
   *  "Dubai UAE". Thailand leaves it out: its trips are the detailed ones in data/thailand/packages.ts. */
  catalogCountry?: string;
  /** On this destination's pages, its own photos for catalogue trips (slug → image keys, lead photo first), in place
   *  of the catalogue photo: the real places on the route, checked like the rest of the set. */
  packagePhotos?: Record<string, ImageKey[]>;
  /** Rotating placeholder words in the hero search. */
  searchWords: string[];
  /** Example question in the trip page's "Ask an expert" form. */
  askExample: string;
  /** slides: more photos shown in turn after `image` (crossfade); set from the owner's extra cover images. */
  hero: { image: ImageKey; mobileImage?: ImageKey; slides?: ImageKey[] };
  /** Facts strip and FAQ. */
  bestTime: string;
  currency: string;
  /** Visa rule for Indian passport holders. Left null on purpose: the page then says "Ask our visa desk". */
  visaForIndians: string | null;
  /** When the sales team replies to enquiries. */
  enquiryHours: { from: string; to: string; tz: string };
  /** GST on the package price, used by the price calculator. */
  gstRate: number;
  bookingEnabled: boolean;
  loyalty: null | { pointsPerRupee: number; name: string };
  /** Short blurbs for place-name popovers, map tooltips and hotel thumbnails. */
  places: Record<string, { blurb: string; image?: ImageKey }>;
  /** What the map shows when it is more than the destination itself (Dubai → "the UAE"). */
  mapName?: string;
  /** Dots on the "Where you'll go" map (positions come from the map). */
  mapCities: City[];
  discover: { intro: string[]; mosaic: { image: ImageKey; label: string }[] };
  /** false: the standard page leaves its "Discover <Name>" section out (Bali); its texts, places and photos stay in the
   *  data. Shown when left out. */
  showDiscover?: boolean;
  bestTimeByMonth: Month[];
  bestTimeTips: { title: string; body: string }[];
  whyBook: readonly { icon: 'headset' | 'map' | 'receipt' | 'wallet'; title: string; body: string }[];
  /** Listing FAQ (also FAQPage JSON-LD). `{minPrice}` is replaced with the lowest package price. */
  faq: { q: string; a: string }[];
  importantInfo: InfoSection[];
  seasonalBanners: { title: string; body: string; image: ImageKey; from: string; to: string; style?: TripStyle }[];
  /** Trip styles in chip order; also the quote form's options. Chips with no matching package are disabled. */
  styles: TripStyle[];
  /** Label for the "festival" quick chip when it is shown, e.g. "Festivals (Songkran / Loy Krathong)". */
  festivalChip?: string;
  /** Photos used by the "Build your own trip" card and the timed callback offer. */
  buildYourOwnImage: ImageKey;
  callbackImage: ImageKey;
  /** Optional photo behind the "Let us help you decide" block (its coloured version), under a dark gradient, with the
   *  callback form on a white card. Dubai. */
  leadImage?: ImageKey;
  /** Small country character. Thailand has none: it keeps the site's own look exactly. */
  accent?: {
    /** Italic hero words, kicker, hairlines, active map dot, small icons. ≥ 4.5:1 on the cream background. */
    color: string;
    /** The same accent for text on dark photos. */
    onDark: string;
    /** One simple line pattern, drawn faintly behind section headings. */
    motif?: { name: string; svg: string; size: number };
    /** Extra dark shade (0–1) behind the hero text, for bright photos such as lagoons and pale skies. */
    heroShade?: number;
    /** One subtle hero effect, off for prefers-reduced-motion. */
    effect?: 'lanterns' | 'twinkle' | 'shimmer' | 'mist' | 'waves' | 'petals' | 'sakura';
  };
  /**
   * A full colour theme and typeface for the page content below the hero and facts strip (components/destination/
   * theme.ts). Optional: a destination without one keeps the site's own colours and fonts exactly. Every colour pair
   * used must reach 4.5:1; `accent` is never text on cream or white (use `primary` there).
   */
  theme?: DestinationTheme;
  /** Optional colours for this destination's trip pages and booking steps only, instead of the shared set
   *  TRIP_PAGE_COLOURS (data/destinations/trip-page-theme.ts). Unused now: every trip page has the shared set. */
  tripColours?: TripPageColours;
  /** Japan's poster cover only: the six birds painted in its sky glide and beat their wings (CoverBirds.tsx, using the
   *  owner's cut-outs in public/cover images/japan-birds/, placed for japan1.png). */
  coverBirds?: boolean;
  /** The country's name in its own script and language tag (decoration on a themed page), e.g. 日本 / ja. */
  nativeName?: { text: string; lang: string };
  /** "One country, four seasons" on a themed page (after the trips): one arch card per season. `color` is the card's
   *  soft fill (mixed 34% with white), `ink` its text colour (≥ 4.5:1 on that fill). Months match bestTimeByMonth. */
  seasons?: { native: string; name: string; months: string; line: string; color: string; ink: string }[];
  /** "Best-loved places" arch tiles on a themed page: the place's name in the local script (decoration), one short line
   *  and a portrait photo. Shown for places in mapCities, those on a trip's route first, at most six. */
  placeTiles?: Record<City, { native?: string; line: string; image?: ImageKey }>;
  /** "One city, three worlds" on a themed page (after the trips, in place of Discover): the heading as plain words plus
   *  accent words, and one arch photo card per "world" with its name and one line. */
  worlds?: { title: string; accent: string; cards: { name: string; line: string; image: ImageKey }[] };
  /** The trips list heading as plain words plus accent words; a themed page otherwise says "All <name> trips". */
  resultsHeading?: { title: string; accent: string };
  seo: { title: string; description: string; ogTitle: string; ogDescription: string };
  /** Analytics page name and the session key of the timed callback offer. */
  analytics: { page: string; callbackKey: string };
};
