import type { Metadata } from 'next';
import { ExplorePage } from '@/components/tour-packages/ExplorePage';

export const metadata: Metadata = {
  title: 'Asia Tour Packages',
  description: 'Compare holiday packages across Asia by destination, theme and budget.',
};

// Built ahead and served at once (the task bar's Explore). An address with choices (?q=, ?theme=…) is made on the
// visit instead, by ./choices (middleware.ts), exactly as before.

export default function TourPackagesPage() {
  return <ExplorePage sp={{}} />;
}
