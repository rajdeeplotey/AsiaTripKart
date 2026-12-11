import type { Metadata } from 'next';
import { ExplorePage, type Search } from '@/components/tour-packages/ExplorePage';

export const metadata: Metadata = {
  title: 'Asia Tour Packages',
  description: 'Compare holiday packages across Asia by destination, theme and budget.',
};

// /tour-packages with choices in the address (?q=, ?destination=, ?theme=…), made on the visit with those choices
// (middleware.ts sends such addresses here; the address the visitor sees stays /tour-packages?…). Not linked directly.
export default async function TourPackagesWithChoices({ searchParams }: { searchParams: Promise<Search> }) {
  return <ExplorePage sp={await searchParams} />;
}
