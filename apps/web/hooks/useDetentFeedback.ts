'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * iOS-picker-style "detent" feedback for sliders: each tick() is a short vibration (where supported, e.g. Android
 * Chrome; iPhone Safari has no Vibration API) plus a quiet click synthesised with Web Audio (no audio file, no <audio>
 * element, no silent-audio "unlock" trick, so an iPhone on silent stays silent).
 *
 * - The sound is prepared on the visitor's first touch (touchend / pointerup / click / keydown: a user gesture, which
 *   iPhones need before Web Audio may start) and never plays before that. On Safari the audio session is set to
 *   "ambient": it follows the ring/silent switch. On Android a website cannot read ring or silent mode: the tick
 *   follows the media volume. If the browser refuses audio, nothing happens and nothing is logged.
 * - Phones and tablets (below 1024px, mobile M2): a soft ~60ms tick, ticks at least 120ms apart, an 8ms vibration with
 *   each; the saved mute choice does not apply there (the mute button is desktop-only). Desktop keeps its 25ms click,
 *   35ms spacing and mute button.
 * - Muted (desktop): no sound and no vibration. The choice is kept in localStorage (shared by all sliders); without a
 *   saved choice it starts on, or muted when the visitor prefers reduced motion.
 */

const STORAGE_KEY = 'av:slider-feedback-muted';
const MIN_GAP_MS = 35;
const PHONE_GAP_MS = 120;
const PHONE_MQ = '(max-width: 1023.98px)';
const MAX_QUEUED = 6; // a very fast fling doesn't leave a long tail of ticks behind it

let ctx: AudioContext | null = null;
let unlockListening = false;
let interacted = false; // no sound or vibration before the visitor's first real interaction

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };
type ActivationNavigator = Navigator & { userActivation?: { hasBeenActive: boolean } };

const isPhone = () => typeof window !== 'undefined' && window.matchMedia(PHONE_MQ).matches;

/** Make (or wake) the shared AudioContext. Called inside the first user gesture, and again before each tick. */
function ensureAudio() {
  if (!interacted) return null;
  try {
    if (!ctx) {
      const session = (navigator as AudioSessionNavigator).audioSession;
      if (session) session.type = 'ambient';
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
  } catch {
    /* no audio on this device */
  }
  return ctx;
}

/**
 * Note the visitor's first real interaction anywhere on the page (browsers block audio before that) and prepare the
 * sound in that same gesture: an iPhone only lets Web Audio start inside one (touchend, click), never from a scroll.
 */
function listenForUnlock() {
  if (unlockListening || typeof window === 'undefined') return;
  unlockListening = true;
  const events = ['touchend', 'pointerup', 'click', 'keydown'] as const;
  const unlock = () => {
    interacted = true;
    ensureAudio();
    if (ctx && ctx.state === 'running') events.forEach((t) => window.removeEventListener(t, unlock, true));
  };
  events.forEach((t) => window.addEventListener(t, unlock, { capture: true, passive: true }));
}

/** Desktop: a ~25ms click, a 1800Hz sine with a fast decay, plus a tiny 120Hz thump underneath. */
function playClick() {
  ensureAudio();
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime;
  const tone = (freq: number, peak: number, length: number) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(peak, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(t);
    osc.stop(t + length + 0.005);
  };
  tone(1800, 0.06, 0.025);
  tone(120, 0.03, 0.02);
}

/** Phones: a soft, quiet ~60ms tick: a 900Hz sine gliding down to 600Hz with a 4ms attack and a smooth decay, plus a
 *  faint 160Hz body. Quiet on purpose (peak 0.045). */
function playSoftTick() {
  ensureAudio();
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime;
  const voice = (from: number, to: number, peak: number, length: number) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(t);
    osc.stop(t + length + 0.01);
  };
  voice(900, 600, 0.045, 0.06);
  voice(160, 140, 0.02, 0.05);
}

function buzz(ms = 8) {
  try {
    // Browsers only allow vibration after the visitor has interacted with the page; skip it before that instead of
    // letting the browser log a blocked call.
    const activation = (navigator as ActivationNavigator).userActivation;
    if ('vibrate' in navigator && (!activation || activation.hasBeenActive)) navigator.vibrate(ms);
  } catch {
    /* not supported (e.g. iPhone Safari) */
  }
}

function play(vibrateMs?: number) {
  if (!interacted) return;
  if (isPhone()) {
    buzz(vibrateMs ?? 9);
    playSoftTick();
    return;
  }
  buzz(vibrateMs);
  playClick();
}

export function useDetentFeedback() {
  const [muted, setMutedState] = useState(false);
  const mutedRef = useRef(false);
  const lastPlayed = useRef(-Infinity);
  const pending = useRef(0); // ticks waiting to be played
  const vibrateMs = useRef<number | undefined>(undefined);
  const timer = useRef<number | undefined>(undefined);

  // After mount: the server can't read localStorage or the motion preference.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* storage blocked */
    }
    const initial = saved === null ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : saved === '1';
    mutedRef.current = initial;
    setMutedState(initial);
    listenForUnlock();
    return () => window.clearTimeout(timer.current);
  }, []);

  const setMuted = useCallback((value: boolean) => {
    mutedRef.current = value;
    if (value) pending.current = 0;
    setMutedState(value);
    try {
      localStorage.setItem(STORAGE_KEY, value ? '1' : '0');
    } catch {
      /* storage blocked: the choice lasts for this visit only */
    }
  }, []);

  /** Muted applies on desktop only (phones have no mute button). */
  const silent = () => mutedRef.current && !isPhone();

  // Plays the waiting ticks one by one, each at least the gap after the previous one actually played.
  const drain = useCallback(() => {
    timer.current = undefined;
    if (!pending.current) return;
    const gap = isPhone() ? PHONE_GAP_MS : MIN_GAP_MS;
    const wait = lastPlayed.current + gap - performance.now();
    if (wait > 0) {
      timer.current = window.setTimeout(drain, wait);
      return;
    }
    pending.current--;
    lastPlayed.current = performance.now();
    if (!silent()) play(vibrateMs.current);
    if (pending.current) timer.current = window.setTimeout(drain, gap);
  }, []);

  /** One detent per card that arrives; several are played one after another, at least the gap apart. */
  const tick = useCallback(
    (count = 1, vibrate?: number) => {
      if (silent() || count < 1) return;
      vibrateMs.current = vibrate;
      pending.current = Math.min(MAX_QUEUED, pending.current + count);
      if (timer.current === undefined) drain();
    },
    [drain],
  );

  return { tick, muted, setMuted };
}
