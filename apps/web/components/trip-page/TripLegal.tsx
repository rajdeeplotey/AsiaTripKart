import Link from 'next/link';
import { SITE } from '@/config/site';
import t from './trip.module.css';

/**
 * Below 1024px the site footer is left out of trip pages (prompt M5, trip.module.css .tripMain); this one slim line
 * keeps the legal links reachable: the copyright, the trip's own cancellation policy (its Policies section) and the
 * Terms, Privacy and Cancellation & refunds pages once they exist (config/site.ts SITE.pages; hidden while they don't,
 * as in the footer).
 */
export function TripLegal() {
  const year = new Date().getFullYear();
  const pages = [
    { label: 'Terms', href: SITE.pages.terms },
    { label: 'Privacy', href: SITE.pages.privacy },
    { label: 'Cancellation & refunds', href: SITE.pages.cancellation },
  ].filter((p): p is { label: string; href: string } => !!p.href);
  return (
    <footer className={t.legal} aria-label="Legal">
      <p>
        <span>© {year} AsiaTripKart</span>
        <a href="#policies">Cancellation policy</a>
        {pages.map((p) => <Link key={p.label} href={p.href}>{p.label}</Link>)}
      </p>
    </footer>
  );
}
