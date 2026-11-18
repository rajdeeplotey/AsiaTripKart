import Image from 'next/image';
import Link from 'next/link';
import type { ComponentProps, CSSProperties } from 'react';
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
  const { src, focus, focusSm, lift, quality } = item.img;
  const imgSizes = item.img.sizes ?? sizes;
  return (
    <Link
      href={item.href}
      prefetch={false}
      className={p.fpan}
      style={{ animationDelay: `${index * 110}ms` }}
      {...linkProps}
    >
      <span className={p.media} style={lift ? ({ '--lift': lift } as CSSProperties) : undefined}>
        <Image
          src={src}
          alt=""
          fill
          sizes={imgSizes}
          quality={quality}
          className={focusSm ? `object-cover ${p.pos}` : 'object-cover'}
          style={focusSm ? ({ '--pos': focus, '--pos-sm': focusSm } as CSSProperties) : focus ? { objectPosition: focus } : undefined}
        />
      </span>
      <span className={p.text}>
        <span className={p.no}>{String(index + 1).padStart(2, '0')}</span>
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
