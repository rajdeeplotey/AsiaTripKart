// /tour-packages: the choices in the address, each filter alone and together, the categories offered, every sort.
import { describe, expect, it } from 'vitest';
import { anyFilter, applyChoices, NO_CHOICES, parseChoices, toQuery, type ListingTrip } from '@/components/tour-packages/filters';

const trip = (o: Partial<ListingTrip> & { slug: string }): ListingTrip => ({
  title: o.slug, name: o.slug, destination: { slug: 'thailand', name: 'Thailand' }, nights: 5, route: '', cities: [], price: 30_000,
  href: `/destinations/thailand/${o.slug}`, image: { src: '/x.jpg', alt: '' }, categories: [], categoryNames: [], order: 0, ...o,
});
const trips = [
  trip({ slug: 'a', title: 'Phuket & Krabi', cities: ['Phuket', 'Krabi'], nights: 5, price: 28_999, categories: ['honeymoon'], categoryNames: ['Honeymoon'], order: 0 }),
  trip({ slug: 'b', title: 'Bali Escape', destination: { slug: 'bali', name: 'Bali' }, cities: ['Ubud'], nights: 6, price: 48_999, categories: ['honeymoon', 'wellness'], categoryNames: ['Honeymoon', 'Wellness'], order: 1 }),
  trip({ slug: 'c', title: 'Japan Trail', destination: { slug: 'japan', name: 'Japan' }, cities: ['Kyoto'], nights: 8, price: 164_999, categories: [], order: 2 }),
  trip({ slug: 'd', title: 'Bangkok Budget', cities: ['Bangkok'], nights: 4, price: 18_999, categories: ['family'], categoryNames: ['Family'], order: 3 }),
];
const cats = [{ slug: 'honeymoon', name: 'Honeymoon' }, { slug: 'family', name: 'Family' }, { slug: 'cruise', name: 'Cruises' }];
const known = { destinations: ['thailand', 'bali', 'japan'], categories: cats.map((c) => c.slug) };
const slugs = (q: string) => applyChoices(trips, cats, parseChoices(new URLSearchParams(q), known)).results.map((t) => t.slug);

describe('/tour-packages choices', () => {
  it('reads the address and ignores unknown values safely', () => {
    const c = parseChoices(new URLSearchParams('destination=mars&length=forever&budget=free&theme=space&sort=random&max=abc&q=<b>x</b>'), known);
    expect(c).toEqual({ ...NO_CHOICES, q: '<b>x</b>' });
    expect(parseChoices(new URLSearchParams(`q=${'x'.repeat(200)}`), known).q).toHaveLength(80);
  });
  it('writes only what is set, and reads it back the same', () => {
    const c = { ...NO_CHOICES, q: 'krabi', destination: 'thailand', length: 'short' as const, budget: '30k-60k' as const, category: 'honeymoon', sort: 'price-asc' as const };
    expect(toQuery(c)).toBe('q=krabi&destination=thailand&length=short&budget=30k-60k&theme=honeymoon&sort=price-asc');
    expect(parseChoices(new URLSearchParams(toQuery(c)), known)).toEqual(c);
    expect(toQuery(NO_CHOICES)).toBe('');
    expect(anyFilter({ ...NO_CHOICES, sort: 'longest' })).toBe(false);
  });
  it('filters by each choice alone', () => {
    expect(slugs('')).toEqual(['a', 'b', 'c', 'd']);
    expect(slugs('q=krabi')).toEqual(['a']);
    expect(slugs('q=bali')).toEqual(['b']);
    expect(slugs('q=wellness')).toEqual(['b']);
    expect(slugs('destination=thailand')).toEqual(['a', 'd']);
    expect(slugs('length=short')).toEqual(['a', 'd']);
    expect(slugs('length=mid')).toEqual(['b']);
    expect(slugs('length=long')).toEqual(['c']);
    expect(slugs('budget=under-30k')).toEqual(['a', 'd']);
    expect(slugs('budget=30k-60k')).toEqual(['b']);
    expect(slugs('budget=over-100k')).toEqual(['c']);
    expect(slugs('theme=honeymoon')).toEqual(['a', 'b']);
    expect(slugs('max=20000')).toEqual(['d']);
  });
  it('combines choices, and can come up empty', () => {
    expect(slugs('theme=honeymoon&destination=thailand&length=short&budget=under-30k')).toEqual(['a']);
    expect(slugs('theme=family&destination=bali')).toEqual([]);
  });
  it('offers only categories that still have trips (and always the chosen one)', () => {
    const offered = (q: string) => applyChoices(trips, cats, parseChoices(new URLSearchParams(q), known)).categories.map((c) => c.slug);
    expect(offered('')).toEqual(['honeymoon', 'family']);
    expect(offered('destination=bali')).toEqual(['honeymoon']);
    expect(offered('destination=bali&theme=family')).toEqual(['honeymoon', 'family']);
  });
  it('sorts; Recommended keeps the catalogue order and ties keep it too', () => {
    expect(slugs('sort=price-asc')).toEqual(['d', 'a', 'b', 'c']);
    expect(slugs('sort=price-desc')).toEqual(['c', 'b', 'a', 'd']);
    expect(slugs('sort=shortest')).toEqual(['d', 'a', 'b', 'c']);
    expect(slugs('sort=longest')).toEqual(['c', 'b', 'a', 'd']);
  });
});
