import { CloudRain, Headset, MapPinned, ReceiptText, Sun, SunMedium, Thermometer, WalletCards } from 'lucide-react';
import type { DestinationData } from '@/lib/destinations';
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
      <h2 id="best-time-title" className={u.h2}>Best time to visit <em>{config.name}</em></h2>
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

export function WhyBook({ d }: { d: DestinationData }) {
  const { config } = d;
  return (
    <section id="why-book" className={`container-av ${s.section}`} aria-labelledby="why-title">
      <p className={u.kicker}>Travel with confidence</p>
      <h2 id="why-title" className={u.h2}>{`Why book ${config.name} with `}<em>AsiaTripKart</em></h2>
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
