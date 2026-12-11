# Mobile rules

Every mobile change to the site (apps/web) obeys this page. Later mobile prompts redesign single sections; they keep
these rules and this size scale.

Desktop windows (1024px wide and up) have their own rules for wide but short screens: [screen-rules.md](screen-rules.md).

## Hard rules

1. **Desktop does not change.** At 1024px wide and above every page looks exactly as it did. Mobile rules end at
   `max-width: 1023.98px`. Prove it with before/after screenshots at 1440.
2. **The task bar is the floating glass bar built on 2026-12-05.** Its look, size, items and movement must not
   change. It floats over the page, so every page keeps `--tabbar-h` free at the bottom. Nothing (content, button or
   bar) may sit hidden behind it: a bar fixed to the bottom sits 8px above it (`bottom: calc(var(--tabbar-top) +
   8px)`), and every page's last item scrolls fully above all bars. Its values are in "The task bar" below.
3. **Where mobile changes live.** Inside media queries (`max-width: 1023.98px`, `767.98px`, …) or in mobile-only
   components. Do not edit `globals.css`. The one mobile stylesheet is `apps/web/styles/mobile.css`, loaded from
   `components/SiteChrome.tsx`, so `app/layout.tsx` is untouched. The header does not change. The footer is changed
   only by prompt M3, and only below 1024px.
4. No new npm packages. Never edit, rename or delete an image file. Real data only.
5. **No sideways page scroll** at any width from 280px to 1023px. Carousels scroll inside themselves and never drag
   the page sideways.
6. **Touch.** Every tap target at least 44 × 44px with 8px between targets. A target may look smaller (a 36px chip, a
   text link) if its tap area is 44px, made with padding or a transparent `::after`, never by overlapping a neighbour.
   Nothing works by hover only: controls that appear on hover (photo arrows) either always show on touch screens
   (`@media (hover: none)`) or give way to a swipe. Dots and map pins too close together for 44px taps are indicators
   on touch, never the only way to do something. Text inputs use 16px text (set site-wide in mobile.css) so iPhones do
   not zoom in on focus. Never disable pinch zoom.
7. **Heights** use `svh`/`dvh`, not `vh`. Respect the safe areas with `env(safe-area-inset-*)`. Check landscape too.
8. **Motion** uses `transform` and `opacity` only, stays smooth on a mid-range phone and respects "reduce motion". No
   text shadows. No dark layer over a photo unless the desktop design already has one there.
9. **Images** use `next/image` with a `sizes` value that is right for phone widths, so phones do not download
   desktop-size files.
10. Git: commit before starting and after each part. Never `git reset --hard`, never force-push.
11. If a dev server is already running, use it and do not stop it. Otherwise start one from the project root.
12. Give a time estimate before starting and the actual time at the end.

## Screens to check

