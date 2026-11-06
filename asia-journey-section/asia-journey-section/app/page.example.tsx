import { AsiaJourney } from '@/components/AsiaJourney';
import { OffersForYou } from '@/components/OffersForYou';
import { HandpickedDeals } from '@/components/HandpickedDeals';
import { OFFERS } from '@/data/offers';
import { DEALS } from '@/data/deals';

export default function HomePage() {
  return (
    <>
      {/* <Hero /> — your existing hero section */}
      {/* <ExploreByRegion /> — your existing section */}
      <AsiaJourney offersHref="#offers" />
      <div id="offers"><OffersForYou variant="coverflow" offers={OFFERS} title="Offers For You" /></div>
      <HandpickedDeals deals={DEALS} title="Handpicked Asia Deals" />
    </>
  );
}
