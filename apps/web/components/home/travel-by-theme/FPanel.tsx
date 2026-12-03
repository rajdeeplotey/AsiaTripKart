import Image from '@/components/ui/Image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type PointerEvent } from 'react';
import { restBox, useFocalFit, useKeepCrop, useRiseBottom } from './focalFit';
import type { PanelItem } from './useThemeStage';
import p from './panel.module.css';

/**
 * Stronger shade behind the trip text, per photo (--spot: the alpha of a soft dark patch just behind the text block,
 * panel.module.css .text::before; phones: .mText::before). Only for photos too bright behind white text under the
 * section's standard shades: each value is the lowest that keeps the trip name and price at 4.5:1 or more (measured
 * against the brightest 10% of the background behind each line, at 1920, 1440, 1280 and 390 wide). Photos not listed
 * need none.
 */
export const TEXT_SHADE: Record<string, number> = {
  '/images/honeymoon/phuket-krabi-island-hopper.webp': 0.3,
  '/images/honeymoon/maldives-water-villa-retreat.webp': 0.3,
  '/images/themes/trips/phuket-krabi-island-hopper.webp': 0.45,
  '/images/themes/trips/vietnam-hanoi-halong-hoian.webp': 0.45,
  '/images/themes/family/dubai-city-desert-getaway-15131322.webp': 0.3,
  '/images/themes/adventure/vietnam-hanoi-halong-hoian-14434964.webp': 0.3,
  '/images/themes/trips/maldives-water-villa-retreat.webp': 0.3,
  '/images/themes/trips/bhutan-happiness-trail.webp': 0.3,
  '/images/themes/trips/nepal-kathmandu-pokhara.webp': 0.3,
  '/bvali5.jpg': 0.3,
  '/images/themes/wellness/bhutan-happiness-trail-35594049.webp': 0.3,
  '/images/themes/trips/kerala-backwaters-hills.webp': 0.3,
  '/images/themes/trips/sri-lanka-hill-country-coast.webp': 0.3,
};

/**
 * One tall trip panel (desktop): the photo, then in its top-left corner the destination in capitals (the label), the
 * trip's name without that destination's "<place>:" prefix, and one row with the price and "View trip →" as an
 * underlined text link (the whole panel is the link). A theme with no trips: its name and "See all trips →".
 * linkProps: extra handlers for its link.
 *
 * In a row of two or three photos (multi; PhotoRow keeps which one is pointed at or focused, hot): at rest only the
 * label shows in the corner (the rest of the corner block keeps its place, unseen, so the photo's fit is unchanged);
 * pointed at or focused, the label fades out and a centred block rises low in the photo (.rise: the destination, the
 * name and one yellow pill with the price and "View trip →"), and the frame widens (panel.module.css). The whole
 * photo stays the one link, named "<trip>, from <price> per person".
 */
