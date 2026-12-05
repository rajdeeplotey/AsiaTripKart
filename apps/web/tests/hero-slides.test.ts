// Homepage hero: phones show exactly the desktop slides (same slides, order, photo file, caption, headline and country);
// only the crop and the headline's place may differ. Fails if a slide gains a phone-only photo, caption or country,
// or if the hero component starts drawing phones from anything but the slide itself.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { heroSlides } from '@/lib/content';
import { heroSlideView, PHONE_ONLY_COPY_KEYS, PHONE_ONLY_SLIDE_KEYS } from '@/lib/hero-slide';

const SCREEN_WORDS = /phone|mobile|small|narrow|touch/i;
const source = fs.readFileSync(path.join(import.meta.dirname, '../components/home/HeroClient.tsx'), 'utf8');

describe('homepage hero on phones matches desktop', () => {
  it('no slide carries a phone-only photo, caption, place or country (only the crop and the headline place)', () => {
    for (const s of heroSlides) {
      const extra = Object.keys(s).filter((k) => SCREEN_WORDS.test(k) && !(PHONE_ONLY_SLIDE_KEYS as readonly string[]).includes(k));
      expect(extra, `${s.photo}: slide keys`).toEqual([]);
      const copy = 'copy' in s && s.copy ? (s.copy as Record<string, unknown>) : null;
      if (copy) {
        const extraCopy = Object.keys(copy).filter((k) => SCREEN_WORDS.test(k) && !(PHONE_ONLY_COPY_KEYS as readonly string[]).includes(k));
        expect(extraCopy, `${s.photo}: copy keys`).toEqual([]);
      }
    }
  });

  it('El Nido, Philippines is the first slide, with its own caption and the brand headline', () => {
    const v = heroSlideView(heroSlides[0]!);
    expect(v).toMatchObject({ photo: 'hero_el_nido', caption: 'El Nido · Philippines', country: 'Philippines', place: 'El Nido' });
    expect(v.headline).toBe('Discover *Asia,* Crafted Around You');
  });

  it('the hero draws every screen from the slide alone (no art-directed phone photo, no destination offer)', () => {
    expect(source).not.toMatch(/<picture|<source\b/);
    expect(source).not.toMatch(/phoneOf|placeName|HeroPhone|HeroOffer/);
    expect(source).not.toMatch(/\.destination\b/);
    expect(source).toMatch(/heroSlideView\(/);
  });
});
