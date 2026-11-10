import { SITE } from '@/config/site';
import { destinations, themes } from '@/lib/content';
import { DURATIONS } from '@/lib/thailand';
import { PACKAGES } from '@/data/thailand/packages';
import { STYLE_LABELS } from '@/data/thailand/config';

/**
 * Footer links, generated from the site's own data so every one resolves: destination and theme listings,
 * the Thailand page's filters and package pages, and sections that exist on the Thailand page.
 */
export type FooterLink = { label: string; href: string };

// Countries with their own page; every other destination opens the shared listing.
const DEDICATED: Record<string, string> = { Thailand: '/destinations/thailand' };
const destinationHref = (name: string) => DEDICATED[name] ?? `/tour-packages?q=${encodeURIComponent(name)}`;
const byPopularity = [...destinations].sort((a, b) => b.packages - a.packages);

const DESTINATIONS: FooterLink[] = byPopularity.slice(0, 12).map((d) => ({ label: `${d.name} tour packages`, href: destinationHref(d.name) }));

const THEMES: FooterLink[] = [
  ...themes.map((t) => ({ label: `${t.name} holidays`, href: `/tour-packages?theme=${t.slug}` })),
  ...(['group', 'island-hopping', 'budget'] as const).map((st) => ({ label: `Thailand ${STYLE_LABELS[st].toLowerCase()}`, href: `/destinations/thailand?style=${st}` })),
].slice(0, 12);

const DURATION_LINKS: FooterLink[] = [
  ...DURATIONS.map((d) => ({ label: `${d.label.replace(' nights', ' night')} Thailand trips`, href: `/destinations/thailand?dur=${encodeURIComponent(d.id)}` })),
  ...[...PACKAGES]
    .sort((a, b) => a.nights - b.nights)
    .slice(0, 8)
    .map((p) => ({ label: `${p.nights}-night ${p.title}`, href: `/destinations/thailand/${p.slug}` })),
];

// Only guide content that exists today (sections of the Thailand page). Add guide pages here as they are published.
const GUIDES: FooterLink[] = [
  { label: 'Thailand travel guide', href: '/destinations/thailand#discover' },
  { label: 'Best time to visit Thailand', href: '/destinations/thailand#best-time-title' },
  { label: 'Thailand travel FAQs', href: '/destinations/thailand#faq' },
  { label: 'Why book Thailand with us', href: '/destinations/thailand#why-title' },
];

export const EXPLORE_TABS = [
  { id: 'dest', label: 'Popular destinations', links: DESTINATIONS },
  { id: 'theme', label: 'Holidays by theme', links: THEMES },
  { id: 'dur', label: 'Holidays by duration', links: DURATION_LINKS },
  { id: 'guide', label: 'Travel guides', links: GUIDES },
].filter((t) => t.links.length);

const page = (label: string, href: string | null): FooterLink[] => (href ? [{ label, href }] : []);

export const COLUMNS: { heading: string; links: FooterLink[]; more?: FooterLink }[] = [
  {
    heading: 'Top destinations',
    links: ['Thailand', 'Bali', 'Maldives', 'Dubai', 'Japan'].map((n) => ({ label: `${n} packages`, href: destinationHref(n) })),
    more: { label: 'All destinations', href: '/tour-packages' },
  },
  {
    heading: 'Holidays by theme',
    links: themes.slice(0, 6).map((t) => ({ label: t.name, href: `/tour-packages?theme=${t.slug}` })),
  },
  {
    heading: 'Company',
    links: [
      ...page('About us', SITE.pages.about),
      ...page('Careers', SITE.pages.careers),
      ...page('Travel stories', SITE.pages.stories),
      { label: 'MICE & corporate', href: '/#plan-my-trip' },
      { label: 'Photo credits', href: '/credits' },
    ],
  },
  {
    heading: 'Support',
    links: [
      // The footer's own contact cards stand in for a contact page until one exists.
      ...page('Contact us', SITE.pages.contact ?? (SITE.contact.phone || SITE.contact.whatsapp || SITE.contact.officeCities.length ? '#footer-contact' : null)),
      ...page('FAQs', SITE.pages.faqs),
      { label: 'Your wishlist', href: '/wishlist' },
      { label: 'Offer terms', href: '/offers/terms' },
      ...page('Cancellation & refunds', SITE.pages.cancellation),
      ...page('Terms & conditions', SITE.pages.terms),
      ...page('Privacy policy', SITE.pages.privacy),
      ...page('Grievance officer', SITE.pages.grievance),
    ],
  },
].filter((c) => c.links.length);