export function FPanel({
  item,
  index,
  sizes = '(max-width: 900px) 100vw, 34vw',
  linkProps,
  multi = false,
  hot = false,
  onPoint,
  onFocusChange,
}: {
  item: PanelItem;
  index: number;
  sizes?: string;
  linkProps?: Omit<ComponentProps<'a'>, 'href'>;
  multi?: boolean;
  hot?: boolean;
  onPoint?: () => void;
  onFocusChange?: (on: boolean) => void;
}) {
  const { src, focus, focal, quality, blur } = item.img;
  const imgSizes = item.img.sizes ?? sizes;
  const panelRef = useRef<HTMLAnchorElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  useFocalFit(panelRef, imgRef, textRef, focal);
  useRiseBottom(panelRef, multi);
  useKeepCrop(panelRef, imgRef, multi && !focal ? focus : undefined);

  // Hover: the panel widens slightly (panel.module.css .on) once a mouse has rested on it for 120ms, so a cursor
  // passing across the row does not set off every panel in turn. Touch and pen never widen it.
  const [on, setOn] = useState(false);
  const timer = useRef(0);
  const enter = (e: PointerEvent<HTMLAnchorElement>) => {
    linkProps?.onPointerEnter?.(e);
    if (e.pointerType !== 'mouse') return;
    // Two or three photos: at once, no rest delay (the row glides from its current widths).
    if (multi) {
      onPoint?.();
      return;
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOn(true), 120);
  };
  const leave = (e: PointerEvent<HTMLAnchorElement>) => {
    linkProps?.onPointerLeave?.(e);
    window.clearTimeout(timer.current);
    setOn(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // The text block keeps the panel's resting width (--rest-w), so the name never re-wraps while panels change width.
  useEffect(() => {
    const panel = panelRef.current;
    const row = panel?.parentElement;
    if (!panel || !row) return;
    const set = () => panel.style.setProperty('--rest-w', `${restBox(panel).W.toFixed(1)}px`);
    const ro = new ResizeObserver(set);
    ro.observe(row);
    set();
    return () => ro.disconnect();
  }, []);

  return (
    <Link
      ref={panelRef}
      href={item.href}
      prefetch={false}
      className={`${p.fpan} ${on && !multi ? p.on : ''} ${hot ? p.hot : ''}`}
      style={{ animationDelay: `${index * 110}ms` }}
      data-multi={multi ? '1' : undefined}
      aria-label={multi ? `${item.name}${item.price ? `, from ${item.price} per person` : ''}` : undefined}
      {...linkProps}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onFocus={multi ? () => onFocusChange?.(true) : undefined}
      onBlur={multi ? () => onFocusChange?.(false) : undefined}
    >
      <span className={p.media}>
        {/* The zoom (two or three photos, pointed at): scale on this wrapper, so the fit's own transform stays put. */}
        <span className={p.zoom}>
        <Image
          ref={imgRef}
          src={src}
          alt=""
          fill
          sizes={imgSizes}
          quality={quality}
          // A blurred copy of the photo while it loads, never a plain colour block.
          placeholder={blur ? 'blur' : 'empty'}
          blurDataURL={blur}
          className="object-cover"
          // With a focal point, useFocalFit takes over once mounted; until then, the focal point as object-position.
          style={focal ? { objectPosition: `${focal.fx * 100}% ${focal.fy * 100}%` } : focus ? { objectPosition: focus } : undefined}
        />
        </span>
      </span>
      <span ref={textRef} className={p.text} style={TEXT_SHADE[src] ? ({ '--spot': TEXT_SHADE[src] } as CSSProperties) : undefined}>
        {item.label && <span className={p.label}>{item.label}</span>}
        <b className={p.title} title={item.title}>
          {item.name}
        </b>
        <span className={p.row}>
          {item.price && (
            <small className={p.price}>
              from <strong>{item.price}</strong> / person
            </small>
          )}
          <Cta text={item.cta} />
        </span>
      </span>
      {multi && (
        <span className={p.rise} aria-hidden>
          {item.label && <span className={p.riseLabel}>{item.label}</span>}
          <b className={p.riseName}>{item.name}</b>
          <span className={p.risePill}>
            {item.price && (
              <span className={p.risePrice}>
                from <strong>{item.price}</strong> / person
              </span>
            )}
            <span className={p.riseBtn}>
              {item.cta.replace(/\s*→$/, '')} <span className={p.riseArrow}>→</span>
            </span>
          </span>
        </span>
      )}
    </Link>
  );
}

/** "View trip →" / "See all trips →": the words (underlined) and the arrow apart, so the arrow can move on its own. */
function Cta({ text }: { text: string }) {
  const m = /^(.*?)\s*→$/.exec(text);
  return (
    <em className={p.cta}>
      <span className={p.ctaText}>{m ? m[1] : text}</span>
      {m && (
        <>
          {' '}
          <span className={p.ctaArrow} aria-hidden>
            →
          </span>
        </>
      )}
    </em>
  );
}
