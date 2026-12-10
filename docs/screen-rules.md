# Screen rules (desktop)

Every desktop change to the site (apps/web) obeys this page, the same way phone and tablet changes obey
[mobile-rules.md](mobile-rules.md). **Every new section must pass the test sizes below before it is done.**

## Why

Many laptops are wide but short. A 1920 × 1080 laptop at Windows 125% scaling gives the browser a window of about
1536 × 730 CSS pixels. A page designed on a tall monitor looks oversized there: one heading and half a card fill the
screen. The screen fit shrinks the big display parts on short desktop windows, so each section shows its whole idea on
one screen. Tall windows, tablets and phones are not touched.

## Test sizes

| Window (CSS px) | What it is | Expect |
| --- | --- | --- |
| 2560 × 1300 | large monitor | unchanged |
| 1920 × 945 | full HD monitor | unchanged |
| 1680 × 920 | 1680 monitor | unchanged |
| 1536 × 730 | 1920 × 1080 laptop at 125% (the owner's laptop) | fitted |
| 1440 × 790 | 1440 laptop | fitted |
| 1366 × 650 | 1366 × 768 laptop | fitted |
| 1280 × 600 | small laptop, browser with toolbars | fitted |
| 1024 × 700 | smallest desktop layout | fitted |
| 1440 × 900 | MacBook-type window | unchanged |
| 768 × 1024 | iPad upright | unchanged (mobile rules) |
| 390 × 844 | phone | unchanged (mobile rules) |

"Unchanged" means pixel-identical: the fit only acts on a window at least 1024px wide **and** under 880px high.

## The scale: `--fit`

One CSS variable, `--fit`, set in **one place**: the "Screen fit" block at the top of `apps/web/app/globals.css`.

- It is `1` on every window below 1024px wide and on every window 880px high or more.
- On a desktop window under 880px high it steps down with the height: 0.96 just under 880, 0.78 at 730 (the owner's
  laptop), and 0.72 at its lowest (from 639px high down). This is strength **C**, chosen on 9 December 2026.
- To change the strength, change the numbers in that one block. The comment there keeps the two other ladders that
  were tried (A gentle, B medium) so you can switch by copying their numbers in.

The site's root font size follows the same idea: the old "110% on big screens" rule now needs a window 1440px wide
**and** 880px high, so a wide but short window keeps 100%.

A section uses the scale by multiplying a display size by it, for example
`font-size: calc(clamp(28px, 3vw, 44px) * var(--fit))` or `padding-block: calc(80px * var(--fit))`, always inside a
`@media (min-width: 1024px)` rule. With `--fit` at 1 the result is the old value, so tall windows do not change.

## What scales and what does not

Scales with `--fit`:
- big headings, cover words and taglines (anything over about 20px);
- section padding and large gaps between blocks;
- card, tile, arch and photo box heights and widths (keep their shape: scale both, or the height only where the
  width follows the column);
- big decorative spacing inside cards and dialogs.

Does not scale:
- text of 15px or less (body text, labels, prices in lists), so it stays readable; no readable text under 11.5px;
- borders, radii, small icons;
- button and input heights (never under 36px; touch targets keep their size);
- the header and the floating task bar.

## The one-screen rule

On every fitted size, each page's main blocks fit on one screen, in the room under the 68px header:
- the first screen: the cover or hero, with its title, its key line (price, facts strip) and its main button;
- every sticky card or side panel (the quote card, the booking card, the booking summary): never taller than the room
  left under the header and the section bar; if the content is longer, it scrolls inside the card and the main button
  stays visible (sticky to the card's foot);
- every menu, dropdown, drawer and dialog: never taller than the window; a long one scrolls inside itself, and its main
  button stays visible;
- a section heading and the first row of its content appear together.

A section that is a long list by nature (an itinerary, the footer, a results grid) may be taller than one screen; its
heading and first row still appear together.

## Checks for a new section

At every fitted size:
1. the one-screen rule above;
2. no sideways page scroll;
3. nothing clipped, overlapping or cut off;
4. no menu, dropdown, drawer or dialog taller than the window;
5. no readable text under 11.5px;
6. its animations still run and land where they should.

At 2560 × 1300, 1920 × 945, 1680 × 920, 1440 × 900, 768 × 1024 and 390 × 844: pixel-identical to before the change.

The measurements and screenshots from the screen fit work are in [screen-fit/](screen-fit/).
