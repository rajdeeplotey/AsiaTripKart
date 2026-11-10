import Image from 'next/image';
import { DISCOVER } from '@/data/thailand/config';
import { img } from '@/lib/thailand';
import { DiscoverMap, ReadMore } from './DiscoverClient';
import u from '../ui/ui.module.css';
import s from './listing.module.css';

/** "Discover Thailand": intro with Read more, a photo mosaic (1 tall + 2) and the "Where you'll go" map. */
export function Discover() {
  const [first, ...rest] = DISCOVER.intro;
  return (
    <section id="discover" className={`container-av ${s.discover}`} aria-labelledby="discover-title">
      <div className={s.discoverText}>
        <p className={u.kicker}>Thailand</p>
        <h2 id="discover-title" className={u.h2}>Discover <em>Thailand</em></h2>
        <p className={u.lead}>{first}</p>
        <ReadMore>
          {rest.map((p) => <p key={p.slice(0, 20)} className={u.lead}>{p}</p>)}
        </ReadMore>
        <DiscoverMap />
      </div>
      <div className={s.mosaic}>
        {DISCOVER.mosaic.map(({ image, label }, i) => {
          const im = img(image);
          return (
            <figure key={image} className={`${s.tile} ${i === 0 ? s.tileTall : ''} ${u.shimmer}`}>
              <Image src={im.src} alt={im.alt} fill sizes={i === 0 ? '(min-width: 1024px) 340px, 60vw' : '(min-width: 1024px) 260px, 40vw'} placeholder="blur" blurDataURL={im.blurDataURL} />
              <figcaption>{label}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
