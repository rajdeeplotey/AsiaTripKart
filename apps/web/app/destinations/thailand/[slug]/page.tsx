import { notFound } from 'next/navigation';
import { getPackage, PACKAGES } from '@/lib/thailand';

export const dynamicParams = false;
export const generateStaticParams = () => PACKAGES.map((p) => ({ slug: p.slug }));

// Stage 1 placeholder: replaced by the redesigned package page in stage 4.
export default async function ThailandPackagePage({ params }: { params: Promise<{ slug: string }> }) {
  const pkg = getPackage((await params).slug);
  if (!pkg) notFound();
  return <div className="container-av py-20"><h1 className="text-h1">{pkg.title}</h1></div>;
}
