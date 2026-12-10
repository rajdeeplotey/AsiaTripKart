import PhotoImage from '@/components/ui/PhotoImage';
import type { DestinationData } from '@/lib/destinations';
import { focalStyle } from '../focal';
import { captionStyle } from './caption-strength';
import { DiscoverMap, ReadMore } from './DiscoverClient';
import { PlacesSlider } from './PlacesSlider';
import u from '../ui/ui.module.css';
import s from './listing.module.css';

/** "Discover Thailand": intro with Read more, a photo mosaic (1 tall + 2) and the "Where you'll go" map. */
export function Discover({ d }: { d: DestinationData }) {
  const { config, images } = d;
  const [first, ...rest] = config.discover.intro;
  // A poster cover (ListingHero, fit 'poster'; Japan) shows no intro on the cover itself: it opens this section instead.
  // A full poster cover (Thailand) leaves the intro out of the page, so this section stays as it was.
  const cover = images[config.hero.image];
  const posterIntro = cover?.fit === 'poster' && !cover.full ? config.heroIntro : null;
  // Popular places for the phones' slider: the destination's own places that have a photo of their own (config.places),
  // in config order. Nothing is invented: a place without a photo is left out.
  const places = Object.entries(config.places).flatMap(([name, p]) => {
    const im = p.image ? images[p.image] : undefined;
    return im ? [{ name, src: im.src, alt: im.alt, blur: im.blurDataURL, focal: focalStyle(im) }] : [];
  });
  return (
    <section id="discover" className={`container-av ${s.discover}`} aria-labelledby="discover-title">
      <div className={s.discoverText}>
        {posterIntro && <p className={s.discoverIntro}>{posterIntro}</p>}
        <p className={u.kicker}>{config.name}</p>
        <h2 id="discover-title" className={u.h2}>Discover <em>{config.name}</em></h2>
        <ReadMore first={<p className={u.lead}>{first}</p>}>
          {rest.map((p) => <p key={p.slice(0, 20)} className={u.lead}>{p}</p>)}
        </ReadMore>
        {/* "Where you'll go" is a desktop section: below 1024px it is left out (listing.module.css .where). */}
        <DiscoverMap />
      </div>
      {/* Below 1024px the three photos give way to a swipe row of the destination's popular places. */}
      {places.length > 0 && <PlacesSlider places={places} name={config.name} />}
      <div className={places.length ? `${s.mosaic} ${s.mosaicDesk}` : s.mosaic}>
        {config.discover.mosaic.map(({ image, label }, i) => {
          const im = images[image]!;
          return (
            <figure key={image} className={`${s.tile} ${i === 0 ? s.tileTall : ''} ${u.photo}`} data-photo-box>
              {/* sizes: the width a 3:2 photo is drawn at to cover the tile (object-fit: cover; the tall tile is 560px
                  tall, 380px on phones), not the tile's own width, which would fetch a file smaller than is drawn. */}
              <PhotoImage src={im.src} alt={im.alt} fill sizes={i === 0 ? '(min-width: 1024px) 750px, 510px' : '(min-width: 1024px) 410px, 340px'} placeholder={im.blurDataURL ? 'blur' : 'empty'} blurDataURL={im.blurDataURL} style={focalStyle(im)} />
              <figcaption className={s.glassCaption} style={captionStyle(im.src)}>{label}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
