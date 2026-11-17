import Image from 'next/image';
import Link from 'next/link';
import type { PanelItem } from './useThemeStage';
import p from './panel.module.css';

/** One tall trip panel: photo, number, package name, price and a "View trip →" pill. */
export function FPanel({ item, index }: { item: PanelItem; index: number }) {
  return (
    <Link
      href={item.href}
      prefetch={false}
      className={p.fpan}
      style={{ animationDelay: `${index * 110}ms` }}
    >
      <span className={p.media}>
        <Image src={item.img.src} alt="" fill sizes="(max-width: 900px) 100vw, 34vw" className="object-cover" style={item.img.focus ? { objectPosition: item.img.focus } : undefined} />
      </span>
      <span className={p.text}>
        <span className={p.no}>{String(index + 1).padStart(2, '0')}</span>
        <b className={p.title}>{item.title}</b>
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
