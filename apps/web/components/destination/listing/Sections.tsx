import { CloudRain, Headset, MapPinned, ReceiptText, Sun, SunMedium, Thermometer, WalletCards } from 'lucide-react';
import Image from '@/components/ui/Image';
import type { DestinationData } from '@/lib/destinations';
import { focalStyle } from '../focal';
import { ReadMore } from './DiscoverClient';
import { BestTimePhone } from './BestTimePhone';
import { SeasonCards } from './SeasonCards';
import u from '../ui/ui.module.css';
import s from './listing.module.css';

const LEVEL = {
  peak: { label: 'Peak', Icon: Sun },
  good: { label: 'Good', Icon: SunMedium },
  rainy: { label: 'Rainy', Icon: CloudRain },
  hot: { label: 'Very hot', Icon: Thermometer },
} as const;

const LEGEND = [
  { level: 'peak', text: 'Peak: dry & busy' },
  { level: 'good', text: 'Good: hot or shoulder season' },
  { level: 'rainy', text: 'Rainy: green season, best prices' },
  { level: 'hot', text: 'Very hot: indoor afternoons, best prices' },
] as const;

/** 12-month guide from config: bar coloured by Peak / Good / Rainy, with the typical high temperature and a note. */
export function BestTime({ d }: { d: DestinationData }) {
  const { config } = d;
  return (
    <section id="best-time" className={`container-av ${s.section}`} aria-labelledby="best-time-title">
      <p className={u.kicker}>When to go</p>
      <h2 id="best-time-title" className={u.h2}><span>Best time to visit <em>{config.name}</em></span><i className={u.orn} aria-hidden /></h2>
      {/* Below 1024px the months are presented by BestTimePhone; the grid and key below are the desktop's. */}
      <BestTimePhone months={config.bestTimeByMonth} name={config.name} />
      <ol className={s.months} aria-label="Month by month" tabIndex={0}>
        {config.bestTimeByMonth.map((m) => {
          const { label, Icon } = LEVEL[m.level];
          return (
            <li key={m.month} className={s[`m-${m.level}`]}>
              <span className={s.mName}>{m.month}</span>
              <span className={s.mBar} aria-hidden><Icon size={16} /></span>
              <span className={s.mLevel}>{label}</span>
              <span className={s.mTemp}>{m.temp}</span>
              <span className={s.mNote}>{m.note}</span>
            </li>
          );
        })}
      </ol>
      <ul className={s.legend} aria-label="Key">
        {LEGEND.filter((l) => config.bestTimeByMonth.some((m) => m.level === l.level)).map((l) => (
          <li key={l.level} className={s[`m-${l.level}`]}><i aria-hidden /> {l.text}</li>
        ))}
      </ul>
      <div className={s.tips}>
        {config.bestTimeTips.map((t) => (
          <div key={t.title} className={s.tip}>
            <h3>{t.title}</h3>
            <p>{t.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const WHY_ICONS = { headset: Headset, map: MapPinned, receipt: ReceiptText, wallet: WalletCards } as const;

/** "Why book <name> with AsiaTripKart": left out when the destination lists no reasons (config.whyBook empty; Dubai). */
export function WhyBook({ d }: { d: DestinationData }) {
  const { config } = d;
  if (!config.whyBook.length) return null;
  return (
    <section id="why-book" className={`container-av ${s.section}`} aria-labelledby="why-title">
      <p className={u.kicker}>Travel with confidence</p>
      <h2 id="why-title" className={u.h2}><span>{`Why book ${config.name} with `}<em>AsiaTripKart</em></span><i className={u.orn} aria-hidden /></h2>
      <ul className={s.why}>
        {config.whyBook.map((w) => {
          const Icon = WHY_ICONS[w.icon];
          return (
            <li key={w.title}>
              <span className={s.whyIcon}><Icon aria-hidden size={24} strokeWidth={1.6} /></span>
              <h3>{w.title}</h3>
              <p>{w.body}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * "One city, three worlds" (themed page, config.worlds; Dubai): the Discover intro on the left, one pointed-arch photo
 * card per "world" on the right. It takes Discover's place and its #discover anchor.
 */
export function Worlds({ d }: { d: DestinationData }) {
  const { config, images } = d;
  const w = config.worlds;
  if (!w?.cards.length) return null;
  const [first, ...rest] = config.discover.intro;
  return (
    <section id="discover" className={`container-av ${s.section} ${s.worldsWrap}`} aria-labelledby="discover-title">
      <div>
        <p className={u.kicker}>{`Discover ${config.name}`}</p>
        <h2 id="discover-title" className={u.h2}><span>{`${w.title} `}<em>{w.accent}</em></span><i className={u.orn} aria-hidden /></h2>
        <p className={u.lead}>{first}</p>
        {rest.length > 0 && (
          <ReadMore>
            {rest.map((p) => <p key={p.slice(0, 20)} className={u.lead}>{p}</p>)}
          </ReadMore>
        )}
      </div>
      <ul className={s.worlds}>
        {w.cards.map((c) => {
          const im = images[c.image]!;
          return (
            <li key={c.name} className={s.world}>
              <Image src={im.src} alt={im.alt} fill quality={90} sizes="(min-width: 1024px) 240px, (min-width: 640px) 200px, 120px" placeholder={im.blurDataURL ? 'blur' : 'empty'} blurDataURL={im.blurDataURL} style={focalStyle(im)} />
              <b>{c.name}</b>
              <small>{c.line}</small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * "One country, four seasons" (themed page, config.seasons): the Discover intro on the left, one arch card per season
 * on the right with the season's clip playing behind it (SeasonCards). It takes Discover's place and its #discover anchor.
 */
export function Seasons({ d }: { d: DestinationData }) {
  const { config } = d;
  if (!config.seasons?.length) return null;
  const [first, ...rest] = config.discover.intro;
  return (
    <section id="discover" className={`container-av ${s.section} ${s.seasonsWrap}`} aria-labelledby="discover-title">
      <div>
        <p className={u.kicker}>{`Discover ${config.name}`}</p>
        <h2 id="discover-title" className={u.h2}><span>One country, <em>four seasons</em></span><i className={u.orn} aria-hidden /></h2>
        <p className={u.lead}>{first}</p>
        {rest.length > 0 && (
          <ReadMore>
            {rest.map((p) => <p key={p.slice(0, 20)} className={u.lead}>{p}</p>)}
          </ReadMore>
        )}
      </div>
      <SeasonCards seasons={config.seasons} lang={config.nativeName?.lang} videoBase={`/videos/${config.slug}/seasons`} />
    </section>
  );
}
