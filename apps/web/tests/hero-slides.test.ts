// Homepage hero: phones show exactly the desktop slides (same slides, order, photo file, caption, headline and country);
// only the crop and the headline's place and entrance (copy.phoneAt) may differ. Fails if a slide gains a phone-only
// photo, caption or country,
// or if the hero component starts drawing phones from anything but the slide itself.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { heroCopy, heroSlides } from '@/lib/content';
import { heroSlideView, PHONE_AT_KEYS, PHONE_ONLY_COPY_KEYS, PHONE_ONLY_SLIDE_KEYS } from '@/lib/hero-slide';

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

  it('phoneAt only places the headline and picks its phone entrance (never other words, photos or captions)', () => {
    const FX = ['rise', 'left', 'split', 'focus', 'settle', 'wipe'];
    for (const s of heroSlides) {
      const ph = heroCopy(s).phoneAt as Record<string, unknown> | undefined;
      if (!ph) continue;
      expect(Object.keys(ph).filter((k) => !(PHONE_AT_KEYS as readonly string[]).includes(k)), `${s.photo}: phoneAt keys`).toEqual([]);
      if (ph.fx !== undefined) expect(FX, `${s.photo}: phoneAt.fx`).toContain(ph.fx);
      // Phone line breaks are the same words as the headline, only in more lines.
      if (ph.lines) expect((ph.lines as string[]).join(' '), `${s.photo}: phone lines`).toBe(heroCopy(s).lines.join(' '));
    }
  });

  it('the phone entrance is used on phones only: desktop always plays fx, tablets their own fade', () => {
    // The one place an entrance is chosen: phoneAt.fx only when the phone query matches, else the slide's fx.
    const calls = source.match(/enterCopy\(block, [^;]*\);/g) ?? [];
    expect(calls).toEqual(['enterCopy(block, window.matchMedia(SMALL_PHONE_QUERY).matches && c.phoneAt?.fx ? c.phoneAt.fx : c.fx);']);
    // and the tablet fade comes first inside enterCopy, before any entrance is played.
    const body = source.slice(source.indexOf('function enterCopy('), source.indexOf("if (fx === 'rise')"));
    expect(body).toMatch(/TABLET_QUERY\)\.matches\) \{[\s\S]*?return;/);
  });

  it('the four phone headings of 10 Dec 2026: Fuji lower with the focus entrance, Dubai with the left entrance, Maldives one more word and the boat centred, Singapore lower', () => {
    const by = (photo: string) => heroCopy(heroSlides.find((s) => s.photo === photo)!);
    const fuji = by('hero_japan_fuji_enhanced');
    expect(fuji.fx).toBe('left');
    expect(fuji.phoneAt).toMatchObject({ at: 'centre', top: 0.4514, fx: 'focus' });
    const dubai = by('hero_dubai_burj_enhanced');
    expect(dubai.fx).toBe('focus');
    expect(dubai.phoneAt).toMatchObject({ at: 'left', top: 0.23, fx: 'left' });
    const maldives = by('hero_maldives_boat');
    expect(maldives.lines).toEqual(['The *Maldives*', 'is calling you']);
    expect(maldives.fx).toBe('split');
    expect(maldives.phoneAt).toMatchObject({ at: 'split', boatCentre: true });
    expect(maldives.phoneAt?.fx).toBeUndefined();
    const singapore = by('hero_singapore_jewel_enhanced');
    expect(singapore.fx).toBe('settle');
    expect(singapore.phoneAt).toMatchObject({ at: 'left', top: 0.385 });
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
