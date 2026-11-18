import { PackageSkeleton } from '@/components/destination/Skeletons';

// Package pages are pre-rendered (generateStaticParams) and normally arrive with the prefetch; this shows only when one
// isn't cached yet (e.g. a slow connection), instead of an empty page.
export default function Loading() {
  return <PackageSkeleton />;
}
