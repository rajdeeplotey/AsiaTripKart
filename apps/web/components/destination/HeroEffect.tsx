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

/** Five rounded petals: a frangipani (with a warm centre) or a cherry blossom. */
const Flower = ({ kind }: { kind: 'frangipani' | 'sakura' }) => (
  <svg viewBox="-10 -10 20 20" aria-hidden>
    {[0, 72, 144, 216, 288].map((r) => (
      <ellipse key={r} cx="0" cy="-5" rx="3.2" ry="5" transform={`rotate(${r})`} className={kind === 'frangipani' ? s.frangipani : s.sakura} />
    ))}
    {kind === 'frangipani' && <circle r="2" className={s.frangipaniCore} />}
  </svg>
);

/**
 * A cherry blossom (sakura) as it is usually drawn in Japan: five rounded petals, each with the small V-shaped notch at
 * its tip, a deeper pink centre and a ring of stamens.
 */
const SAKURA_PETAL = 'M0 0C-3.4-1.4-4.6-5.6-2.7-8.6L0-7.1L2.7-8.6C4.6-5.6 3.4-1.4 0 0Z';
const Sakura = () => (
  <svg viewBox="-10 -10 20 20" aria-hidden>
    {[0, 72, 144, 216, 288].map((r) => <path key={r} d={SAKURA_PETAL} transform={`rotate(${r})`} className={s.sakuraPetal} />)}
    {[0, 72, 144, 216, 288].map((r) => <path key={`v${r}`} d="M0-1.2V-4.6" transform={`rotate(${r})`} className={s.sakuraVein} />)}
    <circle r="1.7" className={s.sakuraCore} />
    {[36, 108, 180, 252, 324].map((r) => <circle key={r} cx="0" cy="-2.9" r=".55" transform={`rotate(${r})`} className={s.sakuraStamen} />)}
  </svg>
);
/** One loose sakura petal, notched tip and all, as they fall after the flowers open. */
const SakuraPetal = () => (
  <svg viewBox="-5 -9.5 10 10" aria-hidden>
    <path d={SAKURA_PETAL} className={s.sakuraPetal} />
  </svg>
);

const WAVE = 'M0 20 Q 50 6 100 20 T 200 20 T 300 20 T 400 20 T 500 20 T 600 20 T 700 20 T 800 20 T 900 20 T 1000 20 T 1100 20 T 1200 20 T 1300 20 T 1400 20 T 1500 20 T 1600 20';

/**
 * One subtle hero effect per destination, behind the hero text and decorative only (aria-hidden). Every animation
 * stops under prefers-reduced-motion (effects.module.css): the lanterns then stay lit, everything else is hidden.
 */
export function HeroEffect({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'lanterns':
      return (
        <div className={s.lanterns} aria-hidden>
          {[0, 1, 2, 3].map((i) => <span key={i} className={s.lantern}><Lantern /></span>)}
        </div>
      );
    case 'shimmer':
      return <div className={s.shimmer} aria-hidden />;
    case 'petals':
      return (
        <div className={s.petals} aria-hidden>
          {[0, 1, 2, 3].map((i) => <span key={i} className={s.petal}><Flower kind="frangipani" /></span>)}
        </div>
      );
    case 'sakura':
      // Japan: a light rain of cherry blossoms across the whole hero (more petals than Bali's frangipani).
      return (
        <div className={`${s.petals} ${s.sakuraRain}`} aria-hidden>
          {/* Seven whole blossoms and three loose petals (2nd, 6th and 9th). */}
          {Array.from({ length: 10 }, (_, i) => <span key={i} className={s.petal}>{i === 1 || i === 5 || i === 8 ? <SakuraPetal /> : <Sakura />}</span>)}
        </div>
      );
    case 'waves':
      return (
        <div className={s.waves} aria-hidden>
          <svg viewBox="0 0 1600 40" preserveAspectRatio="none"><path d={WAVE} /></svg>
        </div>
      );
    case 'mist':
      return <div className={s.mist} aria-hidden />;
    case 'twinkle':
      return <div className={s.twinkle} aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} />)}</div>;
    default:
      return null;
  }
}
