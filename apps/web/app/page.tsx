import { AppBanner } from '@/components/AppBanner';
import { HandpickedDeals } from '@/components/HandpickedDeals';
import { OffersThemedPasses } from '@/components/OffersThemedPasses';
import { OFFERS } from '@/data/offers';
import { Hero } from '@/components/home/Hero';
import heroCss from '@/components/home/hero.module.css';
import { PaymentSlider } from '@/components/home/PaymentSlider';
import { PlanMyTrip } from '@/components/home/PlanMyTrip';
import {
  BestSellers,
  Stories,
  ThingsToDo,
  TravelByTheme,
  TrendingDestinations,
  WhyUs,
} from '@/components/home/Sections';

// The 14 home blocks in their default order. In production this order (and visibility) comes from GET /v1/pages/home.
export default function HomePage() {
  return (
    <>
      <Hero />
      {/* From 768px: slides up over the hero's photo as a rounded panel (hero.module.css .next). */}
      <div className={heroCss.next}>
        <TrendingDestinations />
      </div>
      <div id="offers">
        <OffersThemedPasses offers={OFFERS} title="Offers For You" accent="For You" subtitle="Handpicked savings on holidays, hotels and experiences across Asia." viewAllHref="/offers" />
      </div>
      <HandpickedDeals />
      <BestSellers />
      <TravelByTheme />
      <ThingsToDo />
      <WhyUs />
      <PlanMyTrip />
      <Stories />
      <PaymentSlider />
      <AppBanner />
    </>
  );
}
