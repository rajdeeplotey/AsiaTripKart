import { CalendarHeart, Coins, Compass, IndianRupee, Stamp } from 'lucide-react';
import type { DestinationData } from '@/lib/destinations';
import { inr, lowestPrice } from '@/lib/trips';
import { EdgeFades } from './EdgeFades';
import s from './listing.module.css';

/** Facts under the hero. Numbers come from the package data; the rest from config (nothing typed in by hand here). */
export function FactsStrip({ d }: { d: DestinationData }) {
  const { config, packages } = d;
  // A destination without packages yet shows "New trips soon" instead of a price and a zero count.
  const facts = [
    { Icon: IndianRupee, label: 'Packages from', value: packages.length ? `${inr(lowestPrice(packages))} pp` : 'New trips soon' },
    { Icon: Compass, label: 'Tours & trips', value: packages.length ? String(packages.length) : 'Tailor-made' },
    { Icon: CalendarHeart, label: 'Best time to visit', value: config.bestTime },
    { Icon: Stamp, label: 'Visa for Indians', value: config.visaForIndians ?? 'Ask our visa desk' },
    { Icon: Coins, label: 'Currency', value: config.currency },
  ];
  return (
    <div id="th-facts" className="container-av">
      {/* Below 600px one row that swipes sideways (listing.module.css "Facts card"); EdgeFades marks the side with more. */}
      <dl id="th-facts-list" className={s.facts}>
        {facts.map(({ Icon, label, value }) => (
          <div key={label} className={s.fact}>
            <dt><Icon aria-hidden size={22} strokeWidth={1.6} />{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <EdgeFades id="th-facts-list" />
    </div>
  );
}
