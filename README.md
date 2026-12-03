# AsiaTripKart

A travel website for holidays across Asia: destination pages, trip pages with day-by-day itineraries, hotel tiers
and prices, offers, a wishlist and a step-by-step booking flow. Built with Next.js 15, React 19 and Tailwind CSS, in a
pnpm monorepo (the website is `apps/web`).

**UI showcase, backend not included.** This branch is the finished front end only. Trips and prices come from sample
data files in `apps/web/data`; forms do not send anything anywhere, and no booking or payment is taken.

## Run it

Needs Node.js 20 or newer.

```
corepack enable
corepack pnpm install
npm run dev
```

Run these in the project root (this folder). Then open **http://localhost:3000**.

Good pages to look at: the homepage, `/destinations/thailand`, a Thailand trip page, and its "Book now" flow.

Earlier planning notes: `docs/planning-notes.md`.
