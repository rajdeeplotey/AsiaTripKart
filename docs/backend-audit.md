# AsiaTripKart: backend and security audit

Audit date: 2 December 2026. Read-only review of the repository at commit `6c4967f` (branch `main`), plus a look at the running development site on `http://localhost:3000`. No app file was changed.

---

## One-page summary

**What exists today.** AsiaTripKart is a Next.js 15 website (`apps/web`) that looks finished but has no real backend yet. There is no database, no login, no payments, and no emails. Destinations, trips, prices, hotels, add-ons, FAQs and policies are all typed into code files in `apps/web/data` and `apps/web/lib/content.ts`. Many of those values are marked as sample data. The site has four small server endpoints (`apps/web/app/api/...`):
- `/api/enquiry` checks the quote and callback forms and then only writes them to the server log.
- `/api/newsletter` checks the email address and then throws it away.
- Two search endpoints return made-up numbers.

The "Plan my trip" form on the home page sends nothing anywhere, yet it tells the visitor "Request received". The booking flow (`/destinations/<country>/<trip>/book`) works up to step 2. It works out the price in the visitor's browser and then stops at "This last step is not open yet". A full database design (`apps/api/prisma/schema.prisma`) and an API outline (`apps/api/openapi/openapi.yaml`) exist on paper, written for an earlier AWS plan. Neither is connected to anything.

**Good news.** No passwords, keys or `.env` files are in the repository or its history. `.gitignore` excludes `.env*`. No visitor input is ever placed into the page as raw HTML. Passport numbers are never saved in the browser.

**The three biggest security risks today**
1. **The enquiry form endpoint is open to abuse and writes personal data into logs.** `/api/enquiry` has no limit on how often it can be called, no CAPTCHA and no check of which website sent the request. It prints every lead (name, mobile, email, message) as plain text into the server log (`apps/web/app/api/enquiry/route.ts:56`). Leads exist only in that log, so they are lost if the log is lost.
2. **No security headers.** Neither `apps/web/next.config.ts` nor any middleware sets a Content-Security-Policy, HSTS, clickjacking protection (frame-ancestors / X-Frame-Options), Referrer-Policy or Permissions-Policy. The site also announces "X-Powered-By: Next.js". A payment site needs these before it takes money.
3. **Outdated packages with known flaws.** `pnpm audit --prod` finds 8 issues (3 high, 5 moderate). These include Next.js 15.5.28 (3 moderate, fixed in 15.5.29), PostCSS (2 high, used by Next.js) and Zod 3.25.76 (1 high, memory exhaustion).

A fourth risk becomes the biggest once payments arrive: **every price and total is calculated only in the browser** (`apps/web/lib/trip-price.ts`). The server must recalculate every amount itself and never accept a price from the browser.

**What to build first**
1. A Supabase project in Mumbai (paid plan, two-step login, backups). Every lead form (quote, callback, ask-an-expert, Plan my trip, newsletter) saves to an `enquiries` or `subscribers` table, and Resend emails the sales team. Add rate limiting, a CAPTCHA, security headers and the Next.js upgrade at the same time.
2. Move destinations, trips, prices, hotels and add-ons into Supabase. Add one server-side price calculator that the website and the future apps both use.
3. Customer accounts with an email code (OTP) sent through Resend. The wishlist and booking history move into the account.
4. Bookings and Razorpay payments. The server sets the amount, checks Razorpay's signature on every payment and webhook, and sends confirmation emails and invoices.
5. A staff admin area, then supplier/hotel APIs, then the phone-app API on the same backend.

---

## Part A: What exists today

### A1. The monorepo

| Item | What is there |
|---|---|
| Package manager | pnpm 9.15.9 through corepack (`package.json` → `"packageManager": "pnpm@9.15.9"`). Workspaces: `apps/*`, `packages/*` (`pnpm-workspace.yaml`). |
| Node.js | v24.21.0 on this PC. No `engines` field, `.nvmrc` or `.node-version` pins a version for the server. |
| `apps/web` | The real website. Next.js **15.5.28**, React **19.1.10**, TypeScript 5.9.3, Tailwind 3.4.19, Zod 3.25.76, framer-motion, lucide-react. |
| `apps/api` | **Design documents only**: `openapi/openapi.yaml` (901 lines, API outline), `prisma/schema.prisma` (1,522 lines, about 60 tables) and `prisma.config.ts` (reads `DATABASE_URL`). It has no `package.json` and no code, and nothing builds or runs it. |
| `packages/tokens` | Design tokens (colours, spacing) shared with Tailwind. |
| Root scripts | `dev`, `build`, `start`, `typecheck`, each forwarded to `apps/web` (`package.json`). |
| How it is built and started | `apps/web/package.json`: `build` = `node scripts/convert-offer-images.mjs && next build`; `start` = `next start --port 3000`; `dev` = `next dev --port 3000`. It is a normal Node.js server build (no `output: 'standalone'`, no static export). |
| Other things in the repo | `asia travels/` (a separate Vite app with its own `package-lock.json`), `asia-journey-section/` and `asia-journey-section.zip`, a screenshot, and a root `package-lock.json` next to `pnpm-lock.yaml`. None of these is part of the site build. |

### A2. Backend pieces that exist

