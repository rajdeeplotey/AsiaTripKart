import { Fragment } from 'react';
import Image from '@/components/ui/Image';
import { Poppins } from 'next/font/google';
import { Bell, FileText, Gift, Headphones, Play, Tag } from 'lucide-react';
import { SITE } from '@/config/site';
import { deals, type Deal } from '@/data/deals';
import { OFFERS } from '@/data/offers';
import { activities } from '@/lib/content';
import { photo } from '@/lib/images';
import { AppBannerCard } from './AppBannerCard';
import s from './app-banner.module.css';

// The layout loads Poppins 400–700 upright (--aj-sans); the heading's "App" needs the real 600 italic.
const poppinsItalic = Poppins({ subsets: ['latin'], weight: ['600'], style: ['italic'], display: 'swap' });

// `short` is the chip text on phones (max-width: 640px).
const FEATURES = [
  { icon: Tag, label: 'App-only deals', short: 'App-only deals' },
  { icon: FileText, label: 'Offline itinerary and tickets', short: 'Offline tickets' },
  { icon: Headphones, label: '24×7 trip support', short: '24×7 support' },
];

// Mockup tiles: our destination photos cropped below their lettering (public/images/app-banner/, from the
// owner-supplied posters public/thailand.jpeg, bali.jpeg, veitnam.jpeg and dubai.jpeg).
const TRENDING = [
  { name: 'Thailand', src: '/images/app-banner/thailand.webp' },
  { name: 'Bali', src: '/images/app-banner/bali.webp' },
  { name: 'Vietnam', src: '/images/app-banner/vietnam.webp' },
  { name: 'Dubai', src: '/images/app-banner/dubai.webp' },
];

const CATEGORIES = ['Beaches', 'Honeymoon', 'Family'];

/* ---------- Mockup content from our live data (data/offers.ts, data/deals.ts, lib/content.ts) ---------- */

/** "Maldives," → "Maldives" */
const dealPlace = (d: Deal) => (d.headline ?? d.badge ?? '').replace(/[,\s]+$/, '');
const dealById = (id: string) => deals.find((d) => d.id === id);

/** Promo strip: our featured offer while it is valid; no strip without one. */
function currentPromo() {
  const today = new Date().toISOString().slice(0, 10);
  const o = OFFERS.find((x) => x.featured && x.image && x.validTill >= today);
  return o?.image ? { line: o.headline, headline: `${o.pre} ${o.figure}`, image: o.image, focus: o.imageFocus } : null;
}

/** The two offer labels beside the phone. A label hides when its deal (or the deal's offer) is gone. */
function offerLabels() {
  const bali = dealById('bali');
  const maldives = dealById('maldives');
  return {
    // "Buy 1 Get 1 Free · Bali": the Bali deal's highlight.
    left: bali?.highlight ? `${bali.highlight} · ${dealPlace(bali)}` : null,
    // "Free sunset cruise · Maldives": the Maldives deal's offer, without its conditions ("… on stays of 4+ nights").
    right: maldives?.offer ? `${maldives.offer.split(/\s+on\s+/)[0]} · ${dealPlace(maldives)}` : null,
  };
}

/** "Deals for you": the first two live deals with a highlight (destination + offer name). */
const DEAL_ROWS = deals.filter((d) => d.highlight).slice(0, 2);

/** "Popular experiences": our first two activities, named by the part before " with ", ": " or " & ". */
const EXPERIENCES = activities.slice(0, 2).map((a) => ({ name: a.title.split(/\s+with\s+|:\s|\s+&\s+/)[0], photo: photo(a.photo) }));

/*
 * Stores. Until a store URL is set in config/site.ts, its button is a plain white "Coming soon on …" label (generic
 * phone / play shapes, no store logos). Once set, the button becomes the OFFICIAL badge, unmodified, linking to the store:
 * - app-store-badge.svg: Apple "Download on the App Store", black, US/UK English, from the App Store marketing
 *   guidelines (https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg).
 * - google-play-badge.png: Google "Get it on Google Play", English, from https://play.google.com/intl/en_us/badges/.
 *   The PNG carries Google's clear space as transparent padding (badge 564 × 168 inside 646 × 250); the CSS sizes the
 *   file so the visible badge matches Apple's height and cancels the padding. Never redraw, recolour or stretch either.
 *
 * TODO (launch): add a QR code labelled "Scan to download" beside the badges (desktop only), and the real store rating
 * once there is one.
 */
