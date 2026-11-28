'use client';

import { useEffect, useState } from 'react';

type Step = { wordIndex: number; length: number; phase: 'type' | 'hold' | 'delete' | 'gap' };

function advance(step: Step, words: readonly string[]): Step {
  const { wordIndex, length, phase } = step;
  const wordLength = words[wordIndex]?.length ?? 0;
  if (phase === 'type') return length + 1 >= wordLength ? { ...step, length: wordLength, phase: 'hold' } : { ...step, length: length + 1 };
  if (phase === 'gap') return { wordIndex: (wordIndex + 1) % words.length, length: 1, phase: 'type' };
  return length <= 1 ? { ...step, length: 0, phase: 'gap' } : { ...step, length: length - 1, phase: 'delete' };
}

/**
 * Types and erases each word in turn, looping forever. Turning `enabled` off starts the current word over
 * when it comes back; `paused` freezes it mid-letter instead.
 */
export function useTypewriter(
  words: readonly string[],
  { typeMs, deleteMs, holdMs, gapMs, enabled, paused = false }: { typeMs: number; deleteMs: number; holdMs: number; gapMs: number; enabled: boolean; paused?: boolean },
) {
  const [step, setStep] = useState<Step>({ wordIndex: 0, length: 0, phase: 'type' });
  const { wordIndex, length, phase } = step;

  useEffect(() => {
    if (!enabled) setStep((s) => ({ ...s, length: 0, phase: 'type' }));
  }, [enabled]);

  // Each step schedules the next, so there is only ever one timer to clear.
  useEffect(() => {
    if (!enabled || paused || words.length === 0) return;
    const delay = { type: typeMs, hold: holdMs, delete: deleteMs, gap: gapMs }[phase];
    const t = setTimeout(() => setStep((s) => advance(s, words)), delay);
    return () => clearTimeout(t);
  }, [words, typeMs, deleteMs, holdMs, gapMs, enabled, paused, wordIndex, length, phase]);

  return { text: words[wordIndex]?.slice(0, length) ?? '', wordIndex };
}

/** A short blank, the same before every word: the erase ends this long before the next word comes (owner's request). */
const WORD_GAP_MS = 300;
/** How the rest of a word's time (cycleMs − WORD_GAP_MS) is shared: typing it, holding it whole, erasing it. */
const TYPE_SHARE = 0.35;
const HOLD_SHARE = 0.4;
const ERASE_SHARE = 0.25;
/** A word still on screen when the next one arrives is cleared at this pace per letter. */
const CATCH_UP_MS = 35;

type WordStep = { shown: string; length: number; phase: 'type' | 'hold' | 'erase' | 'done' };

/**
 * Types one given word (the homepage hero passes the current slide's country). With `cycleMs`, every word takes the
 * same time whatever its length: it is typed over about a third of cycleMs, held, then erased, so a long name types
 * faster per letter than a short one and each word fits its slide. Without it, the word is typed at `typeMs` per letter
 * and held. Each word's erase ends WORD_GAP_MS before the next is due, so there is the same short blank between words. When `word` changes, anything left of the old one is cleared quickly and the new one starts at once.
 * `enabled` and `paused` work as in useTypewriter.
 */
export function useTypewriterWord(
  word: string,
  {
    typeMs,
    cycleMs,
    until,
    enabled,
    paused = false,
  }: { typeMs: number; cycleMs?: number; until?: number | null; enabled: boolean; paused?: boolean },
) {
  // `shown`: the word on screen (still the old one while it is being cleared); `length`: how much of it is visible.
  const [step, setStep] = useState<WordStep>({ shown: word, length: 0, phase: 'type' });
  const { shown, length, phase } = step;

  useEffect(() => {
    if (!enabled) setStep((s) => ({ ...s, length: 0, phase: 'type' }));
  }, [enabled]);

  useEffect(() => {
    if (!enabled || paused) return;
    const n = Math.max(shown.length, 1);
    const work = cycleMs ? Math.max(cycleMs - WORD_GAP_MS, 0) : 0;
    let delay: number;
    let next: WordStep;
    if (shown !== word) {
      if (length === 0) {
        // The old word is gone: the new one starts at once, its first letter already on screen.
        setStep({ shown: word, length: Math.min(1, word.length), phase: 'type' });
        return;
      }
      [delay, next] = [CATCH_UP_MS, { shown, length: length - 1, phase: 'erase' }];
    } else if (!cycleMs && phase !== 'type') {
      // cycleMs taken away mid-erase (the slideshow was paused): type the word back and hold it.
      setStep({ shown, length, phase: 'type' });
      return;
    } else if (phase === 'type') {
      if (length >= n) {
        // Whole word on screen: hold it for a moment, then erase it (only with cycleMs; without it, it stays).
        if (!cycleMs) return;
        // `until` (when the next word is due, Date.now() time): the hold ends so the erase finishes WORD_GAP_MS before
        // it, however late the slide came in. Not known yet (or already past): the hold's usual share.
        const eraseFor = work * ERASE_SHARE;
        const left = until ? until - WORD_GAP_MS - eraseFor - Date.now() : -1;
        [delay, next] = [left >= 0 ? left : work * HOLD_SHARE, { shown, length, phase: 'erase' }];
      } else [delay, next] = [cycleMs ? (work * TYPE_SHARE) / n : typeMs, { shown, length: length + 1, phase: 'type' }];
    } else if (phase === 'erase' && cycleMs && length > 0) {
      [delay, next] = [(work * ERASE_SHARE) / n, { shown, length: length - 1, phase: length - 1 > 0 ? 'erase' : 'done' }];
    } else return; // done: blank until the next word
    const t = setTimeout(() => setStep(next), delay);
    return () => clearTimeout(t);
  }, [word, shown, length, phase, typeMs, cycleMs, until, enabled, paused]);

  return shown.slice(0, length);
}
