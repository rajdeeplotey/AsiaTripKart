# Mobile rules

Every mobile change to the site (apps/web) obeys this page. Later mobile prompts redesign single sections; they keep
these rules and this size scale.

## Hard rules

1. **Desktop does not change.** At 1024px wide and above every page looks exactly as it did. Mobile rules end at
   `max-width: 1023.98px`. Prove it with before/after screenshots at 1440.
2. **The bottom tab bar does not change** (Home, Explore, Trips, Wishlist, Account): same look, size, items and
   behaviour. Its height lives in one variable, `--tabbar-h` (the bar's row `--tabbar-row`, 4rem, plus the home
   indicator). Nothing (content, button or bar) may sit hidden behind it: anything fixed to the bottom sits at
   `bottom: var(--tabbar-h)` or higher, and every page's last item scrolls fully above all bars.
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

Bars at the bottom never overlap: the tab bar is at the bottom, a page's price or quote bar sits on top of it
(`bottom: var(--tabbar-h)`, height `--m-bar-h`), and floating buttons sit above that. A page that shows such a bar ends
with a spacer of `--m-bar-h`, so its last item scrolls fully above both bars.

## Viewport

The viewport tag is Next.js's default, `width=device-width, initial-scale=1`. `viewport-fit=cover` needs one property
in `app/layout.tsx` (`viewportFit: 'cover'` in the `viewport` export), which rule 3 does not allow without the owner's
approval. Every safe-area rule is already written with `env(safe-area-inset-*)`, so it works the moment that line is
added. Pinch zoom is never disabled.