const STORES = [
  { key: 'apple', name: 'App Store', badge: { alt: 'Download on the App Store', src: '/images/stores/app-store-badge.svg', width: 120, height: 40 }, href: SITE.appStoreUrl },
  { key: 'google', name: 'Google Play', badge: { alt: 'Get it on Google Play', src: '/images/stores/google-play-badge.png', width: 646, height: 250 }, href: SITE.playStoreUrl },
] as const;

/** Homepage app download banner, above the footer. */
export function AppBanner() {
  return (
    <section className={s.section} aria-labelledby="app-banner-title">
      <div className="container-av">
        <AppBannerCard className={s.card} playingClass={s.isPlaying} doneClass={s.isDone}>
          <div className={s.text}>
            <h2 id="app-banner-title" className={s.title}>
              <span className={s.line1}>Download</span>
              <span className={s.line2}>
                <span>Asia</span>Trip<span>Kart</span> <i className={poppinsItalic.className}>App</i>
              </span>
            </h2>
            <p className={s.sub}>Your Asia trip, now in your pocket</p>
            {SITE.appOffer && (
              <p className={s.offer}>
                <Gift aria-hidden strokeWidth={2} />
                {SITE.appOffer}
              </p>
            )}
          </div>

          <Phone />

          <div className={s.side}>
            <ul className={s.features}>
              {FEATURES.map(({ icon: I, label, short }) => (
                <li key={label}>
                  <span className={s.featureIcon} aria-hidden>
                    <I strokeWidth={1.8} />
                  </span>
                  <span className={s.featureLong}>{label}</span>
                  <span className={s.featureShort}>{short}</span>
                </li>
              ))}
            </ul>

            <div className={s.stores}>
              {STORES.map((st) =>
                st.href ? (
                  <a key={st.key} href={st.href} target="_blank" rel="noopener" className={`${s.badge} ${st.key === 'google' ? s.badgeGoogle : ''}`}>
                    <Image src={st.badge.src} alt={st.badge.alt} width={st.badge.width} height={st.badge.height} unoptimized className={s.badgeImg} />
                  </a>
                ) : (
                  <Fragment key={st.key}>
                    {/* Desktop and tablet: white "Coming soon on …" button. */}
                    <span className={s.soon}>
                      {st.key === 'apple' ? <span className={s.soonPhone} aria-hidden /> : <Play aria-hidden className={s.soonPlay} fill="currentColor" strokeWidth={0} />}
                      <span className={s.soonText}>
                        <small>Coming soon on</small>
                        {st.name}
                      </span>
                    </span>
                    {/* Phones: the official badge, not a link yet ("Coming soon" sits under the badges). */}
                    <span className={`${s.badge} ${s.badgeMobile} ${st.key === 'google' ? s.badgeGoogle : ''}`}>
                      <Image src={st.badge.src} alt={st.badge.alt} width={st.badge.width} height={st.badge.height} unoptimized className={s.badgeImg} />
                    </span>
                  </Fragment>
                ),
              )}
            </div>

            {/* Phones only: the real store rating, or "Coming soon" until there is one (never a made-up number). */}
            <p className={s.rating}>
              {SITE.appRating ? (
                <>
                  <span className={s.stars} aria-hidden>
                    {'★'.repeat(Math.round(SITE.appRating.value))}
                    <span className={s.starsOff}>{'★'.repeat(5 - Math.round(SITE.appRating.value))}</span>
                  </span>
                  <span>
                    {SITE.appRating.value.toFixed(1)} on {SITE.appRating.store}
                    <span className="sr-only"> (rated {SITE.appRating.value.toFixed(1)} out of 5)</span>
                  </span>
                </>
              ) : (
                'Coming soon'
              )}
            </p>
          </div>
        </AppBannerCard>
      </div>
    </section>
  );
}

/**
 * Phone mockup, built in HTML/CSS and decorative (aria-hidden), plus the two offer labels beside it, whose text is
 * readable. The app header (logo + bell) stays fixed; the column under it is what scrolls in the animation.
 */
