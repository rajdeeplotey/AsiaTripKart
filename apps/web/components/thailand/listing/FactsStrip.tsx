import { CalendarHeart, Coins, Compass, IndianRupee, Stamp } from 'lucide-react';
import { THAILAND } from '@/data/thailand/config';
import { inr, lowestPrice, PACKAGES } from '@/lib/thailand';
import s from './listing.module.css';

/** Facts under the hero. Numbers come from the package data; the rest from config (nothing typed in by hand here). */
export function FactsStrip() {
  const facts = [
    { Icon: IndianRupee, label: 'Packages from', value: `${inr(lowestPrice())} pp` },
    { Icon: Compass, label: 'Tours & trips', value: String(PACKAGES.length) },
    { Icon: CalendarHeart, label: 'Best time to visit', value: THAILAND.bestTime },
    { Icon: Stamp, label: 'Visa for Indians', value: THAILAND.visaForIndians ?? 'Ask our visa desk' },
    { Icon: Coins, label: 'Currency', value: THAILAND.currency },
  ];
  return (
    <div className="container-av">
      <dl className={s.facts}>
        {facts.map(({ Icon, label, value }) => (
          <div key={label} className={s.fact}>
            <Icon aria-hidden size={22} strokeWidth={1.6} />
            <div>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}