| Piece | Path | What it does today |
|---|---|---|
| Enquiry API | `apps/web/app/api/enquiry/route.ts` | POST. Checks the fields with Zod and a hidden honeypot field. **Only writes the lead to the server log** (`console.info`) and returns a reference like `ATK-XXXXXX`. Code comment: "TODO(CRM): forward lead … instead of only logging it". |
| Newsletter API | `apps/web/app/api/newsletter/route.ts` | POST. Checks the email and honeypot, then **does nothing with it** ("TODO: send … to the email provider"). |
| Destination suggestions | `apps/web/app/api/destinations/suggest/route.ts` | GET. Marked "MOCK". Searches 7 hard-coded entries in `apps/web/lib/mock-destinations.ts`. |
| Package count | `apps/web/app/api/packages/count/route.ts` | GET. Marked "MOCK". Returns made-up counts and minimum prices for the home search bar. |
| Server actions | none | No `'use server'` anywhere. |
| Middleware | none | No `middleware.ts`. |
| Database / ORM | none connected | Prisma schema exists only as a design (`apps/api/prisma/schema.prisma`). |
| Login / auth | none | Header "Log in" link goes to `/#login`, which does not exist (`apps/web/components/header/Header.tsx:75`). The mobile tab bar "Account" goes to `/#account` (`apps/web/components/header/MobileTabBar.tsx:15`). |
| Environment files | none | No `.env*` file on disk or in git history. The code reads only `NODE_ENV`. |
| Server file reading | `apps/web/lib/trip-cover-files.ts` | Reads `public/trip covers/` while pages are built to find the owner's trip cover photos. This is not an upload feature. |

### A3. Where the data comes from

All content is compiled into the website from these files. Nothing is loaded from a database.

| File | What it holds | Roughly how many |
|---|---|---|
| `apps/web/data/destinations/index.ts` | The list of destination pages | 20 destinations (Thailand, Vietnam, Dubai, Bali, Maldives, Uzbekistan, Sri Lanka, Japan, Nepal, Bhutan, Singapore, Malaysia, South Korea, Kashmir, Cambodia, Georgia, Jordan, Turkey, Kerala, Kazakhstan) |
| `apps/web/data/destinations/<slug>.ts` (20 files) | Each destination's page: intro text, best time to visit (12 months), places, map cities, FAQ, policies, trust cards, seasonal banners, trip styles, SEO text, colour theme, GST rate, `bookingEnabled` | 1 config each, about 5 FAQs each |
| `apps/web/data/destinations/<slug>/images.json`, `map.json` | Photo lists with credits; map outline and city positions | about 15–60 photos per destination |
| `apps/web/data/destinations/covers.json` | Owner's cover photos for the destination heroes (hand-maintained) | 17 destinations |
| `apps/web/data/destinations/trip-covers.ts` | Cover photo and focus point for each trip | 21 trips |
| `apps/web/data/destinations/shared.ts` | Shared business settings copied from Thailand (enquiry hours, GST rate, booking switch, loyalty) and shared policy text | n/a |
| `apps/web/data/destinations/types.ts` | The definition of a trip ("Package") and a destination | n/a |
| `apps/web/data/thailand/packages.ts` | **The only full trips**: itinerary, hotels per tier, prices per tier and room type, add-ons with prices, departures, FAQ. The file header says "SAMPLE DATA – replace with supplier data before launch". | 10 trips, about 15 add-ons |
| `apps/web/data/thailand/config.ts` | Thailand facts, FAQ, "Before you book" policies (marked "TODO: replace with the business's actual terms"), GST 5% ("TODO: confirm with finance"), `bookingEnabled: false` | n/a |
| `apps/web/lib/content.ts` | Site-wide sample catalogue: menu with "from" prices, 6 regions, 16 destinations, 12 packages (one per country, with ratings, review counts, prices, "booked this week" numbers), 9 themes, 4 activities, 3 sample reviews, 3 stories, hero slides, `heroTrust` demo figures, WhatsApp link, sale end date | about 50 records |
| `apps/web/lib/destination-packages.ts` | Turns the 12 catalogue packages into trip pages for 11 non-Thailand destinations (one thin trip each: no itinerary, hotels, tiers or add-ons, just one price) | 11 trips |
| `apps/web/lib/mock-destinations.ts` | Search suggestions with made-up package counts (for example "Thailand: 34 packages", while only 10 exist) | 7 |
| `apps/web/data/offers.ts` | Offers page cards: value, valid-till date, coupon codes, bank offers, terms | 16 offers |
| `apps/web/data/deals.ts` | Home page deal banners | 6 |
| `apps/web/data/trending.ts` | "Where travellers are heading" cards (prices read from `lib/content.ts`) | about 22 |
| `apps/web/data/images.json` | Site photo list with credits | 61 |
| `apps/web/config/site.ts` | Company facts: phone, WhatsApp, email, address, company name, CIN, GSTIN, tourism registration, social links, app store links, accepted payment methods. **Almost all are `null` ("TODO").** | 1 |

Result: 20 destination pages and 21 trip pages (10 Thailand and 11 others). Eight destinations (Singapore, Malaysia, South Korea, Cambodia, Georgia, Jordan, Turkey, Kazakhstan) have no trips yet.

**What a trip looks like, in plain words** (`apps/web/data/destinations/types.ts`, type `Package`). A trip has:
- a web address name (slug), title, destination, category and trip styles (honeymoon, family…), and whether it is group, private or customisable;
- nights and days, and the cities visited with nights in each;
- highlights, photos and a cover photo;
- what is included (hotels, sightseeing, transfers, meals, visa, tour manager, flights) and what is not;
- a day-by-day itinerary (sights, meals, transfers);
- hotels for each hotel tier (standard 3★, premium 4★, luxury 5★);
- **prices per person for each tier**: twin sharing, triple, single, child with bed and child without bed;
- a default tier, a discount percentage and a "was" price, and whether taxes are included or extra;
- departures: either "any day" or a list of fixed dates, each of which can carry its own price;
- add-ons, each with a title, details and a "from" price per person;
- an optional badge, rating and review count, a popularity order, a FAQ and things to note.