function Phone() {
  const promo = currentPromo();
  const labels = offerLabels();

  return (
    <div className={s.phoneWrap}>
      <div className={s.phone} aria-hidden>
        <div className={s.screen}>
          <span className={s.island} />
          <div className={s.appBar}>
            {/* Images in the screen: sizes = 2× the largest displayed width (desktop), quality 90; every source is bigger. */}
            <Image src="/brand/asiatripkart-horizontal-white.png" alt="" width={1600} height={196} sizes="184px" quality={90} className={s.appLogo} />
            <span className={s.bell} data-anim="bell">
              <Bell className={s.bellIcon} strokeWidth={2} />
              <i className={s.bellDot} />
              <i className={s.bellWave} />
              <i className={`${s.bellWave} ${s.bellWave2}`} />
            </span>
          </div>

          <div className={s.view}>
            <i className={s.scrollbar} />
            <div className={`${s.feed} ${promo ? '' : s.feedNoPromo}`} data-anim="feed">
              <div className={s.appHero}>
                <p className={s.appHello}>Where to next?</p>
                <div className={s.appSearch}>Search Bali, Dubai, Japan…</div>
              </div>

              {promo && (
                <div className={s.promoWrap}>
                  <div className={s.promo}>
                    <Image src={promo.image} alt="" fill sizes="356px" quality={90} className={s.promoImg} style={{ objectPosition: promo.focus }} />
                    <span className={s.promoLine}>{promo.line}</span>
                    <b className={s.promoHeadline}>{promo.headline}</b>
                  </div>
                </div>
              )}

              <div className={s.chips}>
                {CATEGORIES.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>

              <div className={s.appBody}>
                <div className={s.appRow}>
                  <span>Trending now</span>
                  <span className={s.appSeeAll}>See all</span>
                </div>
                <div className={s.appGrid}>
                  {TRENDING.map((t) => {
                    const tile = (
                      <div className={s.appTile}>
                        {/* Tiles are 85.5px wide at most (sources are 360px; Next never upscales them). */}
                        <Image src={t.src} alt="" fill sizes="172px" quality={90} className={s.appTileImg} />
                        <span>{t.name}</span>
                        {t.name === 'Bali' && labels.left && <i className={s.ring} />}
                      </div>
                    );
                    // The Bali tile is "tapped" before its label peels out (only when that label shows).
                    return t.name === 'Bali' && labels.left ? (
                      <div key={t.name} className={s.liftCell}>
                        <i className={s.liftShadow} />
                        {tile}
                      </div>
                    ) : (
                      <Fragment key={t.name}>{tile}</Fragment>
                    );
                  })}
                </div>
              </div>

              {DEAL_ROWS.length > 0 && (
                <div className={s.feedSection}>
                  <div className={s.appRow}>
                    <span>Deals for you</span>
                    <span className={s.appSeeAll}>See all</span>
                  </div>
                  <div className={s.dealRows}>
                    {DEAL_ROWS.map((d) => (
                      <div key={d.id} className={s.dealRow}>
                        <span className={s.dealThumb}>
                          <Image src={d.image} alt="" fill sizes="80px" quality={90} className={s.appTileImg} />
                        </span>
                        <span className={s.dealText}>
                          <b>{dealPlace(d)}</b>
                          {d.highlight}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className={`${s.feedSection} ${s.feedLast}`}>
                <div className={s.appRow}>
                  <span>Popular experiences</span>
                  <span className={s.appSeeAll}>See all</span>
                </div>
                <div className={s.appGrid}>
                  {EXPERIENCES.map((x) => (
                    <div key={x.name} className={s.appTile}>
                      <Image src={x.photo.src} alt="" fill sizes="172px" quality={90} className={s.appTileImg} />
                      <span className={s.expName}>{x.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {labels.left && (
        <span className={`${s.label} ${s.labelLeft}`}>
          <span className={s.labelText}>{labels.left}</span>
          <span className={s.shine} aria-hidden />
        </span>
      )}
      {labels.right && (
        <span className={`${s.label} ${s.labelRight}`} data-anim="from-bell">
          <span className={s.labelText}>{labels.right}</span>
        </span>
      )}
    </div>
  );
}
