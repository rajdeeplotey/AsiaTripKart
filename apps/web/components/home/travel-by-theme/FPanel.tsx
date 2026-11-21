import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ComponentProps, type PointerEvent } from 'react';
import { restBox, useFocalFit } from './focalFit';
import type { PanelItem } from './useThemeStage';
import p from './panel.module.css';

/** Like the hero's "Discover Asia,": the part before a colon ("Vietnam:") in amber, the rest in white. */
function TwoTone({ title }: { title: string }) {
  const i = title.indexOf(':');
  if (i < 0) return <>{title}</>;
  return (
    <>
      <span className={p.lead}>{title.slice(0, i + 1)}</span>
      {title.slice(i + 1)}
    </>
  );
}

/** One tall trip panel: photo, number, package name, price and a "View trip →" pill. linkProps: extra handlers for its link. */
export function FPanel({
  item,
  index,
  sizes = '(max-width: 900px) 100vw, 34vw',
  linkProps,
}: {
  item: PanelItem;
  index: number;
  sizes?: string;
  linkProps?: Omit<ComponentProps<'a'>, 'href'>;
}) {
  const { src, focus, focal, quality, blur } = item.img;
  const imgSizes = item.img.sizes ?? sizes;
  const panelRef = useRef<HTMLAnchorElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  useFocalFit(panelRef, imgRef, textRef, focal);

  // Hover: the panel widens slightly (panel.module.css .on) once a mouse has rested on it for 120ms, so a cursor
  // passing across the row does not set off every panel in turn. Touch and pen never widen it.
  const [on, setOn] = useState(false);
  const timer = useRef(0);
  const enter = (e: PointerEvent<HTMLAnchorElement>) => {
    linkProps?.onPointerEnter?.(e);
    if (e.pointerType !== 'mouse') return;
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
      className={`${p.fpan} ${item.img.clear ? p.clear : ''} ${on ? p.on : ''}`}
      style={{ animationDelay: `${index * 110}ms` }}
      {...linkProps}
      onPointerEnter={enter}
      onPointerLeave={leave}
    >
      <span className={p.media}>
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
      <span ref={textRef} className={p.text}>
        <b className={p.title} title={item.title}>
          <TwoTone title={item.title} />
        </b>
        {item.price && (
          <small className={p.price}>
            from <strong>{item.price}</strong> / person
          </small>
        )}
        <em className={p.pill}>{item.cta}</em>
      </span>
    </Link>
  );
}
