'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { ArrowRight, Check, Share2, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import { listingHref } from '@/lib/destination-links';
import { useWishlist, wishlist, type WishItem } from '@/lib/wishlist';
import { QuoteDialog } from '@/components/destination/QuoteCard';
import { Dialog } from '@/components/destination/ui/Dialog';
import { HeartButton } from './HeartButton';
import u from '@/components/destination/ui/ui.module.css';
import card from '@/components/destination/card.module.css';
import list from '@/components/destination/listing/listing.module.css';
import s from './wishlist-page.module.css';

type Snap = Omit<WishItem, 'savedAt'>;
type Sort = 'recent' | 'price' | 'duration';
const INR = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const inr = (n: number) => `₹${INR.format(n)}`;
const POPULAR = ['Thailand', 'Bali', 'Vietnam', 'Japan', 'Maldives', 'Dubai'];
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A saved (or shared) trip in the site's package-card style. Phones: swipe left to reveal "Remove". */
function WishCard({ item, saved, compare }: { item: Snap; saved: boolean; compare?: { checked: boolean; disabled: boolean; onChange: (on: boolean) => void } }) {
  const [leaving, setLeaving] = useState(false);
  const [x, setX] = useState(0);
  const drag = useRef<{ x0: number; y0: number; base: number; horizontal: boolean | null } | null>(null);

  const removeAnimated = () => {
    if (reduced()) { wishlist.remove(item.id); return; }
    setLeaving(true);
    window.setTimeout(() => wishlist.remove(item.id), 280);
  };

  // Touch swipe (pan-y stays native, so vertical scrolling is unaffected).
  const onDown = (e: React.PointerEvent) => { if (!saved || e.pointerType === 'mouse') return; drag.current = { x0: e.clientX, y0: e.clientY, base: x, horizontal: null }; };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (d.horizontal === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) d.horizontal = Math.abs(dx) > Math.abs(dy);
    if (d.horizontal) setX(Math.max(-96, Math.min(0, d.base + dx)));
  };
  const onUp = () => { const d = drag.current; drag.current = null; if (d?.horizontal) setX(x < -48 ? -96 : 0); };

  return (
    <div className={`${s.swipe} ${leaving ? s.leaving : ''}`}>
      {saved && (
        <button type="button" className={s.swipeAction} tabIndex={x ? 0 : -1} aria-hidden={!x} onClick={removeAnimated}>
          <Trash2 aria-hidden size={20} /> Remove
        </button>
      )}
      <article
        className={`${card.card} ${card.grid} ${s.cardInner}`}
        style={x ? { transform: `translateX(${x}px)` } : undefined}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        aria-labelledby={`w-${item.id}`}
      >
        <div className={card.media}>
          <div className={`${card.slide} ${u.shimmer}`} style={{ position: 'absolute', inset: 0 }}>
            <Image src={item.image} alt={item.imageAlt ?? ''} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 48vw, 100vw" className={card.mainPhoto} />
          </div>
          {item.badge && <span className={card.badge}>{item.badge}</span>}
          {saved ? (
            <HeartButton item={item} className={card.heart} onRemove={removeAnimated} />
          ) : (
            <HeartButton item={item} className={card.heart} />
          )}
        </div>
        <div className={card.body}>
          <ul className={card.chips} aria-label="Trip facts">
            <li className={`${u.pill} ${u.pillGreen}`}>{item.nights}N / {item.days}D</li>
            <li className={u.pill}>{item.country}</li>
          </ul>
          <h3 id={`w-${item.id}`} className={card.title}>
            <Link href={item.href} className={card.stretched}>{item.title}</Link>
          </h3>
          <p className={card.route}>{item.cities.join(' · ')}</p>
          <div className={card.foot}>
            <div className={card.price}>
              <p className={card.now}><small>From</small> <strong>{inr(item.priceFrom)}</strong> <small>per adult</small></p>
              <p className={card.terms}>on twin sharing</p>
            </div>
            <div className={card.actions}>
              <Link href={item.href} className={`${u.btn} ${u.btnPrimary} ${u.btnSm} ${u.btnArrow}`}>View trip <ArrowRight aria-hidden size={16} /></Link>
              {compare && (
                <label className={card.compare}>
                  <input type="checkbox" checked={compare.checked} disabled={compare.disabled && !compare.checked} onChange={(e) => compare.onChange(e.target.checked)} /> Compare
                </label>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

function EmptyState() {
  return (
    <div className={s.empty}>
      <svg viewBox="0 0 120 108" width="120" height="108" aria-hidden className={s.emptyArt}>
        <path d="M60 100S10 70 10 36C10 20 22 8 37 8c10 0 18 5 23 13 5-8 13-13 23-13 15 0 27 12 27 28 0 34-50 64-50 64z" fill="color-mix(in srgb, var(--brand-gold) 22%, transparent)" stroke="var(--brand-gold)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M38 24c-8 0-14 6-14 14" fill="none" stroke="var(--surface)" strokeWidth="4" strokeLinecap="round" opacity=".8" />
      </svg>
      <h2>No saved trips yet</h2>
      <p>Tap ♡ on any trip to save it here.</p>
      <Link href="/destinations/thailand" className={`${u.btn} ${u.btnPrimary} ${u.btnArrow}`}>Explore Thailand trips <ArrowRight aria-hidden size={17} /></Link>
      <p className={s.popularLabel}>Popular destinations</p>
      <ul className={s.popular}>
        {POPULAR.map((d) => <li key={d}><Link href={listingHref(d)}>{d}</Link></li>)}
      </ul>
    </div>
  );
}

export function WishlistView({ shared }: { shared: Snap[] }) {
  const { items, count, isSaved, addMany } = useWishlist();
  const [ready, setReady] = useState(false);
  const [sort, setSort] = useState<Sort>('recent');
  const [confirm, setConfirm] = useState(false);
  const [quote, setQuote] = useState(false);
  const [copied, setCopied] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => setReady(true), []);

  const sorted = useMemo(() => {
    const out = [...items];
    if (sort === 'price') out.sort((a, b) => a.priceFrom - b.priceFrom);
    else if (sort === 'duration') out.sort((a, b) => a.nights - b.nights || a.priceFrom - b.priceFrom);
    else out.sort((a, b) => b.savedAt - a.savedAt);
    return out;
  }, [items, sort]);
  const sharedNew = shared.filter((x) => !isSaved(x.id));
  const compared = compare.map((id) => items.find((x) => x.id === id)).filter((x): x is WishItem => !!x);
  useEffect(() => setCompare((c) => c.filter((id) => items.some((x) => x.id === id))), [items]);

  const share = async () => {
    const url = `${window.location.origin}/wishlist?ids=${items.map((x) => x.id).join(',')}`;
    track('wishlist_share', { count });
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: 'My AsiaTripKart wishlist', url }); } catch { /* cancelled */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };

  const note = `Quote for my saved trips: ${items.map((x) => x.title).join('; ')}`;

  return (
    <div className={s.page}>
      <div className="container-av">
        <header className={s.head}>
          <p className={u.kicker}>Saved trips</p>
          <h1 className={s.title}>Your <em>wishlist</em></h1>
          <p className={s.count} aria-live="polite">{ready ? `${count} saved ${count === 1 ? 'trip' : 'trips'}` : ' '}</p>
        </header>

        {sharedNew.length > 0 && (
          <section className={s.shared} aria-labelledby="shared-title">
            <div className={s.sharedHead}>
              <div>
                <h2 id="shared-title">Shared with you</h2>
                <p>{sharedNew.length} {sharedNew.length === 1 ? 'trip' : 'trips'} from a friend’s wishlist.</p>
              </div>
              <button type="button" className={`${u.btn} ${u.btnPrimary}`} onClick={() => { const n = addMany(sharedNew); setNotice(`${n} ${n === 1 ? 'trip' : 'trips'} saved to your wishlist`); track('wishlist_save_shared', { count: n }); }}>
                Save all to my wishlist
              </button>
            </div>
            <div className={s.grid}>{sharedNew.map((it) => <WishCard key={it.id} item={it} saved={false} />)}</div>
          </section>
        )}
        <p className="sr-only" role="status">{notice}</p>

        {!ready ? (
          <div className={s.grid} aria-hidden>{[0, 1, 2].map((i) => <div key={i} className={`${s.skeleton} ${u.shimmer}`} />)}</div>
        ) : count === 0 ? (
          sharedNew.length ? null : <EmptyState />
        ) : (
          <>
            <div className={s.actions}>
              <label className={s.sort}>
                <span>Sort</span>
                <select className={u.select} value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="recent">Recently saved</option>
                  <option value="price">Price: low to high</option>
                  <option value="duration">Duration</option>
                </select>
              </label>
              <button type="button" className={`${u.btn} ${u.btnOutline} ${u.btnSm}`} onClick={share}>
                {copied ? <Check aria-hidden size={16} /> : <Share2 aria-hidden size={16} />} {copied ? 'Link copied' : 'Share wishlist'}
              </button>
              <button type="button" className={`${u.btn} ${u.btnSm} ${s.clear}`} onClick={() => setConfirm(true)}>
                <Trash2 aria-hidden size={16} /> Clear all
              </button>
              <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnSm} ${s.quoteDesktop}`} onClick={() => setQuote(true)}>Get a quote for my saved trips</button>
            </div>
            <p className={s.hint}>Tip: tick “Compare” on up to 3 trips to see them side by side.</p>
            <h2 className="sr-only">Your saved trips</h2>
            <div className={s.grid}>
              {sorted.map((it) => (
                <WishCard
                  key={it.id} item={it} saved
                  compare={{ checked: compare.includes(it.id), disabled: compare.length >= 3, onChange: (on) => setCompare(on ? [...compare, it.id] : compare.filter((x) => x !== it.id)) }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {compared.length > 0 && (
        <div className={`${list.tray} ${s.tray}`} role="region" aria-label="Compare trips">
          <ul>
            {compared.map((p) => (
              <li key={p.id}>
                <span className={list.trayThumb}><Image src={p.image} alt="" fill sizes="56px" /></span>
                <span className={list.trayName}>{p.title}</span>
                <button type="button" aria-label={`Remove ${p.title} from compare`} onClick={() => setCompare(compare.filter((x) => x !== p.id))}><X aria-hidden size={14} /></button>
              </li>
            ))}
          </ul>
          <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnSm}`} disabled={compared.length < 2} onClick={() => { setCompareOpen(true); track('compare_open', { count: compared.length, page: 'wishlist' }); }}>
            {compared.length < 2 ? 'Pick 1 more' : `Compare (${compared.length})`}
          </button>
        </div>
      )}
      <Dialog open={compareOpen} onClose={() => setCompareOpen(false)} title={`Compare ${compared.length} saved trips`} size="xl">
        <div className={list.compareScroll}>
          <table className={list.compareTable}>
            <thead>
              <tr><th scope="col"><span className="sr-only">Detail</span></th>{compared.map((p) => (
                <th key={p.id} scope="col"><span className={list.compareThumb}><Image src={p.image} alt="" fill sizes="220px" /></span><span className={list.compareName}>{p.title}</span></th>
              ))}</tr>
            </thead>
            <tbody>
              <tr><th scope="row">Duration</th>{compared.map((p) => <td key={p.id}>{p.nights}N / {p.days}D</td>)}</tr>
              <tr><th scope="row">Country</th>{compared.map((p) => <td key={p.id}>{p.country}</td>)}</tr>
              <tr><th scope="row">Cities</th>{compared.map((p) => <td key={p.id}>{p.cities.join(' · ')}</td>)}</tr>
              <tr><th scope="row">Price from</th>{compared.map((p) => <td key={p.id}><strong>{inr(p.priceFrom)}</strong> per adult</td>)}</tr>
              <tr><th scope="row"><span className="sr-only">Open</span></th>{compared.map((p) => <td key={p.id}><Link href={p.href} className={`${u.btn} ${u.btnPrimary} ${u.btnSm}`}>View trip</Link></td>)}</tr>
            </tbody>
          </table>
        </div>
      </Dialog>

      <Dialog
        open={confirm} onClose={() => setConfirm(false)} title="Clear your wishlist?" variant="sheet" size="sm"
        footer={
          <div className={s.confirmFoot}>
            <button type="button" className={`${u.btn} ${u.btnOutline}`} onClick={() => setConfirm(false)}>Keep my trips</button>
            <button type="button" className={`${u.btn} ${s.danger}`} onClick={() => { wishlist.clear(); setConfirm(false); setNotice('Wishlist cleared'); track('wishlist_clear', {}); }}>Clear all</button>
          </div>
        }
      >
        <p className={u.lead} style={{ margin: 0 }}>This removes all {count} saved {count === 1 ? 'trip' : 'trips'} from this device.</p>
      </Dialog>

      {ready && count > 0 && (
        <>
          <div className={s.ctaSpacer} aria-hidden />
          <div className={s.cta}>
            <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnBlock}`} onClick={() => setQuote(true)}>Get a quote for my saved trips</button>
          </div>
        </>
      )}
      <QuoteDialog open={quote} onClose={() => setQuote(false)} source="wishlist" prefill={{ note }} />
    </div>
  );
}
