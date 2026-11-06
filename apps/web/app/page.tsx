import { AsiaJourney } from '@/components/AsiaJourney';
import { HandpickedDeals } from '@/components/HandpickedDeals';
import { OffersThemedPasses } from '@/components/OffersThemedPasses';
import { OFFERS } from '@/data/offers';
import { Hero } from '@/components/home/Hero';
import { Newsletter } from '@/components/home/Newsletter';
import { PlanMyTrip } from '@/components/home/PlanMyTrip';
import {
  BestSellers,
  DealsBanner,
  Partners,
  RegionTiles,
  Reviews,
  SeasonalPicks,
  Stories,
  ThemeChips,
  ThingsToDo,
  TrendingDestinations,
  WhyUs,
} from '@/components/home/Sections';

// The 16 home blocks in their default order. In production this order (and visibility) comes from GET /v1/pages/home.
export default function HomePage() {
  return (
    <>
      <Hero />
      <RegionTiles />
      <div id="offers">
        <OffersThemedPasses offers={OFFERS} title="Offers For You" subtitle="Handpicked savings on holidays, hotels and experiences across Asia." viewAllHref="/offers" />
      </div>
      <AsiaJourney offersHref="#offers" />
      <div id="handpicked-deals">
        <HandpickedDeals />
      </div>
      <TrendingDestinations />
      <BestSellers />
      <ThemeChips />
      <DealsBanner />
      <ThingsToDo />
      <WhyUs />
      <PlanMyTrip />
      <SeasonalPicks />
      <Reviews />
      <Stories />
      <Partners />
      <Newsletter />
    </>
  );
}
