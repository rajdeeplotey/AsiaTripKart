import { heroCopy, heroSlides } from './content';

type Slide = (typeof heroSlides)[number];

/**
 * What a homepage hero slide shows, at every width (HeroClient reads it for phones and desktop alike): its one photo,
 * caption, headline, place and country. Phones may only crop the photo differently (focusPhone) and place the headline
 * differently (copy.phoneAt); they never get another photo, caption or country (tests/hero-slides.test.ts).
 */
export function heroSlideView(s: Slide) {
  const c = heroCopy(s);
  return { photo: s.photo, caption: c.label, headline: c.lines.join(' '), place: s.name, country: s.country };
}

/** The only slide fields that may differ by screen: the phone crop (slide) and the phone headline position (copy). */
export const PHONE_ONLY_SLIDE_KEYS = ['focusPhone'] as const;
export const PHONE_ONLY_COPY_KEYS = ['phoneAt'] as const;
