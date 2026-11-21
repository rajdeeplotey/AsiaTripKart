import Image, { getImageProps } from 'next/image';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import type { DestinationData } from '@/lib/destinations';
import { HeroEffect } from '../HeroEffect';
import { HeroActions, HeroSearch } from './HeroSearch';
import s from './listing.module.css';

/** Object-position for wide screens (--focal) and phones (--focal-sm), from the photo's focal points. */
function pos(im: DestinationData['images'][string]) {
  const p = (f?: { fx: number; fy: number }) => (f ? `${Math.round(f.fx * 100)}% ${Math.round(f.fy * 100)}%` : undefined);
  const out: Record<string, string> = {};
  if (im.focal) out['--focal'] = p(im.focal)!;
  if (im.focalSm) out['--focal-sm'] = p(im.focalSm)!;
  return out;
}

export function ListingHero({ d }: { d: DestinationData }) {
  const { config, images } = d;
  const hero = images[config.hero.image]!;
  const mobile = config.hero.mobileImage ? images[config.hero.mobileImage] : undefined;
  // heroLayout 'full': a full-screen cover from the top of the page, under the see-through header (hero-layout.ts).
  const full = config.heroLayout === 'full';
  // Two crops of one photo as a single art-directed <picture>: each device downloads only its own crop.
  const art = mobile ? (() => {
    const common = { alt: hero.alt, fill: true, sizes: '100vw', priority: true, quality: 90 } as const;
    const wide = getImageProps({ ...common, src: hero.src }).props;
    const { srcSet: tallSet, style, ...img } = getImageProps({ ...common, src: mobile.src }).props;
    const focal = hero.focal ? `${Math.round(hero.focal.fx * 100)}% ${Math.round(hero.focal.fy * 100)}%` : undefined;
    return { wideSet: wide.srcSet, tallSet, style: { ...style, ...(focal ? { '--focal': focal } : {}) } as CSSProperties, img };
  })() : null;
  // A one-piece hero photo of at most 2600px (the owner's cover photos, ~2100 x 750): from 768px wide the browser gets
  // the original file untouched, since any re-encode (Next serves AVIF) smooths fine detail such as roof tiles. Phones
  // crop it to a narrow slice, so they keep the optimised copy, at the photo's full width so the slice stays sharp.
  const original = (im: typeof hero, first: boolean) => {
    const { style, ...img } = getImageProps({ src: im.src, alt: first ? im.alt : '', fill: true, priority: first, quality: 90, sizes: `max(100vw, ${im.width}px)` }).props;
    return (
      <picture>
        <source media="(min-width: 768px)" srcSet={im.src} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- props (incl. alt) come from getImageProps */}
        <img {...img} style={{ ...style, ...pos(im) } as CSSProperties} className={s.heroImg} />
      </picture>
    );
  };
  // fit 'whole' (e.g. an illustration with text in it): the picture is never cropped. From 900px wide it is as tall as
  // the hero (≤ ~780px), anchored right, its left edge fading into its own background colour (bg) that fills the rest;
  // the browser gets the original file there. Phones: full width at the bottom of the hero, bg above it.
  const whole = (im: typeof hero, first: boolean) => {
    const { style, ...img } = getImageProps({
      src: im.src, alt: first ? im.alt : '', width: im.width, height: im.height, priority: first, quality: 90,
      sizes: `(min-width: 900px) ${Math.round((780 * im.width) / im.height)}px, 100vw`,
    }).props;
    return (
      <div className={s.whole} style={{ '--whole-bg': im.bg ?? 'transparent' } as CSSProperties}>
        <picture>
          <source media="(min-width: 900px)" srcSet={im.src} />
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- props (incl. alt) come from getImageProps */}
          <img {...img} style={style} className={s.wholeImg} />
        </picture>
      </div>
    );
  };
  // fit 'poster': the picture from `top` (a fraction of its height) down to its bottom edge, in a frame of exactly that
  // part's shape. From 900px the frame sits at the hero's bottom-right and is never wider than the file (--poster-w), so
  // the picture is never enlarged; the hero's bg colour fills the rest, with a short fade at the seam (.posterEdge).
  // From 900px the browser gets the original file, untouched (lossless, sharper than any re-encode); phones get the
  // optimised copy.
  const posterRatio = hero.fit === 'poster' ? hero.width / (hero.height * (1 - (hero.top ?? 0))) : 0;
  const poster = (im: typeof hero) => {
    const { style, ...img } = getImageProps({
      src: im.src, alt: im.alt, width: im.width, height: im.height, priority: true, quality: 90,
      sizes: "100vw",
    }).props;
    return (
      <div className={s.poster} style={{ '--poster-bg': im.bg ?? 'transparent' } as CSSProperties}>
        <div className={s.posterFrame}>
          <picture>
            <source media="(min-width: 900px)" srcSet={im.src} />
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- props (incl. alt) come from getImageProps */}
            <img {...img} style={style} className={s.posterImg} />
          </picture>
        </div>
        <div className={s.posterEdge} aria-hidden />
      </div>
    );
  };
  const shade = (im: typeof hero) =>
    full ? <div className={s.shadeFull} aria-hidden /> : <div className={im.fit === 'whole' ? s.shadeWhole : im.fit === 'poster' ? s.shadePoster : s.heroShade} aria-hidden />;
  // The first (or only) hero photo.
  const first = art ? (
    <picture>
      {/* A cover is drawn as wide as the hero is tall (up to ~780px; the screen's height for a full cover) x the photo's shape. */}
      <source media="(min-width: 768px)" srcSet={art.wideSet} sizes={full ? `max(100vw, ${Math.round((100 * hero.width) / hero.height)}vh)` : `max(100vw, ${Math.round((780 * hero.width) / hero.height)}px)`} />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- props (incl. alt) come from getImageProps */}
      <img {...art.img} srcSet={art.tallSet} style={art.style} className={`${s.heroImg} ${s.heroArt}`} />
    </picture>
  ) : hero.fit === 'whole' ? (
    whole(hero, true)
  ) : hero.fit === 'poster' ? (
    poster(hero)
  ) : hero.width <= 2600 ? (
    original(hero, true)
  ) : (
    // A large photo (wider than 2600px): next/image, encoded once at quality 90 for every width.
    <Image src={hero.src} alt={hero.alt} fill priority quality={90} sizes="100vw" className={s.heroImg} style={pos(hero) as CSSProperties} />
  );
  // More hero photos (config.hero.slides, the owner's pictures of at most 2600px): shown in turn after the first as a
  // CSS crossfade (timed for two slides).
  const more = (config.hero.slides ?? []).flatMap((k) => (images[k] && images[k].width <= 2600 ? [images[k]] : [])).slice(0, 1);
  return (
    <section
      className={full ? `${s.hero} ${s.heroFull}` : posterRatio ? `${s.hero} ${s.heroPoster}` : s.hero}
      style={posterRatio ? ({ '--poster-r': posterRatio.toFixed(4), '--poster-top': String(hero.top ?? 0), '--poster-w': `${hero.width}px` } as CSSProperties) : undefined}
      aria-labelledby="th-title"
    >
      {more.length ? (
        <div className={s.slides}>
          {[hero, ...more].map((im, i) => (
            // Each slide carries its own shade, so a 'whole' picture gets its stronger one only while it shows.
            <div key={im.src} className={s.slide} aria-hidden={i > 0 || undefined}>
              {i === 0 ? first : im.fit === 'whole' ? whole(im, false) : original(im, false)}
              {shade(im)}
              <p className={s.heroCredit}>{im.caption}</p>
            </div>
          ))}
        </div>
      ) : (
        first
      )}
      {!more.length && shade(hero)}
      {config.accent?.effect && <HeroEffect kind={config.accent.effect} />}
      <div className={`container-av ${s.heroInner}`}>
        <nav aria-label="Breadcrumb" className={s.crumbs}>
          <ol>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/tour-packages">Destinations</Link></li>
            <li><Link href="/tour-packages">Asia</Link></li>
            <li aria-current="page">{config.name}</li>
          </ol>
        </nav>
        <p className={s.heroKicker}>{config.region}</p>
        <h1 id="th-title" className={s.heroTitle}>
          {`${config.name} `}<em>{config.heading.accentWords}</em>{` ${config.heading.year}`}
        </h1>
        <p className={s.heroIntro}>{config.heroIntro}</p>
        <HeroSearch />
        <HeroActions />
      </div>
      <a href="#discover" className={s.scrollCue}>
        <span>Scroll to explore</span>
        <ChevronDown aria-hidden size={20} />
      </a>
      {!more.length && <p className={s.heroCredit}>{hero.caption}</p>}
    </section>
  );
}
