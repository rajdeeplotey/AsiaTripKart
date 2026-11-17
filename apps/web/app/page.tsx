import { AppBanner } from '@/components/AppBanner';
import { HandpickedDeals } from '@/components/HandpickedDeals';
import { OffersThemedPasses } from '@/components/OffersThemedPasses';
import { OFFERS } from '@/data/offers';
import { Hero } from '@/components/home/Hero';
import { PaymentSlider } from '@/components/home/PaymentSlider';
import { PlanMyTrip } from '@/components/home/PlanMyTrip';
import {
  BestSellers,
  RegionTiles,
  Reviews,
  SeasonalPicks,
  Stories,
  ThemeTurntable,
  ThingsToDo,
  TrendingDestinations,
  WhyUs,
  WinterSale,
} from '@/components/home/Sections';

// The 16 home blocks in their default order. In production this order (and visibility) comes from GET /v1/pages/home.
export default function HomePage() {
  return (
    <>
      <Hero />
      <TrendingDestinations />
      <div id="offers">
        <OffersThemedPasses offers={OFFERS} title="Offers For You" accent="For You" subtitle="Handpicked savings on holidays, hotels and experiences across Asia." viewAllHref="/offers" />
      </div>
      <HandpickedDeals />
      <RegionTiles />
      <BestSellers />
      <ThemeTurntable />
      <WinterSale />
      <ThingsToDo />
      <WhyUs />
      <PlanMyTrip />
      <SeasonalPicks />
      <Reviews />
      <Stories />
      <PaymentSlider />
      <AppBanner />
    </>
  );
}
