import type { DestinationConfig } from '@/data/destinations/types';
import s from './effects.module.css';

type Kind = NonNullable<NonNullable<DestinationConfig['accent']>['effect']>;

/** A paper lantern in outline: cap, ribbed body, tassel. Filled with a soft glow by the CSS. */
const Lantern = () => (
  <svg viewBox="0 0 40 72" aria-hidden>
    <path d="M20 0v8" className={s.cord} />
    <rect x="12" y="8" width="16" height="5" rx="1.5" className={s.cap} />
    <path d="M12 13c-9 5-9 33 0 38h16c9-5 9-33 0-38z" className={s.body} />
    <path d="M20 13c-4 6-4 32 0 38M20 13c4 6 4 32 0 38" className={s.rib} />
    <rect x="12" y="51" width="16" height="5" rx="1.5" className={s.cap} />
    <path d="M20 56v14" className={s.cord} />
  </svg>
);

/**
 * One subtle hero effect per destination, behind the hero text and decorative only (aria-hidden). Every animation
 * stops under prefers-reduced-motion (effects.module.css); the lanterns then simply stay lit.
 */
export function HeroEffect({ kind }: { kind: Kind }) {
  if (kind === 'lanterns') {
    return (
      <div className={s.lanterns} aria-hidden>
        {[0, 1, 2, 3].map((i) => <span key={i} className={s.lantern}><Lantern /></span>)}
      </div>
    );
  }
  if (kind === 'shimmer') return <div className={s.shimmer} aria-hidden />;
  return null;
}
