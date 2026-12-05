import Image, { getImageProps } from '@/components/ui/Image';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import type { DestinationData } from '@/lib/destinations';
import { HeroEffect } from '../HeroEffect';
import { CoverBirds } from './CoverBirds';
import { CoverFit } from './CoverFit';
import { anton } from './cover-word-font';
import { philosopher } from '../theme';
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
    const common = { alt: hero.alt, fill: true, sizes: '100vw', priority: true, fetchPriority: 'high', quality: 90 } as const;
    const wide = getImageProps({ ...common, src: hero.src }).props;
    const { srcSet: tallSet, style, ...img } = getImageProps({ ...common, src: mobile.src }).props;
    const focal = hero.focal ? `${Math.round(hero.focal.fx * 100)}% ${Math.round(hero.focal.fy * 100)}%` : undefined;
    return { wideSet: wide.srcSet, tallSet, style: { ...style, ...(focal ? { '--focal': focal } : {}) } as CSSProperties, img };
  })() : null;
  // A one-piece hero photo of at most 2600px (the owner's cover photos, ~2100 x 750): from 768px wide the browser gets
  // the original file untouched, since any re-encode (Next serves AVIF) smooths fine detail such as roof tiles. Phones
  // crop it to a narrow slice, so they keep the optimised copy, at the photo's full width so the slice stays sharp.
  const original = (im: typeof hero, first: boolean) => {
    const { style, ...img } = getImageProps({ src: im.src, alt: first ? im.alt : '', fill: true, priority: first, fetchPriority: first ? 'high' : undefined, quality: 90, sizes: `max(100vw, ${im.width}px)` }).props;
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
      src: im.src, alt: first ? im.alt : '', width: im.width, height: im.height, priority: first, fetchPriority: first ? 'high' : undefined, quality: 90,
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
  // fit 'poster' (Japan): an owner's poster whose own big word is the page's headline. The picture is shown whole from
  // `top` (a fraction of its height, which hides the template text above) down to its bottom edge, in a frame of exactly
  // that part's shape, with nothing laid over it. Its bg colour (the poster's sky) fills the rest of the cover.
  const posterRatio = hero.fit === 'poster' ? hero.width / (hero.height * (1 - (hero.top ?? 0))) : 0;
  const poster = (im: typeof hero) => (
    <div className={s.poster} style={{ '--poster-bg': im.bg ?? 'transparent' } as CSSProperties}>
      {/* --poster-ar: the picture's own shape, shared by the picture and the birds box so their edges coincide exactly
          (the resized files' rounded sizes would otherwise differ by a fraction of a pixel). */}
      <div className={s.posterFrame} style={{ '--poster-ar': `${im.width} / ${im.height}` } as CSSProperties}>
        <Image src={im.src} alt={im.alt} width={im.width} height={im.height} priority fetchPriority="high" quality={95} sizes="100vw" className={s.posterImg} />
        {/* Japan: the six birds painted in the sky glide and beat their wings (laid over the picture, same box). */}
        {config.coverBirds && <CoverBirds />}
      </div>
    </div>
  );
  const shade = (im: typeof hero) =>
    full ? <div className={s.shadeFull} aria-hidden /> : <div className={im.fit === 'whole' ? s.shadeWhole : s.heroShade} aria-hidden />;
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
  ) : hero.width <= 2600 ? (
    original(hero, true)
  ) : (
    // A large photo (wider than 2600px): next/image, encoded once at quality 90 for every width.
    <Image src={hero.src} alt={hero.alt} fill priority fetchPriority="high" quality={90} sizes="100vw" className={s.heroImg} style={pos(hero) as CSSProperties} />
  );
  // More hero photos (config.hero.slides, the owner's pictures of at most 2600px): shown in turn after the first as a
  // CSS crossfade (timed for two slides).
  const more = (config.hero.slides ?? []).flatMap((k) => (images[k] && images[k].width <= 2600 ? [images[k]] : [])).slice(0, 1);
  const crumbs = (
    <nav aria-label="Breadcrumb" className={s.crumbs}>
      <ol>
        <li><Link href="/">Home</Link></li>
        <li><Link href="/tour-packages">Destinations</Link></li>
        <li><Link href="/tour-packages">Asia</Link></li>
        <li aria-current="page">{config.name}</li>
      </ol>
    </nav>
  );
  if (hero.fit === 'poster' && hero.full) {
    // fit 'poster', full (Dubai, Thailand): the whole picture, edge to edge at the page's width, in a cover of exactly
    // its shape (cut on a short window); the breadcrumb sits on the picture; the tagline, search bar and buttons form one
    // centred column along its bottom. Phones: the picture alone, the column in a block under it. The picture is the
    // headline, so the H1 is for search engines and screen readers only. A destination's own cover values (hero.poster)
    // become CSS variables; without them the cover is Dubai's.
    // poster.tip (Thailand): when the window cuts the picture, its subject's top (tip.y of the picture's height) sits
    // tip.gap px below the cover's top at every width. The picture is drawn at the cover's full width, so its drawn
    // height is 100cqw / ratio (the photo wrapper is a size container); its top edge goes to gap − y × that height,
    // kept between 0 and (cover − picture) height, so only spare sky is cut at the top and the rest comes off the bottom.
    const [lead = '', ...rest] = config.heading.accentWords.split(' ');
    const pv = hero.poster;
    // Phones draw the photo as tall as the cover (at most 560px), so it is wider than the screen: the file is chosen for
    // about 80% of that drawn width (capped), sharp on a phone without fetching the desktop original. 100vw from 760px.
    const coverSizes = `(max-width: 759.98px) ${Math.min(900, Math.round((448 * hero.width) / hero.height))}px, 100vw`;
    const vars: Record<string, string> = { '--poster-r': (hero.width / hero.height).toFixed(4) };
    if (pv?.bg) vars['--cover-bg'] = pv.bg;
    if (pv?.cut !== undefined) vars['--cover-cut'] = `${pv.cut}px`;
    if (pv?.tip) vars['--cover-pos'] = `50% clamp(100cqh - 100cqw / var(--poster-r), ${pv.tip.gap}px - ${pv.tip.y} * 100cqw / var(--poster-r), 0px)`;
    // poster.pos (Thailand): a fixed object-position instead of tip.
    if (pv?.pos) vars['--cover-pos'] = pv.pos;
    // poster.pos and tip together (Vietnam): pos's vertical value, lowered only where it would bring the subject's top
    // (tip.y of the picture's height) closer than tip.gap px to the cover's top, never raised. A cover taller than the
    // picture at full width (a tall tablet window: the picture fills its height instead) keeps the picture's top edge.
    if (pv?.pos && pv.tip) {
      const [x = '50%', y = '50%'] = pv.pos.split(' ');
      const spare = '(100cqh - 100cqw / var(--poster-r))';
      vars['--cover-pos'] = `${x} min(0px, max(${spare} * ${parseFloat(y) / 100}, ${pv.tip.gap}px - ${pv.tip.y} * 100cqw / var(--poster-r)))`;
    }
    if (pv?.colBottom !== undefined) vars['--cover-col-bottom'] = `${pv.colBottom}px`;
    if (pv?.shade) vars['--cover-shade'] = pv.shade;
    if (pv?.shadeFrom) vars['--cover-shade-from'] = pv.shadeFrom;
    if (pv?.shadeHeight !== undefined) vars['--cover-shade-at'] = `${Math.round((1 - pv.shadeHeight) * 100)}%`;
    if (pv?.block) vars['--cover-block'] = pv.block;
    if (pv?.accent) vars['--cover-accent'] = pv.accent;
    if (pv?.tagShade !== undefined) vars['--tag-shade'] = String(pv.tagShade);
    if (pv?.tagPad !== undefined) vars['--tag-pad'] = `${pv.tagPad}px`;
    if (pv?.tagRgb) vars['--tag-rgb'] = pv.tagRgb;
    if (pv?.tagShadow) vars['--tag-text-shadow'] = pv.tagShadow;
    // poster.colCenter (Thailand): the column centred at this share of the cover's height (heroPosterCentre).
    if (pv?.colCenter !== undefined) vars['--cover-col-centre'] = `${Math.round(pv.colCenter * 1000) / 10}%`;
    // poster.colBottomShare (Vietnam): the column's bottom edge at this share of the cover's height above its bottom.
    if (pv?.colBottomShare !== undefined) vars['--cover-col-bottom'] = `${Math.round(pv.colBottomShare * 1000) / 10}%`;
    if (pv?.colWidth !== undefined) vars['--cover-col-w'] = `${pv.colWidth}px`;
    if (pv?.colGap !== undefined) vars['--cover-col-gap'] = `${pv.colGap}px`;
    // poster.glow (Vietnam): one soft ellipse behind the column, reaching inset px beyond it (heroPosterGlow).
    if (pv?.glow) { vars['--cover-glow'] = pv.glow.color; vars['--cover-glow-inset'] = pv.glow.inset; }
    // poster.leftCol (Bali): one left-aligned column on the bright sky, its top at this share of the cover's height.
    const left = pv?.leftCol;
    // poster.centreCol (Vietnam): one centred column, its top at this share of the cover's height.
    const mid = left ? undefined : pv?.centreCol;
    const col = left ?? mid;
    if (col) { vars['--cover-col-top'] = `${Math.round(col.top * 1000) / 10}%`; vars['--cover-col-w'] = `${col.width}px`; }
    // poster.leftCol's own colours, weight and intro width (Maldives; Bali keeps the CSS defaults).
    if (left?.colors) {
      const { kicker, title, accent, text, crumbs: crumbInk } = left.colors;
      if (kicker) vars['--col-kicker'] = kicker;
      if (title) vars['--col-title'] = title;
      if (accent) vars['--col-accent'] = accent;
      if (text) vars['--col-text'] = text;
      if (crumbInk) vars['--col-crumbs'] = crumbInk;
    }
    if (left?.upright) vars['--col-accent-style'] = 'normal';
    if (left?.titleWeight) vars['--col-title-weight'] = String(left.titleWeight);
    if (left?.textWidth) vars['--col-text-w'] = left.textWidth;
    // poster.band (Singapore): the whole photo with nothing on it but the breadcrumb and the caption, then a band under
    // it with the H1, the search bar and the two buttons on one row (heroPosterBand); phones crop the photo at posSm.
    const band = left || mid ? undefined : pv?.band;
    if (band?.posSm) vars['--cover-pos-sm'] = band.posSm;
    // poster.band.hSm (Cambodia): the phones' photo height; band.light: the band on the page background.
    if (band?.hSm) vars['--cover-h-sm'] = band.hSm;
    // poster.card (Malaysia): the whole photo, then a white card across its bottom edge (inside the container) with the
    // region label, the H1 and the intro on the left, the search bar and the two buttons on the right (heroPosterCard);
    // phones: the photo cropped at posSm, then the card's content in a primary block.
    const card = left || mid || band ? undefined : pv?.card;
    if (card?.posSm) vars['--cover-pos-sm'] = card.posSm;
    // poster.frost (Sri Lanka): the one-screen cover (with poster.firstScreen) with nothing on the photo but the
    // breadcrumb; near its bottom a frosted white bar with the H1, the search bar and the two buttons in one row, the
    // caption just above it (heroPosterFrost); phones: the photo cropped at posSm, then the bar's content in a block.
    const frost = left || mid || band || card ? undefined : pv?.frost;
    if (frost?.posSm) vars['--cover-pos-sm'] = frost.posSm;
    // poster.low (Bhutan): one centred column low on the cover, nothing else on the photo (heroPosterLow).
    const low = left || mid || band || card || frost ? undefined : pv?.low;
    if (low) {
      vars['--cover-col-w'] = `${low.width}px`;
      vars['--cover-col-bottom'] = `${Math.round(low.bottom * 1000) / 10}%`;
      vars['--cover-title-size'] = low.titleSize;
      if (low.maxBottom) vars['--cover-col-max-bottom'] = low.maxBottom;
      if (low.searchH) vars['--cover-search-h'] = `${low.searchH}px`;
      if (low.hSm) vars['--cover-h-sm'] = low.hSm;
      if (low.posSm) vars['--cover-pos-sm'] = low.posSm;
      if (low.accentSm) vars['--cover-accent-sm'] = low.accentSm;
      // low.sky (Vietnam): the H1 as one centred group in the sky (heroPosterLowSky).
      if (low.sky) {
        const sky = low.sky;
        vars['--sky-ink'] = sky.ink;
        vars['--sky-top'] = sky.top;
        // Bali: the group's vertical shift, the name's size, fill, mask and face, and the rule's colour.
        if (sky.shift) vars['--sky-shift'] = sky.shift;
        if (sky.size) vars['--sky-size'] = sky.size;
        if (sky.fill) vars['--sky-fill'] = sky.fill;
        if (sky.mask) vars['--sky-mask'] = sky.mask;
        if (sky.rule) vars['--sky-rule'] = sky.rule;
        if (sky.font === 'philosopher') vars['--sky-font'] = 'var(--dest-heading-font)';
      }
    }
    // poster.word (Kerala): the big word in the sky and the masked foreground copy of the photo (coverWord, coverFg).
    const word = pv?.word;
    if (word) {
      vars['--word-top'] = word.top;
      vars['--word-size'] = word.size;
      vars['--word-top-sm'] = word.topSm;
      vars['--word-size-sm'] = word.sizeSm;
      if (word.mask) vars['--cover-mask'] = `url("${word.mask}")`;
      if (word.fill) vars['--word-fill'] = word.fill;
      if (word.spacing) vars['--word-spacing'] = word.spacing;
      if (word.lineHeight) vars['--word-lh'] = String(word.lineHeight);
      if (word.headingWeight) vars['--word-weight'] = String(word.headingWeight);
      if (word.lineTop) vars['--line-top'] = word.lineTop;
      if (word.lineAmp) vars['--line-amp'] = word.lineAmp;
      // South Korea: the small line's colour and the word's word-spacing.
      if (word.lineInk) vars['--line-ink'] = word.lineInk;
      if (word.gap) vars['--word-gap'] = word.gap;
    }
    // poster.captionInk (Kashmir): the caption in dark ink (it sits on snow).
    if (pv?.captionInk) vars['--caption-ink'] = pv.captionInk;
    // poster.crumbInk (South Korea): the breadcrumb in dark ink, no shadow (it sits on a pale sky).
    if (pv?.crumbInk) vars['--crumb-ink'] = pv.crumbInk;
    // poster.screen (Maldives): the cover about one screen tall, the photo at a fixed object-position (heroPosterScreen).
    if (pv?.screen) { vars['--cover-h'] = pv.screen.height; vars['--cover-pos'] = pv.screen.pos; }
    // poster.layer (Vietnam): one flat colour over the whole photo (heroPosterLayer, desktop and tablet).
    if (pv?.layer) vars['--cover-layer'] = pv.layer;
    const extra = [
      left && s.heroPosterLeft,
      left?.pageEdge && s.heroPosterLeftPage,
      left?.stack === 1280 && s.heroPosterLeftStack,
      left?.stack === 1200 && s.heroPosterLeftStackSm,
      left?.narrow && s.heroPosterLeftNarrow,
      pv?.screen && s.heroPosterScreen,
      band && s.heroPosterBand,
      band?.light && s.heroPosterBandLight,
      card && s.heroPosterCard,
      frost && s.heroPosterFrost,
      low && s.heroPosterLow,
      low?.hSm && s.heroPosterLowCrop,
      low?.hideTitle && s.heroPosterLowTitleOnly,
      low?.plainTitleSm && s.heroPosterLowPlainSm,
      low?.sky && s.heroPosterLowSky,
      low?.sky?.fill && s.heroPosterLowSkyFill,
      // The cover name's face on the cover only (its --dest-heading-font is scoped to this section).
      low?.sky?.font === 'philosopher' && philosopher.variable,
      low?.sky?.font === 'philosopher' && s.heroPosterLowSkyPhil,
      pv?.crumbInk && s.heroPosterCrumbInk,
      word && s.heroPosterWord,
      mid && s.heroPosterMid,
      pv?.layer && s.heroPosterLayer,
      pv?.caption && s.heroPosterCaptioned,
      pv?.whole && s.heroPosterUncut,
      pv?.fillScreen && s.heroPosterFill,
      pv?.glow && s.heroPosterGlow,
      pv?.title && s.heroPosterTitle,
      pv?.alignLeftSm && s.heroPosterLeftSm,
      (pv?.colWidth !== undefined || pv?.colGap !== undefined) && s.heroPosterCol,
    ].filter(Boolean).map((c) => ` ${c}`).join('');
    // poster.title (Vietnam): the tagline is the page's visible H1, "<Name> tours <em>& trips</em> <year>", on one line.
    const tagText = (
      <>
        {pv?.title ? `${config.name} ${lead} ` : `${lead.charAt(0).toUpperCase()}${lead.slice(1)} `}<em>{rest.join(' ')}</em>{` ${config.heading.year}`}
      </>
    );
    return (
      <section
        // heroPosterTip: Thailand's cover (tip, or now a fixed pos): its tighter column on a very short window.
        // heroOne: below 760px the cover is one block, the photo filling it with the title, search and buttons on it
        // (listing.module.css "Phone cover"). heroPainted (Dubai: a full poster without cover settings): its word is
        // painted into the picture.
        className={`${s.hero} ${s.heroOne}${pv ? '' : ` ${s.heroPainted}`} ${s.heroPoster} ${s.heroPosterFull}${pv?.lightButtons ? ` ${s.heroPosterLight}` : ''}${pv?.tip || pv?.pos ? ` ${s.heroPosterTip}` : ''}${pv?.colCenter !== undefined ? ` ${s.heroPosterCentre}` : ''}${extra}`}
        style={vars as CSSProperties}
        aria-labelledby="th-title"
        data-dest={config.slug}
      >
        <div className={s.posterWhole}>
          <Image src={hero.src} alt={hero.alt} fill priority fetchPriority="high" quality={pv?.quality ?? 90} sizes={coverSizes} className={s.posterWholeImg} />
          {word && (
            <>
              {/* poster.word (Kerala): the word in the sky (decoration), then the same photo again, masked to its
                  foreground (same file, size and position), so the ridges pass in front of the letters. */}
              {/* word.headingWeight (Turkey): the page's heading face (--dest-heading-font) instead of Anton. */}
              {/* data-fit: phones size it to 88% of the cover's width (CoverFit). */}
              <p className={word.headingWeight ? `${s.coverWord} ${s.coverWordHeading}` : `${s.coverWord} ${anton.className}`} aria-hidden="true" data-fit="">{word.text}</p>
              {/* No mask (Uzbekistan): the word sits fully in the sky, nothing passes in front of it. */}
              {word.mask && <Image src={hero.src} alt="" fill quality={pv?.quality ?? 90} sizes={coverSizes} className={`${s.posterWholeImg} ${s.coverFg}`} aria-hidden="true" />}
            </>
          )}
          {/* poster.band / poster.card with poster.caption (Singapore, Malaysia): the caption at the photo's own bottom right
              (the band follows it; the card overlaps the photo, so the caption sits above it, listing.module.css). */}
          {(band || card) && pv?.caption && <p className={s.heroCredit}>{hero.caption}</p>}
        </div>
        {/* poster.word.line (Kashmir): the small line above everything at the top of the cover (decoration; the H1 carries
            the same words). */}
        {word?.line && (
          <p className={s.coverLine} aria-hidden="true">
            {`${config.heading.accentWords} ${config.heading.year}`.split('&').flatMap((part, i) => (i ? [<span key={i} className={s.coverLineAmp}>&amp;</span>, part] : [part]))}
          </p>
        )}
        {!pv?.title && !col && !band && !card && !frost && !low && (
          <h1 id="th-title" className={s.vh}>
            {`${config.name} ${config.heading.accentWords} ${config.heading.year}`}
          </h1>
        )}
        <div className={`container-av ${s.posterCrumbs}`}>{crumbs}</div>
        {band ? (
          // poster.band (Singapore): under the photo, one row: the H1 on one line ("<Name> <em>tours & trips</em> <year>"),
          // the search bar and the two buttons. The intro shows on phones only (listing.module.css .heroPosterBand).
          <div className={s.posterBand}>
            <div className={`container-av ${s.posterBandRow}`}>
              {/* band.light (Cambodia): the region label, shown on phones only. */}
              {band.light && <p className={s.posterKicker}>{config.region}</p>}
              <h1 id="th-title" className={s.posterBandTitle}>
                {`${config.name} `}<em>{config.heading.accentWords}</em>{` ${config.heading.year}`}
              </h1>
              <p className={s.posterIntro}>{config.heroIntro}</p>
              <HeroSearch />
              <HeroActions />
            </div>
          </div>
        ) : frost ? (
          // poster.frost (Sri Lanka): the caption, then the bar: the H1 on one line ("<Name> <em>tours & trips</em>
          // <year>"), the search bar and the two buttons. The region label and the intro show on phones only.
          <div className={`container-av ${s.posterFrostWrap}`}>
            {pv?.caption && <p className={s.heroCredit}>{hero.caption}</p>}
            <div className={s.posterFrost}>
              <p className={s.posterKicker}>{config.region}</p>
              <h1 id="th-title" className={s.posterFrostTitle}>
                {`${config.name} `}<em>{config.heading.accentWords}</em>{` ${config.heading.year}`}
              </h1>
              <p className={s.posterIntro}>{config.heroIntro}</p>
              <HeroSearch />
              <HeroActions />
            </div>
          </div>
        ) : low ? (
          // poster.low (Bhutan): the H1 on one line ("<Name> <em>tours & trips</em> <year>"), the search bar and the two
          // buttons, centred low on the cover. The region label and the intro show on phones only.
          <div className={s.posterBox}>
            <p className={s.posterKicker}>{config.region}</p>
            <h1 id="th-title" className={s.posterTag}>
              {low.sky ? (
                // Vietnam: desktop shows the name, then "tours & trips <year>", as one group in the sky; phones show the
                // title in one run in the block, "tours & trips" in the accent.
                <>
                  <span className={s.skyName} data-fit="">{config.name}</span>{' '}
                  <span className={s.skySub}><em>{config.heading.accentWords}</em>{' '}<span className={s.skyYear}>{config.heading.year}</span></span>
                </>
              ) : low.tagline ? (
                // Kerala: desktop shows "Tours <em>& trips</em> <year>" (the name visually hidden, as the word in the
                // sky names the page); phones show the whole title with "tours & trips" in the accent.
                <>
                  <span className={s.lowName}>{`${config.name} `}</span><span className={s.lowLead}>{lead}</span>{' '}
                  <em>{rest.join(' ')}</em>{` ${config.heading.year}`}
                </>
              ) : (
                // The year in its own span: Kashmir's phones put it on its own line from the first paint
                // (listing.module.css .lowYear), so the heading face arriving does not move it.
                <>{`${config.name} `}<em>{config.heading.accentWords}</em>{' '}<span className={s.lowYear}>{config.heading.year}</span></>
              )}
            </h1>
            <p className={s.posterIntro}>{config.heroIntro}</p>
            {/* low.actions false (Kashmir): no search bar and no buttons in the hero. */}
            {low.actions !== false && (
              <>
                <HeroSearch />
                <HeroActions />
              </>
            )}
          </div>
        ) : card ? (
          // poster.card (Malaysia): the region label, the H1 on one line ("<Name> <em>tours & trips</em> <year>") and the
          // intro; then the search bar with the two buttons under it.
          <div className={`container-av ${s.posterCardWrap}`}>
            <div className={s.posterCard}>
              <div className={s.posterCardText}>
                <p className={s.posterKicker}>{config.region}</p>
                <h1 id="th-title" className={s.posterCardTitle}>
                  {`${config.name} `}<em>{config.heading.accentWords}</em>{` ${config.heading.year}`}
                </h1>
                <p className={s.posterIntro}>{config.heroIntro}</p>
              </div>
              <div className={s.posterCardSearch}>
                <HeroSearch />
                <HeroActions />
              </div>
            </div>
          </div>
        ) : left ? (
          // poster.leftCol (Bali, Maldives): the region label, the visible H1 on two lines, the intro (or the cover's
          // own short line, config.heroLine), the search bar and the two buttons, in one left-aligned column.
          <div className={`container-av ${s.posterBox}`}>
            <p className={s.posterKicker}>{config.region}</p>
            {left.split ? (
              // Maldives: "Maldives" on its own large line, then "tours & trips 2026–27".
              <h1 id="th-title" className={s.posterTitle}>
                <span className={s.posterTitleName}>{config.name}</span>{' '}
                <span className={s.posterTitleSub}><em>{config.heading.accentWords}</em>{` ${config.heading.year}`}</span>
              </h1>
            ) : (
              <h1 id="th-title" className={s.posterTitle}>
                <span>{`${config.name} `}<em>{config.heading.accentWords}</em></span>
                <span>{config.heading.year}</span>
              </h1>
            )}
            <p className={s.posterIntro}>{config.heroLine ?? config.heroIntro}</p>
            <HeroSearch />
            <HeroActions />
          </div>
        ) : mid ? (
          // poster.centreCol (Vietnam): the region label, the H1 (the name on its own line, then "tours & trips <year>"),
          // the intro, the search bar and the two buttons, centred. Phones show the H1 on one line, the search bar and
          // the buttons, as before (listing.module.css .heroPosterMid).
          <div className={s.posterBox}>
            <p className={s.posterKicker}>{config.region}</p>
            <h1 id="th-title" className={s.posterTag}>
              <span className={s.posterTagName}>{config.name}</span>{' '}
              <span className={s.posterTagSub}>{`${lead} `}<em>{rest.join(' ')}</em>{` ${config.heading.year}`}</span>
            </h1>
            <p className={s.posterIntro}>{config.heroIntro}</p>
            <HeroSearch />
            <HeroActions />
          </div>
        ) : (
        <div className={s.posterBox}>
          {pv?.title ? (
            <h1 id="th-title" className={s.posterTag}>{tagText}</h1>
          ) : (
            <p className={s.posterTag}>{tagText}</p>
          )}
          <HeroSearch />
          <HeroActions />
        </div>
        )}
        {/* poster.caption (Vietnam): the photo's caption at the bottom right (hidden on phones, .heroPoster .heroCredit). */}
        {pv?.caption && !band && !card && !frost && <p className={s.heroCredit}>{hero.caption}</p>}
        {(word || low?.sky) && <CoverFit />}
      </section>
    );
  }
  if (posterRatio) {
    // The poster's own word is the headline: the H1 stays for search engines and screen readers only, the intro moves
    // below the facts strip (Discover), and the cover keeps a small tagline, the search bar and the two buttons, centred
    // over the mountain on one soft dark spot (desktop), or on a navy block under the poster (phones).
    const [lead = '', ...rest] = config.heading.accentWords.split(' ');
    return (
      <section
        className={`${s.hero} ${s.heroOne} ${s.heroPainted} ${s.heroPoster}`}
        style={{ '--poster-r': posterRatio.toFixed(4), '--poster-w': `${hero.width}px`, ...(hero.bg ? { '--poster-bg': hero.bg } : {}) } as CSSProperties}
        aria-labelledby="th-title"
        data-dest={config.slug}
      >
        {poster(hero)}
        {/* The destination's own light effect (Japan: a few cherry-blossom petals drifting down the right half). */}
        {config.accent?.effect && <HeroEffect kind={config.accent.effect} />}
        <h1 id="th-title" className={s.vh}>
          {`${config.name} ${config.heading.accentWords} ${config.heading.year}`}
        </h1>
        <div className={`container-av ${s.posterCrumbs}`}>{crumbs}</div>
        <div className={s.posterBox}>
          <p className={s.posterTag}>
            {`${lead.charAt(0).toUpperCase()}${lead.slice(1)} `}<em>{rest.join(' ')}</em>{` ${config.heading.year}`}
          </p>
          <HeroSearch />
          <HeroActions />
        </div>
        <p className={s.heroCredit}>{hero.caption}</p>
      </section>
    );
  }
  return (
    <section className={full ? `${s.hero} ${s.heroOne} ${s.heroFull}` : `${s.hero} ${s.heroOne}`} aria-labelledby="th-title" data-dest={config.slug}>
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
        {crumbs}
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
