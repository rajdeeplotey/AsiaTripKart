import Image from 'next/image';
import Link from 'next/link';
import { useRef, type ComponentProps } from 'react';
import { useFocalFit } from './focalFit';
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
  return (
    <Link
      ref={panelRef}
      href={item.href}
      prefetch={false}
      className={item.img.clear ? `${p.fpan} ${p.clear}` : p.fpan}
      style={{ animationDelay: `${index * 110}ms` }}
      {...linkProps}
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
