'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * iOS-picker-style "detent" feedback for sliders: each tick() is a light 8ms vibration (where supported, e.g. Android
 * Chrome; iPhone Safari has no Vibration API) plus a very quiet click synthesised with Web Audio (no audio file).
 *
 * - Sound starts only after the visitor's first pointerdown/touchstart/keydown on the page (browsers block audio
 *   before that); one AudioContext, made on the first click, is shared by every slider. On Safari the audio session is set to "ambient", so an
 *   iPhone on silent stays silent.
 * - Ticks are spaced at least 35ms apart, so a fast swipe past several cards gives distinct quick ticks.
 * - Muted: no sound and no vibration. The choice is kept in localStorage (shared by all sliders); without a saved
 *   choice it starts on, or muted when the visitor prefers reduced motion.
 */

const STORAGE_KEY = 'av:slider-feedback-muted';
const MIN_GAP_MS = 35;
const MAX_QUEUED = 6; // a very fast fling doesn't leave a long tail of ticks behind it

let ctx: AudioContext | null = null;
let unlockListening = false;
let interacted = false; // no sound or vibration before the visitor's first real interaction

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };
type ActivationNavigator = Navigator & { userActivation?: { hasBeenActive: boolean } };

/**
 * Note the visitor's first real interaction anywhere on the page (browsers block audio before that). The shared
 * AudioContext itself is made only when a slider first plays a click (ensureAudio), never in this handler: creating one
 * takes tens of milliseconds, and the first interaction is often a key held or a finger dragged to scroll the page.
 */
function listenForUnlock() {
  if (unlockListening || typeof window === 'undefined') return;
  unlockListening = true;
  const events = ['pointerdown', 'touchstart', 'keydown'] as const;
  const unlock = () => {
    interacted = true;
    events.forEach((t) => window.removeEventListener(t, unlock, true));
  };
  events.forEach((t) => window.addEventListener(t, unlock, { capture: true, passive: true }));
}

/** The shared AudioContext, made (or woken) on a slider's first click after the visitor has interacted. */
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

/** ~25ms click: a 1800Hz sine with a fast decay, plus a tiny 120Hz thump underneath. */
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

  // Plays the waiting ticks one by one; each waits until 35ms have passed since the previous one actually played.
  const drain = useCallback(() => {
    timer.current = undefined;
    if (!pending.current) return;
    const wait = lastPlayed.current + MIN_GAP_MS - performance.now();
    if (wait > 0) {
      timer.current = window.setTimeout(drain, wait);
      return;
    }
    pending.current--;
    lastPlayed.current = performance.now();
    if (!mutedRef.current) play(vibrateMs.current);
    if (pending.current) timer.current = window.setTimeout(drain, MIN_GAP_MS);
  }, []);

  /** One detent per column passed; several are played one after another, at least 35ms apart. */
  const tick = useCallback(
    (count = 1, vibrate?: number) => {
      if (mutedRef.current || count < 1) return;
      vibrateMs.current = vibrate;
      pending.current = Math.min(MAX_QUEUED, pending.current + count);
      if (timer.current === undefined) drain();
    },
    [drain],
  );

  return { tick, muted, setMuted };
}