### A4. Forms and buttons that should talk to a backend

| Form / button | Page | Fields collected | What happens to the data today |
|---|---|---|---|
| Quote form, 2 steps (`apps/web/components/destination/QuoteForm.tsx`, shown in `QuoteCard.tsx` and `trip-page/TripQuoteDialog.tsx`) | Destination pages, trip pages ("Get free quote"), wishlist | Adults, children, infants, trip style, month or arrival/departure dates, hotel preference, tier, room type, **estimated price**, name, country code, mobile, email, WhatsApp opt-in, consent, message | Sent to `/api/enquiry` → **only written to the server log**. Visitor sees a reference number and "We'll reply within 1 hour". |
| Callback form, inline in results (`components/destination/listing/Results.tsx`) | Destination pages | Name, mobile, email, consent | `/api/enquiry` → log only |
| Timed callback pop-up "Talk to a … specialist" (`components/destination/listing/CallbackModal.tsx`) | Destination pages (after 45 s) | Name, mobile, email, consent | `/api/enquiry` → log only |
| Callback in "Get free quote" dialog (`components/trip-page/TripQuoteDialog.tsx`) | Trip pages | Mobile, email, consent | `/api/enquiry` → log only |
| Ask an expert (`components/destination/detail/AskExpert.tsx`) | Trip pages | Name, mobile, email, consent, question and topic chips | `/api/enquiry` → log only |
| **Plan my trip, 3 steps** (`components/home/PlanMyTrip.tsx`) | Home page (`/#plan-my-trip`; the header's "Talk to an expert" links here) | Destination, style, month, nights, travellers, budget, name, mobile, email, consent | **Sent nowhere.** The form only switches to "Request received… an expert will call you within 2 working hours" (`PlanMyTrip.tsx:40-45`). These leads are lost today. |
| Newsletter (`components/footer/NewsletterForm.tsx`) | Every page (footer) | Email | `/api/newsletter` → **discarded**, visitor told it worked |
| Home search bar (`components/search/HeroSearch.tsx`) | Home page | Destination, month(s), travellers | Calls the two MOCK endpoints for suggestions and a live count, then redirects to a listing (`app/packages/page.tsx`). Last search kept in the browser (localStorage). |
| Destination page search and filters (`components/destination/listing/*`) | Destination pages | Text, styles, cities, duration, price, stars | Runs in the browser on the page's own data. No backend needed until the catalogue grows. |
| Wishlist heart (`components/wishlist/HeartButton.tsx`, `lib/wishlist.ts`) | Cards, trip pages, `/wishlist` | Saved trip snapshot (title, photo, from-price…) | Stored only in this browser (localStorage `atk_wishlist_v1`). `/wishlist?ids=` shares a list by link. "TODO(account): merge into the user's account". |
| "Book now" (`components/trip-page/BookingCard.tsx`) and the booking flow (`components/trip-page/BookingFlow.tsx`) | Trip pages → `/destinations/<country>/<trip>/book` | See A5 | Nothing is sent. Details kept in the browser tab (sessionStorage), without passport numbers. |
| WhatsApp / "Talk to a travel expert" links | Trip pages, home | n/a | Open `https://wa.me/911800000000` (`apps/web/lib/content.ts:14`), **a placeholder number**. |
| Log in | Header | n/a | Link to `/#login`, which does not exist. No login of any kind. |
| Currency / language button (`components/header/CurrencyLanguageButton.tsx`) | Header | Currency, language | Changes only the button label. No prices are converted. |

### A5. The booking flow as built

Files: `apps/web/app/destinations/[destination]/[slug]/book/page.tsx`, `apps/web/components/trip-page/BookingFlow.tsx`, `FinalSteps.tsx`, `apps/web/lib/booking.ts`, `apps/web/lib/trip-price.ts`.

| Step | What it does | Where the data lives |
|---|---|---|
| Trip page booking card | Date, adults, children, child bed, room type. Shows the price lines and total, then "Book now". | Choices go into the web address (`?date=…&tier=…&adults=…&extras=…`). |
| 1 · Your choices | Date (any day from today, or the trip's fixed dates), room type, adults (1–20), children (0–10), child bed, hotel tier, extras (add-ons). | Web address |
| 2 · Travellers | Contact (name, mobile, email, city) and, for each traveller, first and last name, date of birth (age checked against adult/child) and passport number (optional). Notes. Checked with Zod in the browser. | Browser tab storage (sessionStorage), **without** passport numbers |
| 3 · Payment and 4 · Booked | **Not built.** Shows "This last step is not open yet" (`FinalSteps.tsx`). Takes no money and confirms nothing. | n/a |

**Where the price is calculated.** One function, `quoteTrip()` in `apps/web/lib/trip-price.ts`, does the calculation:
- the chosen tier's price for the room type;
- a fixed date's own price, applied as a ratio;
- child rates;
- add-ons at their "from" price, multiplied by every traveller;
- GST added at the destination's `gstRate` (5% today) when a trip's taxes are "extra".

The trip page, the booking card, the booking summary and the quote form's "estimate" all call this function, and **it runs only in the visitor's browser**, on price data shipped inside the page. A code comment says the server will also use it for "the booking request's total", but no such server request exists yet. The web address can only pick options that exist (`normaliseChoices`), so a visitor cannot type in a lower price today. When payments come, though, the amount must be worked out again on the server from database prices.

Things for the business to decide in the price rules:
- Add-ons are charged at their "from" price, times every traveller including children. For example, the "Single room supplement" (₹22,999) would be charged to everyone in the group.
- "Any day" departures allow travel from tomorrow, with no availability or lead-time check.

`bookingEnabled` is `false` for every destination (`apps/web/data/thailand/config.ts:22`). It only changes a label in an unused component (`components/destination/detail/HotelsPrices.tsx`, imported nowhere). The "Book now" buttons on trip pages show anyway.

### A6. Fake or placeholder content that needs real data

| What | Where | Note |
|---|---|---|
| All Thailand trip prices, hotels, dates and itineraries | `apps/web/data/thailand/packages.ts` (header: "SAMPLE DATA") | Must come from suppliers |
| Catalogue prices, "was" prices, **ratings (e.g. 4.7), review counts (e.g. 1,284) and "N booked this week"** | `apps/web/lib/content.ts` lines 206–280; shown by `components/home/BestSellers.tsx:143`, `components/home/PackageCard.tsx:61`, trip page headers | Made-up social proof. In India this can count as a misleading claim or "false urgency" under consumer-protection rules. |
| Hero trust bar: 4.8 rating, 12,400 reviews, "200,000+ travellers", IATA "00000000" | `apps/web/lib/content.ts:469-476` ("DEMO VALUES") | IATA line already hidden (`components/home/TrendingDestinations.tsx:20`) |
| Sample customer reviews | `apps/web/lib/content.ts:315-320` | Page says "Sample reviews for this preview" |
| Activity ratings, review counts and prices | `apps/web/lib/content.ts:297-304` | |
| Search counts and minimum prices | `apps/web/lib/mock-destinations.ts`, `app/api/packages/count/route.ts` | Made-up |
| Menu "from" prices | `apps/web/lib/content.ts` (`navigation`) | Must match real lowest prices |
| Sale countdown end date | `apps/web/lib/content.ts:18` (`DEAL_ENDS_AT`, already past) | |
| Offers, coupon codes, bank offers, valid-till dates | `apps/web/data/offers.ts` | Codes are public in the page; nothing checks them |
| WhatsApp number | `apps/web/lib/content.ts:14` (`911800000000`) | Placeholder |
| Company phone, email, address, legal name, CIN, GSTIN, tourism registration, socials, app store links | `apps/web/config/site.ts` (all `null`) | Needed for Razorpay activation, invoices and email sending domain |
| Policies (booking, cancellation, payment schedule 25% deposit, visa, insurance) | `apps/web/data/thailand/config.ts:112-119` | "TODO: replace with the business's actual terms" |
| GST rate 5%, enquiry hours 09:00–21:00 | `apps/web/data/thailand/config.ts:17-19` | "TODO: confirm" |
| Trust claims: "Best-price promise", "full financial protection", "Pay 25% then instalments or no-cost EMI" | `apps/web/lib/content.ts:306-313`, `data/thailand/config.ts:96-101` | Need a real policy or should be removed |
| Site address `http://localhost:3000`, "do not index" | `apps/web/app/layout.tsx:21,25`, `config/site.ts:76`, `components/destination/JsonLd.tsx` | Change at launch |
| Accepted payment methods (all `true`) | `apps/web/config/site.ts` `payments` | Must match the Razorpay account |

---

## Part B: Security review of what exists

| # | Check | Result | Details and file paths |
|---|---|---|---|
| 1a | `.env` files committed | **OK** | None in the repo now (`git ls-files`) and none in history (`git log --all --name-only`, 350 commits). None on disk either. |
| 1b | Keys in code or history | **OK** | History searched for AWS, Stripe, Razorpay, Resend, GitHub, Google and Slack key shapes, JWTs (Supabase key shape), `service_role`, private-key blocks, database URLs with passwords, and `password/secret/token = "…"`. **No matches.** The only hit for "RAZORPAY" is an enum value in `apps/api/prisma/schema.prisma:147`, which is not a secret. |
| 1c | `NEXT_PUBLIC_` values that should be private | **OK (none exist)** | No `NEXT_PUBLIC_` variables at all. |
| 2 | `.gitignore` | **OK, small gaps** | Covers `node_modules`, `.next`, `out`, `dist`, `.env*` (keeps `.env.example`), `*.tsbuildinfo`, Prisma's generated client and photo originals. No uploads folder exists yet. Before go-live, add log files (`*.log`), `.vercel`/hosting folders, and any future local upload or export folders. |
| 3 | Dependencies (`corepack pnpm audit --prod`) | **RISK** | 8 issues: **3 high**, 5 moderate. High: PostCSS 8.4.31 inside Next.js, arbitrary file read via source maps (GHSA-6g55-p6wh-862q, GHSA-r28c-9q8g-f849; mainly a build-time risk). Zod 3.25.76, memory exhaustion on oversized collections (GHSA-mrhx-c7xc-m3w5; fixed only in Zod 4.6.6+). Moderate: Next.js 15.5.28, three issues (SVG rejection bypass in image optimisation, HttpOnly cookie exposure on Edge routes, cross-client response injection when self-hosting; **fixed in 15.5.29**), plus PostCSS XSS/stringify issues. Including dev tools (`pnpm audit`): 12 issues (5 high, 7 moderate), the extra ones being PostCSS 8.5.6 used by Tailwind/autoprefixer. **No critical issues.** |
| 4 | User input put into HTML unsafely | **OK** | `dangerouslySetInnerHTML` is used only for search-engine data (JSON-LD). `apps/web/components/destination/JsonLd.tsx:3` escapes `<`. `apps/web/components/Footer.tsx:228` does not escape, but it only uses `config/site.ts` values. Escape it too once that data comes from the database. React escapes everything else. No `innerHTML` and no `eval`. |
| 5 | Prices trusted from the browser | **RISK (will be critical at payment time)** | All totals come from `quoteTrip()` in the browser (`apps/web/lib/trip-price.ts`). `/api/enquiry` accepts `trip.estimate` (any non-negative number, `route.ts:33`) plus free-text `tier`, `roomType`, `hotel` and `packageSlug` (not checked against real trips). Today these are only logged, so staff must treat "estimate" as a hint, never a price. Coupon codes are public in `apps/web/data/offers.ts` and nothing checks them. Wishlist snapshots in localStorage carry a `priceFrom` that the visitor can edit. |
| 6 | Security headers / CSP | **RISK** | `apps/web/next.config.ts` has no `headers()`, and there is no middleware. The live response (checked on `/`) has no CSP, HSTS, X-Frame-Options/frame-ancestors, X-Content-Type-Options, Referrer-Policy or Permissions-Policy, and sends `X-Powered-By: Next.js`. Payment pages need a CSP that allows only `checkout.razorpay.com` and the site's own scripts. |
| 7a | Open redirects | **OK** | Redirects in `apps/web/app/packages/page.tsx` and `apps/web/app/tour-packages/page.tsx` build only internal paths (`lib/destination-links.ts listingHref` URL-encodes the query). Client navigation uses data-defined internal links. |
| 7b | Unvalidated URLs | **OK, placeholders** | External links are fixed in code: WhatsApp placeholder, `heroTrust.reviewsUrl = https://www.google.com/maps`. All use `rel="noopener noreferrer"`. |
| 7c | File uploads | **NOT PRESENT YET** | No upload handling. `lib/trip-cover-files.ts` reads the owner's own folder at build time only. |
| 8 | Images and remote hosts | **OK** | `next.config.ts` has no `remotePatterns`/`domains`, so the image optimiser serves only local `/public` files and cannot be used as an open proxy. SVG is not allowed through the optimiser. WebP only. When Supabase Storage is used, add only the exact project host and path `/storage/v1/object/public/<bucket>/**`. |
| 9a | Rate limiting / spam on `/api/enquiry` and `/api/newsletter` | **RISK** | No rate limit, no CAPTCHA, only a honeypot field. No check of `Origin` or `Content-Type`: `req.json()` parses any body, so another website can make visitors' browsers post fake leads with a hidden `text/plain` form. No body-size limit before parsing. |
| 9b | Personal data in logs | **RISK** | `apps/web/app/api/enquiry/route.ts:56` logs the full lead (name, mobile, email, message, trip) as JSON. On a hosting panel these logs are often kept, copied and visible to anyone with panel access. |
| 9c | Leads not stored | **RISK (business)** | Enquiries live only in logs. Newsletter emails and "Plan my trip" requests are lost completely, while visitors are told they were received. |
| 9d | Consent records | **RISK (legal)** | Consent is a tick box (`consent: true`) with no saved time, wording version or IP. India's DPDP Act 2023 expects you to be able to show what each person agreed to. |
| 9e | Reference numbers | **Low risk** | `ATK-` + the last 6 characters of the time (`route.ts:55`): guessable and can repeat. Fine as a display label, but never use it to look up a lead or booking without a login or secret. |
| 9f | Error messages | **OK** | Generic messages; field-level validation messages only; no stack traces returned. |
| 9g | Personal data in the browser | **Low risk** | Booking step 2 keeps name, mobile, email, city, traveller names and dates of birth in sessionStorage (cleared when the tab closes). Passport numbers are not stored (`BookingFlow.tsx:75`). Acceptable, but mention it on shared computers and clear it after booking. |
| 9h | CORS / API for apps | **NOT PRESENT YET** | Default same-site only. The phone apps will need token-based access (not cookies) on a versioned API. |
| 9i | Repo hygiene | **Minor** | Two lockfiles (root `package-lock.json` and `pnpm-lock.yaml`): installing with npm by mistake gives different versions. Side projects (`asia travels/`, `asia-journey-section*`) are tracked but not deployed. Delete them, or exclude them from the server upload. No pinned Node version for the server. |
| 9j | Search-engine blocking | **OK for now** | `app/layout.tsx:25` blocks indexing ("dev preview"). Remember to switch it at launch. |

---

## Part C: What the backend must provide

| Group | Item | Frontend screen that needs it |
|---|---|---|
| **Trip and destination data** | Destinations list and pages (intro, best time, places, FAQ, policies, theme settings, SEO) | Header menu, home sections, `/destinations/<country>` |
| | Trips with itinerary, hotels per tier, inclusions, photos, FAQ | Destination listings, trip pages, booking step 1, wishlist |
| | Prices per tier, room type and child rate; fixed departures with own prices; GST mode; discount and "was" price | Trip page booking card, booking flow, listing filters and sorting, menu "from" prices |
| | Add-ons with real prices and charging rule (per person / per room / per group) | Booking step 1 "Extras" |
| | Availability / departures (dates open, seats, cut-off days) | Date picker on the trip page and booking step 1 |
| | Themes / trip styles, offers and coupons (with server-side validation), deals and banners | Home theme rows, offers page, deal banners, payment step |
| | Search suggestions and live counts from real data | Home search bar (replaces the two MOCK endpoints) |
| | Real ratings and reviews (only from completed bookings), real "booked" counts if wanted | Cards, trip headers, home trust bar |
| | Company settings (phone, WhatsApp, address, GSTIN, payment methods, enquiry hours) | Footer, contact cards, JSON-LD, invoices |
| **Enquiries** | Save every lead (quote, callback, ask-an-expert, Plan my trip), with consent record, source and trip; spam protection and rate limit | All forms in A4 |
| | Newsletter sign-up with double opt-in and unsubscribe | Footer |
| | Lead status, assignment to staff and notes | Admin |
| **Accounts and login** | Sign-up/sign-in with email code (OTP) via Resend; later phone OTP / Google / Apple if chosen | Header "Log in", mobile tab "Account" |
| | Profile, saved travellers (passport encrypted), consents, delete-my-data request | Account pages (to be built), booking step 2 pre-fill |
| | Wishlist saved to the account and merged from the browser | Hearts, `/wishlist` |
| **Bookings** | Server-side quote (same rules as `quoteTrip`) and "hold" of a booking with a reference | Booking steps 1–3 |
| | Create booking with travellers, notes and price snapshot; statuses (pending payment → paid → confirmed with supplier → completed / cancelled) | Booking steps 3–4, "My trips" |
| | Booking documents (vouchers, invoices, tickets) | "My trips", emails |
| | Cancellation and refund requests under the published policy | "My trips" |
| **Payments (Razorpay)** | Create a Razorpay order for the amount **the server** calculated (deposit or full) | Booking step 3 |
| | Check the payment signature after checkout; process Razorpay webhooks (paid, failed, refunded) once each | Booking step 4, background |
| | Balance payments, EMI and pay-later through Razorpay; refunds; GST invoices | "My trips", admin finance |
| **Admin (staff)** | Staff login with two-step verification and roles (sales, operations, finance, admin) | New admin area |
| | Edit destinations, trips, prices, departures, add-ons, offers, photos | New admin area |
| | Leads inbox, bookings, payments, refunds, reports, audit log | New admin area |
| **Emails (Resend)** | Login codes; enquiry received (to visitor) and new lead (to sales); booking received / payment receipt / confirmation / voucher; balance reminders; cancellation and refund; newsletter double opt-in | Every form and booking step |
| | Sending domain set up with SPF, DKIM and DMARC | n/a |
| **Supplier APIs (later)** | Hotel/activity search and rates, hold/book, cancel; mapping supplier hotels to site hotels; storing supplier booking references; scheduled sync of rates | Trip pages (live prices), booking confirmation, admin |
| **Phone apps** | One versioned API (e.g. `/api/v1/...`) for the website and the iOS and Android apps: catalogue, quote, login with tokens, bookings, payments, wishlist, push tokens | iOS and Android apps; `apps/api/openapi/openapi.yaml` is a ready outline |
| **Background jobs** | Expire unpaid bookings, payment reconciliation with Razorpay, balance-due reminders, supplier sync, sitemap refresh | n/a |

---

## Part D: Hosting check (Hostinger)

**What this project needs from the web host**
- **A long-running Node.js server** (Node 20 or 22 LTS recommended). The site uses server pages, API routes, image resizing and page refresh, so it **cannot** be uploaded as plain HTML files. A static export would break the forms, redirects and images.
- **HTTPS with a valid certificate** on the real domain. Razorpay and Resend webhooks must be able to reach it.
- **Scheduled jobs** (cron), for example every few minutes: expire unpaid bookings, check payments, send reminders. Supabase's own scheduler (pg_cron and Edge Functions) can also do this.
- **Enough memory to build Next.js.** Plan for 2–4 GB of free RAM during `next build`. Alternatively, build on a PC or in GitHub Actions and upload the finished build.
- **Outbound internet access** to Supabase (HTTPS on port 443, and ports 5432/6543 for a direct database connection), Razorpay (`api.razorpay.com`) and Resend (`api.resend.com`). HTTPS-only access through Supabase's client library avoids blocked-port problems.
- **Environment variables** (secret settings) that are not stored in the code folder, a process manager that restarts the app after a crash, and logs you can control (no personal data in them).
- The database is **not** on Hostinger. Do not use Hostinger's MySQL for this project.

**Which kind of Hostinger plan can do this**

| Plan type | Can it run this site? | Notes |
|---|---|---|
| Shared web hosting (Single / Premium and similar, PHP-focused) | **No** | Built for PHP/WordPress and static files. No long-running Node process, little memory for a Next.js build. |
| Hostinger's Node.js-capable hosting (newer Business / Cloud plans that show **"Node.js" app deployment** in hPanel) | **Possibly, with limits** | Can run a Next.js app deployed from GitHub or a zip. Check the memory and process limits, whether builds run on their side, whether you can set environment variables, whether cron jobs exist, and whether outbound connections on 443 (and 5432/6543 if needed) are allowed. Good enough to start if those checks pass. |
| VPS (KVM plans) | **Yes, most control** | You get a full server: Node.js + PM2 (process manager) + Nginx + free Let's Encrypt HTTPS + crontab + firewall. About 2 vCPU / 8 GB RAM is comfortable for building and running. **But you are responsible** for security updates, SSH keys, firewall and backups of the server. |

The owner's current Hostinger plan is not visible from the code. **Please check these in the Hostinger panel (hPanel):**
1. What is the exact plan name (shown under Hosting or VPS)?
2. Under "Websites → Add website", is there a **Node.js** or **Node.js web app** option? Which Node versions can you pick?
3. How much RAM, how many CPU cores and how many "processes" does the plan allow?
4. Can you set environment variables for the app in the panel (not in a file inside the code folder)?
5. Is there a "Cron jobs" section, and can it run a command or call a URL every 5 minutes?
6. Is free SSL (HTTPS) active on the domain, and can you force HTTPS?
7. Are outgoing connections to other servers allowed (ask support specifically: HTTPS 443, and PostgreSQL ports 5432 and 6543)?
8. Can you deploy from GitHub, and where can you see the app's logs?
9. Does the plan include backups of the site files (the database backups are on Supabase)?

---

## Part E: Supabase plan (proposal only; nothing created)

**Basic rule.** Row-level security (RLS) is turned **on for every table**, and the public (anon / "publishable") key gets **no table policies at all**. The browser and the phone apps talk to **our backend**, and the backend talks to Supabase with the secret key. The only things the public key is used for are Supabase Auth (login codes) and, if wanted, reading public photos. "Own rows only" policies are still written for customer tables as a second lock, in case a key leaks or an app ever reads directly.

The existing `apps/api/prisma/schema.prisma` (about 60 tables) is a good reference: money stored as whole paise, encrypted personal data, an audit log. It can be trimmed to the tables below.

### E1–E2. Proposed tables and who may read/write

Roles: **Public** = anyone with the public key; **Customer (own)** = a signed-in customer, own rows only; **Staff** = sales/ops staff; **Admin**; **Server** = our backend with the secret key.

| Table | Main fields (plain words) | Public | Customer (own) | Staff | Admin | Server |
|---|---|---|---|---|---|---|
| `destinations` | slug, name, region, intro, best time, places, FAQ, policies, theme, SEO, GST rate, booking on/off, published | none | none | read; edit content | all | read |
| `trips` | slug, destination, title, styles, group/private, nights/days, cities, highlights, inclusions, flights included, taxes mode, discount %, "was" price, default tier, badge, status (draft/published), cover | none | none | read; edit | all | read |
| `trip_itinerary_days` | trip, day number, title, place, description, sights, meals, transfer | none | none | edit | all | read |
| `hotels` | name, city, stars, supplier hotel IDs | none | none | edit | all | read |
| `trip_hotels` | trip, tier, city, hotel, nights | none | none | edit | all | read |
| `trip_prices` | trip, tier, twin/triple/single/child-with-bed/child-no-bed in paise, currency, valid from/to | none | none | read; edit (logged) | all | read |
| `departures` | trip, date, own price, seats available, booking cut-off, status | none | none | edit | all | read; update seats |
| `add_ons` | trip, title, details, price in paise, how charged (per person / room / group), on request | none | none | edit | all | read |
| `themes`, `trip_themes` | name, slug, icon; links to trips | none | none | edit | all | read |
| `offers` / `coupons` | code, value (% or ₹), minimum amount, valid from/till, usage limit, terms | none | none | read | all | read; count use |
| `coupon_redemptions` | coupon, booking, customer, amount | none | none | read | all | insert |
| `enquiries` | kind (quote/callback/question/plan-trip), source page, trip, name, mobile, email, trip details, message, **consent text version + time**, status, assigned staff, IP hash | none | none | read; update status/notes | all | **insert only** |
| `enquiry_notes` | enquiry, staff, note, time | none | none | insert/read | all | n/a |
| `newsletter_subscribers` | email, status (pending/confirmed/unsubscribed), confirm token hash, consent time | none | none | read | all | insert/update |
| `customers` (profile, linked to Supabase Auth user) | name, mobile, email, city, marketing consent | none | read/update own (not role fields) | read | all | all |
| `saved_travellers` | customer, names, date of birth, **passport number encrypted**, nationality | none | read/write own | read (ops only) | all | all |
| `wishlist_items` | customer, trip, saved time | none | read/write own | none | read | all |
| `bookings` | reference, customer, trip, departure date, tier, room, adults/children, **price snapshot**, total, deposit, balance due date, coupon, status, idempotency key | none | **read own only** (never write) | read; update status | all | create/update |
| `booking_items` | booking, line (base, child, add-on, GST, discount), amount | none | read own | read | all | create |
| `booking_travellers` | booking, names, date of birth, passport encrypted | none | read own | read (ops) | all | create |
| `payments` | booking, Razorpay order ID, payment ID, amount (paise), method, status, signature checked, time | **none** | read own (status/amount only, through API) | read (finance) | all | **only the server writes** |
| `refunds` | payment, amount, reason, Razorpay refund ID, status | none | read own | request | approve | write |
| `webhook_events` | provider, event ID (unique), payload, received/processed time | none | none | none | read | write |
| `invoices` | booking, GST invoice number, amounts, file path | none | read own | read | all | create |
| `booking_documents` | booking, type (voucher, ticket, visa), storage path | none | read own (signed link) | upload | all | all |
| `reviews` | booking (must be completed), rating, text, moderation status | none | create own after trip | moderate | all | read published |
| `suppliers`, `supplier_bookings` | supplier name/API settings (no keys; keys stay in server secrets), supplier reference, status, raw reply | none | none | read | all | write |
| `staff_roles` | user, role (sales/ops/finance/admin) | none | none | none | all | read |
| `email_log` | template, recipient (masked), Resend message ID, status | none | none | read | all | write |
| `devices` | customer, platform, push token | none | own | none | read | all |
| `consents`, `data_requests` | what was agreed and when; delete/export requests | none | read own / create request | read | all | all |
| `settings` | GST rate, enquiry hours, payment methods, company details | none | none | read | edit | read |
| `audit_log` | who changed what and when (prices, bookings, refunds, roles) | none | none | none | read | write (no updates/deletes) |

Notes:
- Customers can **never** write to `bookings`, `payments`, `refunds`, `invoices`, `trip_prices` or `coupons`. Only the server does, after its own calculation and after checking Razorpay's signature.
- Staff permissions are checked from `staff_roles` inside the policies, and money-changing actions are written to `audit_log`.
- Login codes: use Supabase Auth's email OTP with Resend as its SMTP sender. Do not build a separate code table.

### E3. Keys: where each may and must never appear

| Key | May be used | Must NEVER appear |
|---|---|---|
| Public key (anon / "publishable") | Website browser and phone apps, **only** for Supabase Auth login and public photos. It is safe only because RLS gives it nothing. | Never treated as a secret, but never relied on for access control |
| Secret key (service role / "secret") | Only on the Hostinger server, as an environment variable, and in Supabase Edge Functions | Browser code, any `NEXT_PUBLIC_` variable, the git repository, phone apps, logs, screenshots, emails, chat |
| Database password / connection string | Only the server (if a direct DB connection is used) and the owner's password manager | Browser, repository, phone apps, shared documents |
| Razorpay Key ID | Browser (Razorpay Checkout needs it) | n/a |
| Razorpay Key Secret and Webhook Secret | Server only | Browser, repository, apps |
| Resend API key | Server only, with "sending only" permission | Browser, repository, apps |

Also: keep a `.env.example` with **names only**; have separate Supabase projects and keys for test and live; rotate a key immediately if it is ever pasted somewhere public.

### E4. Supabase Storage buckets

| Bucket | Contents | Access |
|---|---|---|
| `site-photos` | Destination and trip photos, banners | **Public read**, staff upload only |
| `booking-documents` | Vouchers, e-tickets, GST invoices | **Private**; customers get short-lived signed links through our server |
| `traveller-documents` | Passport and visa scans (only if you decide to collect them) | **Private**, ops staff only, auto-delete after the trip per policy |
| `supplier-files` / `admin-uploads` | Contracts, rate sheets, exports | **Private**, admin only |

Uploads: allow only expected file types (JPG/PNG/WebP/PDF), set a size limit per bucket, and give files random names (never the customer's name or passport number).

### E5. Supabase settings before launch

- **Mumbai region (ap-south-1)** for the live project; a separate project for testing.
- **Paid (Pro) plan** for daily backups, plus the **Point-in-Time Recovery** add-on for bookings and payments. Do one practice restore before launch.
- **Two-step login (MFA)** required for every Supabase team member, and on the Hostinger, Razorpay, Resend, GitHub and domain registrar accounts.
- **Few team members, least role.** Only the developer and owner as admins; no shared logins.
- **SSL enforced** for database connections; **network restrictions** so direct database connections come only from the Hostinger server's IP.
- **Auth settings:** email confirmation on, short OTP expiry, Supabase's auth rate limits on, unused login providers off, custom SMTP through Resend on your own domain, redirect URLs limited to your domains.
- **Data API:** expose only what is needed. Keep sensitive tables in a non-exposed schema, or rely on "no policy = no access". Run Supabase's **Security Advisor** and fix all warnings.
- Spend cap / billing alerts, log retention, and a written list of who holds which key.

---

## Part F: Questions for the owner (most important first)

1. **Which Hostinger plan do you have exactly?** Does hPanel show a "Node.js" app option, how much RAM does it have, and is it a VPS? (See the checklist in Part D.) If it is basic shared hosting, a Node.js-capable plan or a VPS is needed.
2. **How should a booking work?** Pay the full amount online and confirm instantly, pay a deposit (the site says 25%) and the balance later, or "request to book" where staff confirm hotels first and the customer pays after? Which trips, if any, can be confirmed instantly?
3. **Where do real prices come from, and who updates them?** Supplier contracts, a spreadsheet, or a supplier API? INR only? Please confirm the GST rate (5% today) and how TCS is collected, with your accountant.
4. **Company details for Razorpay, invoices and emails.** Registered company name, GSTIN, CIN, tourism registration, real phone and WhatsApp number, support email, and the final domain name.
5. **How should customers log in?** Email code only (Resend), or also mobile-number OTP (needs an SMS/WhatsApp provider and DLT registration in India), Google or Apple? Can people book as guests without an account?
6. **Where should leads go?** Only into the admin area, also by email to a sales inbox, to WhatsApp, or into a CRM (which one)? Who are the staff, and what may each person see and do?
7. **May we remove the demo numbers until real data exists?** That means ratings, review counts, "booked this week", "200,000+ travellers", sample reviews and the sale countdown. Showing invented figures to buyers is a legal risk.
8. **What are your real cancellation, refund and payment-schedule policies?** Razorpay needs published Terms, Privacy, Refund and Contact pages before it activates the account.
9. **Do you need passport numbers or scans at booking time,** or only later from the operations team? How long should they be kept after the trip?
10. **Which supplier or hotel APIs come first, and when?** For example a hotel bed-bank or a local DMC. Should live supplier prices replace your own price tables, or only check availability?
