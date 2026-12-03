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

/** A single loose petal: a soft oval, a little curved, tumbling on its own. */
const LoosePetal = () => (
  <svg viewBox="-6 -10 12 20" aria-hidden>
    <path d="M0 9C-5 5-5.5-3-1-9C1-6 5.5-2 4 3C3 6.5 1.5 8.5 0 9Z" className={s.sakura} />
  </svg>
);

/** A round blossom: five circular petals in a deeper pink around a pale centre. */
const RoundBlossom = () => (
  <svg viewBox="-10 -10 20 20" aria-hidden>
    {[0, 72, 144, 216, 288].map((r) => <circle key={r} cx="0" cy="-4.8" r="4.2" transform={`rotate(${r})`} className={s.sakuraDeep} />)}
    <circle r="2.4" className={s.sakuraCentre} />
  </svg>
);

/** Japan's petal rain, left to right: four five-petal flowers, four loose petals and two round blossoms, mixed. */
const SAKURA_MIX = ['flower', 'loose', 'flower', 'round', 'loose', 'flower', 'loose', 'round', 'flower', 'loose'] as const;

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
          {SAKURA_MIX.map((d, i) => (
            <span key={i} className={s.petal}>{d === 'flower' ? <Flower kind="sakura" /> : d === 'loose' ? <LoosePetal /> : <RoundBlossom />}</span>
          ))}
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
