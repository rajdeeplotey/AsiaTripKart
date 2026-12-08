'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { ArrowLeftRight, Check, ChevronDown, Heart, Share, Trash2 } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { QuoteDialog } from '@/components/destination/QuoteCard';
import g from '@/components/glass/glass.module.css';
import { PHONE_BANNER_SIZES } from '@/components/glass/phone-sizes';
import { usePhotoGlass } from '@/components/glass/use-photo-glass';
import { useSheet } from '@/components/glass/use-sheet';
import { useStuck } from '@/components/glass/use-stuck';
import type { ListingTrip } from '@/components/tour-packages/filters';
import { TopPickCards } from '@/components/tour-packages/TopPickCards';
import { cardName } from '@/lib/card-name';
import type { PhoneBanner } from '@/lib/phone-banner';
import type { WishItem } from '@/lib/wishlist';
import { HeartButton } from './HeartButton';
import { inr, SORT_OPTIONS, useCardRemoval, useWishlistPage, type Snap } from './use-wishlist-page';
import { ClearWishlistDialog } from './WishlistView';
import w from './wishlist-phone.module.css';

/** The sort's words on the bar (short, and one word on the narrowest phones); the picker keeps the full words. */
const SHORT: Record<string, [string, string]> = { recent: ['Recently saved', 'Recent'], price: ['Lowest price', 'Price'], duration: ['Shortest', 'Length'] };
const trips = (n: number) => `${n} ${n === 1 ? 'trip' : 'trips'}`;
const nights = (n: number) => `${n} ${n === 1 ? 'night' : 'nights'}`;

type Props = { shared: Snap[]; ideas: ListingTrip[]; banner: PhoneBanner };

/**
 * /wishlist under 1024px: the phone design "Wishlist · A · Glass". Only the look is new: sort, compare, share, remove
 * (heart, swipe, Undo), clear all, the trips a friend shared and the quote dialog are the page's own
 * (use-wishlist-page.ts, shared with the computer view). The saved trips stay where they always were: this browser,
 * and the customer's account when signed in (lib/wishlist.ts).
 */