| Width | Device |
| --- | --- |
| 280 | old fold, closed |
| 344 | Galaxy Z Fold, closed |
| 360 | common Android |
| 375 | small iPhone |
| 393 | iPhone 14 Pro (the owner's phone) |
| 412 | large Android |
| 430 | large iPhone |
| 600 | small tablet |
| 700 | Galaxy Z Fold, open |
| 768, 820 | iPad upright |
| 1024 | iPad sideways (desktop layout) |
| 1440 | desktop, must be unchanged |
| 852 × 393 | a phone in landscape |

## Size scale

All values are CSS variables in `styles/mobile.css` (`--m-…`). Sections read the variables instead of typing numbers.

### Phones (below 768px)

| What | Size | Variable |
| --- | --- | --- |
| Side space | 16px (14px below 360px); rows that bleed to the screen edge use `calc(-1 * var(--m-side))`, never a fixed 16px | `--m-side` |
| Body text | 15px, line-height 1.5 | `--m-text`, `--m-lh` |
| Secondary text | 13.5px | `--m-text-2` |
| Small print | 12px; nothing below 11px | `--m-text-sm`, `--m-text-min` |
| Small capital labels | 11px, letter-spacing 0.14em | `--m-label`, `--m-label-ls` |
| Hero and page headings | clamp(24px, 6.8vw, 30px), line-height 1.15 | `--m-h1` |
| Section headings | clamp(21px, 5.9vw, 26px), line-height 1.2 | `--m-h2` |
| Sub-headings in a section | clamp(17px, 4.6vw, 19px) | `--m-h3` |
| Card titles | 16 to 17px | `--m-card-title` |
| Prices | 18 to 20px | `--m-price` |
| Main buttons | 46px high, 15px text | `--m-btn-h`, `--m-btn-text` |
| Secondary buttons | 40 to 42px | `--m-btn2-h` |
| Tallest button | 48px | `--m-btn-max` |
| Chips | 36px high, 13.5px text (44px tap area) | `--m-chip-h`, `--m-chip-text` |
| Inputs | 46px high, 16px text | `--m-input-h`, `--m-input-text` |
| Space between sections | 40px (32px below 360px) | `--m-gap` |
| Card padding | 14 to 16px | `--m-card-pad` |
| Card corner radius | 16px | `--m-radius` |

Decorations that belong to a heading (underline scribble, small plane, dots) scale with the heading (size them in
`em`).

The site's type tokens follow the scale on phones: `--text-display` and `--text-h1` = `--m-h1`, `--text-h2` =
`--m-h2`, `--text-h3` = `--m-h3`, `--text-h4` = card title, `--text-body` = 15px, `--text-small` = 13.5px.

Text inside an illustration (the phone mock-up in the app banner) is part of the picture, hidden from screen readers,
and is not body text; it scales with the picture.

### Tablets and open folding phones (600 to 1023px)

- Side space 24px; section headings 28 to 32px (`--m-h2`); page headings `--m-h1` = clamp(30px, 4.2vw, 38px).
- Lists become 2 columns. Carousels show about 2.3 cards (`--m-carousel-card`).
- Space between sections 56px.
- A 700px open fold uses these tablet rules, never a stretched phone layout.
- From 768px body text is 16px and the rest of the phone scale grows slightly (see mobile.css).

## Stacking order

One order for everything that sticks to the screen, defined once in `styles/mobile.css`, lowest first:

| Layer | z-index | Variable |
| --- | --- | --- |
| Page sub-menu under the header (trip and country section menu) | 30 | `--z-subnav` |
| Site header | 40 | `--z-header` |
| Bottom tab bar | 40 | `--z-tabbar` |
| Quote bar (country), price bar (trip, booking), wishlist bar: directly above the tab bar | 40 | `--z-bar` |
| Small floating buttons above those bars ("Ask an expert") | 41 | `--z-float` |
| Compare tray (country pages) | 45 | `--z-compare` |
| Header mega menu | 50 | `--z-megamenu` |
| Drawers, bottom sheets, section toasts | 60 | `--z-sheet` |
| Modals (tailwind `z-modal`) | 70 | `--z-modal` |
| Toasts (tailwind `z-toast`) | 80 | `--z-toast` |
| Full-screen dialogs (quote form, offer details) | 1000 | `--z-dialog` |
| Wishlist "fly to heart" effect and its toast | 1150 to 1200 | `--z-fly` |

Bars at the bottom never overlap: the task bar floats at the bottom, a page's price or quote bar sits 8px above it
(`bottom: calc(var(--tabbar-top) + 8px)`, height `--m-bar-h`), and floating buttons sit above that. A page that shows
such a bar ends with a spacer of `--m-bar-h`, so its last item scrolls fully above both bars.

## The task bar

The phone and tablet task bar (below 1024px): `components/header/MobileTabBar.tsx` with
`components/header/tab-bar.module.css`; the bubble's movement is in `components/ui/glassBubble.ts`, shared with the
"Offers for you" filter (`components/OfferSegments.tsx`). It is a `<nav aria-label="Main" data-tabbar>`. From 1024px
there is no task bar.

### Place and size (variables in `styles/mobile.css`)

| What | Value | Variable |
| --- | --- | --- |
| Capsule height | 62px | `--tabbar-row` |
| Gap under the capsule | `max(10px, env(safe-area-inset-bottom))` | `--tabbar-gap` |
| Capsule top above the screen's foot | `--tabbar-row` + `--tabbar-gap` (72px without a home indicator) | `--tabbar-top` |
| Space every page keeps free at the bottom | `--tabbar-top` + 10px (82px without a home indicator); body `padding-bottom` | `--tabbar-h` |
| Sticky bottom bars (quote, price, booking, wishlist) | `bottom: calc(var(--tabbar-top) + 8px)` | |
| Sides | 12px from each side (or the safe area, if larger), at most 440px wide, centred | |
| Layer | z-index 40 | `--z-tabbar` |

### Glass

- Capsule: fully rounded, 5px inner padding; white at 78%; `backdrop-filter: blur(22px) saturate(180%)`; an inner 1px
  ring of white at 70%; a bright inner top edge (white at 60%); one shadow `0 8px 24px rgb(10 20 40 / .14)`. No text
  or icon shadow.
- No backdrop-filter support, or "reduce transparency": the same capsule in plain white at 96% (no blur).
- Items: five equal columns (Home, Explore, Trips, Wishlist, Account); icon 22px, 3px gap, label 10.5px weight 500
  in ink-600 (#4B5563); the current item and the item under a sliding finger in the brand colour, the current one
  weight 600. Each item fills its column (about 72 × 52px at 393px wide), well over 44px.
- Bubble: one element under the current item, its column's width, 52px high, white at 92%, a 1px white border,
  shadow `0 2px 8px rgb(10 20 40 / .1)`. Pressed it lifts: scale 1.08, white at 60%, a brighter double rim, a deeper
  shadow, 120ms. When no item matches the address (an offer page) the bubble is hidden. Account opens `/account` (the
  login page while logged out) and the bubble sits under it there.
- Filled icons: the Wishlist heart is filled while on Wishlist. The Account person is an outline until a login
  completes, even on the login page; it fills green with a pop (scale .6 → 1, 450ms) at the moment the welcome
  loader's initials land on it, then stays filled while on Account (`components/account/account-signal.ts`). A
  login started elsewhere shows it filled for 0.6s, then the page the customer returns to. (Part 4, 2026-12-09)
- Contrast measured 2026-12-05: labels 4.67:1 or better over every hero slide, a white page, a dark photo and the
  footer. With ink-500 they fell to 3.1 to 3.4:1 over the hero and the dark footer, so ink-600 is the muted grey.

### Movement

- Tap: the bubble glides to the tapped item in 420ms with a soft spring (`cubic-bezier(.3, 1.4, .5, 1)`, a very small
  overshoot), stretching like liquid on the way (scale 1.14 × 0.94 at 45% of the trip); the tapped icon pops (1 → 1.08
  → 1, 260ms); the page opens at once. Trips opens /trips and Account opens /account (the login page when signed
  out). The bubble then stays on the tapped item while its page opens, however long that takes; it moves again only
  when another item is tapped, when the address arrives and matches another item (a redirect), or when the page could
  not be opened (no connection, or nothing after 15 seconds): then it goes back to the page still on screen and a calm
  note shows above the bar for 4 seconds, "Could not open the page. Check your connection." Quick taps on several
  items: the last one wins. A tap on the item of the page already on screen does not open it again (the home hero
  does not restart); the page scrolls back to the top.
- A press that moves at most 10px (or 8px after 300ms) is a tap, never a slide; on touch it opens on release, so a
  tap with a little finger movement is never lost.
- Pages ready before the tap: while the browser is idle (after each page change), and again when a finger touches an
  item, the bar fetches the other items' pages ahead. For Trips and Account (made per customer) only their loading
  view is fetched ahead, never the customer's data. Each bar page has a loading view in its own frame
  (components/glass/BarLoading.tsx), shown the moment its page is tapped. Explore and Wishlist are built ahead
  (static); an address with choices (?q=, ?theme=…, ?ids=…) is made on the visit by a twin route, as before. A page
  opened again from the bar comes back at the place it was scrolled to.
- Press and slide: the bubble lifts on press; after 8px it follows the finger with no lag; the item under it turns
  the brand colour, its icon grows to 1.1 and Android phones give an 8ms vibration per new item. On release the
  nearest item opens; released more than 40px above the bar, nothing opens and the bubble springs back.
- Opened another way (the back button, a link): the bubble is placed on the current item without animation. The
  server render already puts it there (`--i`), so nothing moves on first paint.
- Keyboard: while a text field has focus, or the visible area is under 75% of the window, the bar fades and slides
  down out of sight (200ms) so it never covers a field.
- Transform and opacity only (`translate`, `scale`). Reduced motion: no stretch, no lift, no pop; a glide is a 150ms
  fade at the new place; press and slide still works. Measured 60 fps for the glide and the slide with the CPU slowed
  4 times.

### What the floating bar changed around it (2026-12-05)

- `--tabbar-h` is now the capsule, its gap and 10px (was the 4rem row plus the home indicator).
- Quote bar (country), price bar (trip), booking bar and the wishlist "Get a quote" bar: 8px above the capsule.
- The country page's quote bar tucks all the way below the screen (the glass shows what is behind it).
- The homepage hero is one full screen and runs behind the bar; its pill sits 12px above the capsule.
- "Ask an expert" ignores the bar by `[data-tabbar]` when it looks for content to step aside from.

## Viewport

The viewport tag is Next.js's default, `width=device-width, initial-scale=1`. `viewport-fit=cover` needs one property
in `app/layout.tsx` (`viewportFit: 'cover'` in the `viewport` export), which rule 3 does not allow without the owner's
approval. Every safe-area rule is already written with `env(safe-area-inset-*)`, so it works the moment that line is
added. Pinch zoom is never disabled.
