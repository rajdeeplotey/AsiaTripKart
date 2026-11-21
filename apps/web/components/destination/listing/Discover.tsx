import Image from 'next/image';
import type { DestinationData } from '@/lib/destinations';
import { focalStyle } from '../focal';
import { DiscoverMap, ReadMore } from './DiscoverClient';
import u from '../ui/ui.module.css';
import s from './listing.module.css';

/** "Discover Thailand": intro with Read more, a photo mosaic (1 tall + 2) and the "Where you'll go" map. */
export function Discover({ d }: { d: DestinationData }) {
  const { config, images } = d;
  const [first, ...rest] = config.discover.intro;
  // A poster cover (ListingHero, fit 'poster') shows no intro on the cover itself: it opens this section instead.
  const posterIntro = images[config.hero.image]?.fit === 'poster' ? config.heroIntro : null;
  return (
    <section id="discover" className={`container-av ${s.discover}`} aria-labelledby="discover-title">
      <div className={s.discoverText}>
        {posterIntro && <p className={s.discoverIntro}>{posterIntro}</p>}
        <p className={u.kicker}>{config.name}</p>
        <h2 id="discover-title" className={u.h2}>Discover <em>{config.name}</em></h2>
        <p className={u.lead}>{first}</p>
        <ReadMore>
          {rest.map((p) => <p key={p.slice(0, 20)} className={u.lead}>{p}</p>)}
        </ReadMore>
        <DiscoverMap />
      </div>
      <div className={s.mosaic}>
        {config.discover.mosaic.map(({ image, label }, i) => {
          const im = images[image]!;
          return (
            <figure key={image} className={`${s.tile} ${i === 0 ? s.tileTall : ''} ${u.shimmer}`}>
              <Image src={im.src} alt={im.alt} fill sizes={i === 0 ? '(min-width: 1024px) 340px, 60vw' : '(min-width: 1024px) 260px, 40vw'} placeholder={im.blurDataURL ? 'blur' : 'empty'} blurDataURL={im.blurDataURL} style={focalStyle(im)} />
              <figcaption>{label}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