export function WishlistPhone({ shared, ideas, banner }: Props) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const page = useWishlistPage(shared, 2);
  const { items, count, ready, sorted, sharedNew, compared, notice } = page;
  const [comparing, setComparing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [quote, setQuote] = useState<{ title: string }[] | null>(null);
  const sheet = useSheet();
  const { mark, bar, stuck } = useStuck();
  usePhotoGlass(rootRef, [ready, sorted, sharedNew.length, comparing]);

  const latest = items.reduce<WishItem | null>((a, b) => (!a || b.savedAt > a.savedAt ? b : a), null);
  const lowest = items.length ? Math.min(...items.map((x) => x.priceFrom)) : 0;
  const stopComparing = () => { setComparing(false); page.setCompare([]); };
  const pairReady = comparing && compared.length === 2;

  let body: React.ReactNode;
  if (!ready) {
    body = (
      <div aria-busy="true">
        <Banner id={id} photo={null} eyebrow="Wishlist" lead="Saved" accent="trips" line="" />
        <div className={w.pad}><ul className={w.wg} aria-hidden>{[0, 1].map((i) => <li key={i} className={w.skel} />)}</ul></div>
      </div>
    );
  } else if (count === 0 && !sharedNew.length) {
    body = (
      <>
        <Banner id={id} photo={banner} eyebrow="Wishlist" lead="Save trips" accent="you like" line="Tap the heart on any trip and it will wait for you here." />
        <div className={w.pad}>
          <Link href="/tour-packages" className={`${w.big} ${w.lift}`}>Explore trips</Link>
          {ideas.length > 0 && (
            <section aria-labelledby={`${id}-pop`}>
              <div className={w.shRow}>
                <h2 id={`${id}-pop`} className={w.sh2}>Popular <em>right now</em></h2>
                <Link href="/tour-packages" className={w.link}>See all</Link>
              </div>
              <TopPickCards trips={ideas} idBase={`${id}-pop`} />
            </section>
          )}
        </div>
      </>
    );
  } else {
    body = (
      <>
        {count > 0 ? (
          <Banner
            id={id} photo={latest ? { src: latest.image, position: '50% 50%' } : banner} eyebrow="Wishlist" lead="Saved" accent="trips"
            line={`${trips(count)} saved · from ${inr(lowest)}`} counter={count}
          />
        ) : (
          <Banner id={id} photo={banner} eyebrow="Wishlist" lead="Shared" accent="with you" line={`${trips(sharedNew.length)} from a friend’s wishlist.`} />
        )}
        <div className={w.pad}>
          {count > 0 ? (
            <>
              <div ref={mark} aria-hidden />
              <div ref={bar} className={`${w.stk} ${stuck ? g.strip : ''}`}>
                <div className={`${w.wt} ${g.control}`} role="group" aria-label="Saved trips: sort, compare, share">
                  <label className={w.part}>
                    <span className={w.partText}><span className={w.wide}>{SHORT[page.sort]?.[0]}</span><span className={w.narrow}>{SHORT[page.sort]?.[1]}</span></span>
                    <ChevronDown size={14} aria-hidden />
                    <select className={w.sortSel} value={page.sort} aria-label="Sort saved trips" onChange={(e) => page.setSort(e.target.value as typeof page.sort)}>
                      {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </label>
                  <button type="button" className={w.part} aria-pressed={comparing} disabled={count < 2} onClick={() => (comparing ? stopComparing() : setComparing(true))}>
                    <ArrowLeftRight size={14} aria-hidden /><span className={w.partText}>Compare</span>
                  </button>
                  <button type="button" className={w.part} onClick={() => void page.share()}>
                    {page.copied ? <Check size={14} aria-hidden /> : <Share size={14} aria-hidden />}<span className={w.partText}>{page.copied ? 'Copied' : 'Share'}</span>
                  </button>
                </div>
              </div>
              <p className={comparing && !pairReady ? w.hint : w.sr} aria-live="polite">
                {comparing ? (compared.length === 2 ? '2 trips chosen.' : compared.length === 1 ? 'Choose one more trip.' : 'Choose two trips to compare.') : ''}
              </p>
            </>
          ) : (
            <button type="button" className={`${w.big} ${w.lift}`} onClick={page.saveShared}>Save all to my wishlist</button>
          )}

          {count > 0 && sharedNew.length > 0 && (
            <section aria-labelledby={`${id}-shared`}>
              <h2 id={`${id}-shared`} className={w.sh2}>Shared <em>with you</em></h2>
              <p className={w.line}>{trips(sharedNew.length)} from a friend’s wishlist.</p>
              <ul className={w.wg}>{sharedNew.map((it) => <Card key={it.id} item={it} saved={false} />)}</ul>
              <button type="button" className={`${w.big} ${w.white}`} style={{ marginTop: 12 }} onClick={page.saveShared}>Save all to my wishlist</button>
              <h2 className={w.sh2}>Your <em>saved trips</em></h2>
            </section>
          )}
          {count === 0 && <ul className={w.wg} style={{ marginTop: 14 }}>{sharedNew.map((it) => <Card key={it.id} item={it} saved={false} />)}</ul>}

          {count > 0 && (
            <>
              <h2 className={w.sr}>Your saved trips</h2>
              <ul className={w.wg}>
                {sorted.map((it) => {
                  const chosen = page.compare.includes(it.id);
                  return (
                    <Card
                      key={it.id} item={it} saved
                      compare={comparing ? { chosen, blocked: !chosen && page.compare.length >= 2, toggle: () => page.toggleCompare(it.id, !chosen) } : undefined}
                    />
                  );
                })}
              </ul>

              <section className={w.qg} aria-labelledby={`${id}-q`} data-photo>
                <Image src={banner.src} alt="" fill sizes="(min-width: 1024px) 16px, 100vw" style={{ objectPosition: '50% 70%' }} />
                <div className={`${w.qcap} ${g.caption}`} data-glass="caption">
                  <h2 id={`${id}-q`}>Like these trips?</h2>
                  <p>{count === 1 ? 'Get a free quote for this trip, with dates and prices for your group.' : `Get one free quote for all ${count}, with dates and prices for your group.`}</p>
                  <button type="button" className={w.big} onClick={() => setQuote(items)}>Get a free quote</button>
                </div>
              </section>
              <p className={w.tip}>
                Tap a heart to remove a trip.
                <button type="button" className={w.link} onClick={() => setConfirm(true)}>Clear all</button>
              </p>
            </>
          )}
          {pairReady && <div className={w.cbarSpace} aria-hidden />}
        </div>
      </>
    );
  }

  return (
    <div ref={rootRef} className={w.root} data-wish-glass>
      {body}
      <p className={w.sr} role="status">{notice}</p>

      {pairReady && (
        <div className={w.cbar} role="region" aria-label="Compare trips">
          <p>2 trips chosen</p>
          <button type="button" className={w.cbarBtn} aria-haspopup="dialog" onClick={() => { sheet.open(); page.trackCompare(2); }}>Compare now</button>
        </div>
      )}

      <dialog ref={sheet.ref} className={`${w.sheet} ${g.sheet}`} aria-labelledby={`${id}-cmp`} onClick={sheet.onClick}>
        <span className={w.grab} aria-hidden />
        <div className={w.sh}>
          <h2 id={`${id}-cmp`}>Compare trips</h2>
          <button type="button" className={w.link} onClick={() => sheet.close()}>Close</button>
        </div>
        <div className={w.cmp}>
          {compared.map((p) => (
            <div key={p.id} className={w.cmpCol}>
              <span className={w.cmpPh}><Image src={p.image} alt="" fill sizes="(min-width: 1024px) 16px, 50vw" /></span>
              <h3>{cardName(p.title, p.country)}</h3>
              <dl>
                <dt>Trip length</dt><dd>{nights(p.nights)}</dd>
                <dt>Places</dt><dd>{p.cities.join(' · ')}</dd>
                <dt>Price from</dt><dd className={w.p}>{inr(p.priceFrom)}</dd>
              </dl>
              <Link href={p.href} className={w.big}>View trip</Link>
            </div>
          ))}
        </div>
        <button type="button" className={`${w.big} ${w.white}`} onClick={() => { const both = compared; sheet.close(() => setQuote(both)); }}>Get a quote for both</button>
      </dialog>

      <ClearWishlistDialog open={confirm} count={count} onClose={() => setConfirm(false)} onClear={() => { stopComparing(); page.clearAll(); }} />
      <QuoteDialog open={!!quote} onClose={() => setQuote(null)} source="wishlist" prefill={{ note: page.quoteNote(quote ?? items) }} />
    </div>
  );
}

/** The photo banner with its glass caption and, with saved trips, the round counter. */
function Banner({ id, photo, eyebrow, lead, accent, line, counter }: {
  id: string; photo: PhoneBanner | null; eyebrow: string; lead: string; accent: string; line: string; counter?: number;
}) {
  return (
    <section className={w.ban} aria-labelledby={`${id}-h1`} data-photo>
      {photo && <Image src={photo.src} alt="" fill priority fetchPriority="high" sizes={PHONE_BANNER_SIZES} style={{ objectPosition: photo.position }} />}
      <div className={`${w.cap} ${g.caption}`} data-glass="caption">
        <div className={w.capText}>
          <p className={w.eyb}>{eyebrow}</p>
          <h1 id={`${id}-h1`} className={w.t1}>{lead} <em>{accent}</em></h1>
          <p className={w.sub}>{line}</p>
        </div>
        {counter != null && (
          <p className={`${w.cd} ${g.pill}`} data-glass="pill">
            <Heart size={18} fill="currentColor" strokeWidth={0} aria-hidden />
            <b>{counter}</b>
            <span className={w.sr}>{counter === 1 ? 'trip saved' : 'trips saved'}</span>
          </p>
        )}
      </div>
    </section>
  );
}

/** A saved (or shared) trip: photo, heart, glass caption. Comparing: a tap chooses it instead of opening it. */
function Card({ item, saved, compare }: { item: Snap; saved: boolean; compare?: { chosen: boolean; blocked: boolean; toggle: () => void } }) {
  const nameId = `wc-${item.id}`;
  const { x, leaving, removeAnimated, swipe } = useCardRemoval(item.id, saved);
  return (
    <li className={w.cell} data-chosen={compare?.chosen || undefined} data-leaving={leaving || undefined}>
      {saved && (
        <button type="button" className={w.swipeAction} tabIndex={x ? 0 : -1} aria-hidden={!x} onClick={removeAnimated}>
          <Trash2 aria-hidden size={18} /> Remove
        </button>
      )}
      <div className={w.wc} data-photo style={x ? { transform: `translateX(${x}px)` } : undefined} {...swipe}>
        <Image src={item.image} alt="" fill sizes="(min-width: 1024px) 16px, (min-width: 600px) 33vw, 50vw" />
        {compare ? (
          <button
            type="button" className={w.cover} aria-pressed={compare.chosen} aria-disabled={compare.blocked || undefined}
            aria-label={`Compare ${cardName(item.title, item.country)}`} onClick={() => { if (!compare.blocked) compare.toggle(); }}
          />
        ) : (
          <Link href={item.href} className={w.cover} aria-labelledby={nameId} />
        )}
        {compare && <span className={w.ck} aria-hidden><Check size={15} strokeWidth={2.6} /></span>}
        <span className={w.whb}>
          <HeartButton item={item} size={15} className={w.whbBtn} onRemove={saved ? removeAnimated : undefined} />
        </span>
        <div className={`${w.wcap} ${g.caption}`} data-glass="caption">
          <p className={w.k}>{item.country} · {nights(item.nights)}</p>
          <h3 id={nameId} className={w.nm}>{cardName(item.title, item.country)}</h3>
          <p className={w.pr}>from <b>{inr(item.priceFrom)}</b></p>
        </div>
      </div>
    </li>
  );
}
