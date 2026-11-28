import { AppBanner } from '@/components/AppBanner';
import { HandpickedDeals } from '@/components/HandpickedDeals';
import { OffersThemedPasses } from '@/components/OffersThemedPasses';
import { OFFERS } from '@/data/offers';
import { Hero } from '@/components/home/Hero';
import { HomeAfterHero } from '@/components/home/HomeAfterHero';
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
      {/* Everything after the hero, as one block. From 768px it is drawn above the sticky hero, starts at the window's foot
          and slides up over it as a rounded panel (hero.module.css .next), and the page settles with the first section
          right under the header when it comes to rest just below the hero (HomeAfterHero). The sections inside are unchanged. */}
      <HomeAfterHero>
        <TrendingDestinations />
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
      </HomeAfterHero>
    </>
  );
}
