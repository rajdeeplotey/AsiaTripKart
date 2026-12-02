'use client';

import Image from '@/components/ui/Image';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Award, CalendarDays, Camera, Clock, Route, Star, Users } from 'lucide-react';
import { useDest } from '@/components/destination/DestinationContext';
import { useDetail } from '@/components/destination/detail/DetailState';
import type { Package } from '@/data/destinations/types';
import { scrollToId } from '@/components/destination/detail/scroll';
import u from '@/components/destination/ui/ui.module.css';
import { destinationHref, fromPrice, inr, wasPrice } from '@/lib/trips';
import { departuresText, durationText, routeText, tripTypeText } from './facts';
import { useTrip } from './TripState';
import t from './trip.module.css';

/**
 * The trip's cover photo (the hero and the booking summary strip): its coverImage (one of its own photos by key, or a
 * public file; the owner's file from public/trip covers/ is put there by the page, lib/trip-cover-files.ts) with its
 * focus, else the first gallery photo. The focus goes in --cover-pos / --cover-pos-phone (trip.module.css .coverImg,
 * booking.module.css .strip). A space in a public file name is encoded here, the file keeps its name.
 */
export function tripCover(pkg: Package, img: ReturnType<typeof useDest>['img']): { src: string; alt: string; blurDataURL?: string; style?: CSSProperties } {
  const pos = pkg.coverPosition;
  const style = pos ? ({ '--cover-pos': pos.desktop, '--cover-pos-phone': pos.phone ?? pos.desktop } as CSSProperties) : undefined;
  const c = pkg.coverImage;
  if (c && typeof c !== 'string') return { src: encodeURI(c.src), alt: c.alt, style };
  const photo = img(typeof c === 'string' ? c : pkg.images[0]!);
  return { src: photo.src, alt: photo.alt, blurDataURL: photo.blurDataURL, style };
}

/**
 * The top of the trip page: breadcrumb, the trip's main photo with nothing on it but the "See all N photos" pill, and a
 * white card across the photo's bottom edge (category, the trip name as the H1, the short summary, one line of key facts;
 * the from-price, "Book now" and "See itinerary").
 */
export function TripHero() {
  const { pkg } = useDetail();
  const { config, img } = useDest();
  const { bookUrl, openPhotos, photoCount } = useTrip();
  const hero = tripCover(pkg, img);
  const home = destinationHref(config.slug);
  const price = fromPrice(pkg);
  const category = pkg.category.split(' · ')[0];
  const summary = pkg.intro ?? pkg.description;
  const facts = [
    { Icon: Clock, text: durationText(pkg) },
    { Icon: Route, text: routeText(pkg) },
    { Icon: CalendarDays, text: departuresText(pkg) },
    { Icon: Users, text: tripTypeText(pkg) },
  ].filter((f): f is { Icon: typeof Clock; text: string } => !!f.text);
  const hasItinerary = pkg.itinerary.length > 0;
  return (
    <section id="top" aria-labelledby="pkg-title">
      <nav aria-label="Breadcrumb" className={`${t.container} ${t.crumbs}`}>
        <ol>
          <li><Link href="/">Home</Link></li>
          <li><Link href={home}>{config.name}</Link></li>
          {pkg.styles[0] && category && <li><Link href={`${home}?style=${pkg.styles[0]}`}>{category}</Link></li>}
          <li aria-current="page">{pkg.title}</li>
        </ol>
      </nav>
      <div className={t.cover}>
        <Image src={hero.src} alt={hero.alt} fill priority fetchPriority="high" quality={88} sizes="100vw" placeholder={hero.blurDataURL ? 'blur' : 'empty'} blurDataURL={hero.blurDataURL} className={t.coverImg} style={hero.style} />
        {photoCount > 0 && (
          <button type="button" className={t.photosPill} onClick={() => openPhotos(0)} data-noprint>
            <Camera aria-hidden size={16} /> See all {photoCount} {photoCount === 1 ? 'photo' : 'photos'}
          </button>
        )}
      </div>
      <div className={t.container}>
        <div className={t.card}>
          <div>
            <div className={t.labelRow}>
              {pkg.category && <p className={t.label}>{pkg.category}</p>}
              {/* Real data only: a sales badge and a rating appear only when the trip's data has them. */}
              {pkg.badge && <span className={`${u.pill} ${u.pillGreen}`}><Award aria-hidden size={14} /> {pkg.badge}</span>}
              {pkg.rating && pkg.reviewCount ? <span className={t.rating}><Star aria-hidden size={15} fill="currentColor" /> {pkg.rating.toFixed(1)} <small>({pkg.reviewCount} reviews)</small></span> : null}
            </div>
            <h1 id="pkg-title" className={`${t.title} ${t.hd}`}>{pkg.title}</h1>
            {summary && <p className={t.summary}>{summary}</p>}
            <ul className={t.keyFacts} aria-label="Key facts">
              {facts.map(({ Icon, text }) => <li key={text}><Icon aria-hidden size={17} strokeWidth={1.8} />{text}</li>)}
            </ul>
          </div>
          <div className={t.cardBuy}>
            <div>
              {pkg.discountPct ? (
                <p className={t.was}><s>{inr(wasPrice(pkg, price))}</s> <span className={`${u.pill} ${u.pillAccent}`}>{pkg.discountPct}% OFF</span></p>
              ) : null}
              <p className={t.priceFrom}>From <strong>{inr(price)}</strong> per adult</p>
            </div>
            <div className={t.cardBtns}>
              <Link href={bookUrl} className={`${t.btn} ${t.btnFill}`}>Book now</Link>
              {hasItinerary ? (
                <a href="#itinerary" className={`${t.btn} ${t.btnLine}`} onClick={(e) => { e.preventDefault(); scrollToId('itinerary'); }}>See itinerary</a>
              ) : (
                <a href="#inclusions" className={`${t.btn} ${t.btnLine}`} onClick={(e) => { e.preventDefault(); scrollToId('inclusions'); }}>What’s included</a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
