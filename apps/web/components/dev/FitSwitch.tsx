'use client';

import { useEffect, useState } from 'react';

/**
 * DEVELOPMENT ONLY (Header.tsx renders it only when NODE_ENV is 'development'; a production build leaves it out).
 * A small chip in the bottom-right corner for choosing the screen-fit strength (--fit in app/globals.css) on a real
 * screen: it shows the window size live (CSS pixels) and sets html[data-fit] to off (today's sizes), A, B or C.
 * The choice lasts for the browser tab's session (sessionStorage), so it holds while browsing. Default C (the site's own ladder).
 */
const KEY = 'av-fit';
const CHOICES = [
  { id: 'off', label: 'Off', title: "Off: today's sizes (no screen fit)" },
  { id: 'A', label: 'A', title: 'A Gentle: 0.90 at 730px high' },
  { id: 'B', label: 'B', title: 'B Medium: 0.84 at 730px high' },
  { id: 'C', label: 'C', title: 'C Strong: 0.78 at 730px high' },
] as const;
type Choice = (typeof CHOICES)[number]['id'];

function readChoice(): Choice {
  try {
    const v = sessionStorage.getItem(KEY);
    if (CHOICES.some((c) => c.id === v)) return v as Choice;
  } catch {
    // storage blocked: default
  }
  return 'C';
}

export function FitSwitch() {
  const [choice, setChoice] = useState<Choice>('C');
  const [size, setSize] = useState('');
  const [fit, setFit] = useState('');

  useEffect(() => {
    const c = readChoice();
    setChoice(c);
    document.documentElement.dataset.fit = c;
    const update = () => {
      setSize(`${window.innerWidth} x ${window.innerHeight}`);
      setFit(getComputedStyle(document.documentElement).getPropertyValue('--fit').trim());
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  function pick(c: Choice) {
    setChoice(c);
    document.documentElement.dataset.fit = c;
    try {
      sessionStorage.setItem(KEY, c);
    } catch {
      // storage blocked: this page only
    }
    // Let layouts that measure themselves (sliders, the hero copy) settle on the new sizes.
    window.dispatchEvent(new Event('resize'));
    requestAnimationFrame(() => setFit(getComputedStyle(document.documentElement).getPropertyValue('--fit').trim()));
  }

  return (
    <div
      data-fit-switch
      style={{
        position: 'fixed', right: 12, bottom: 12, zIndex: 2147483000, display: 'flex', alignItems: 'center', gap: 6,
        padding: '5px 6px 5px 10px', borderRadius: 999, background: 'rgba(17,24,39,.88)', color: '#fff',
        font: '600 12px/1 system-ui, sans-serif', boxShadow: '0 6px 20px rgba(0,0,0,.3)',
      }}
    >
      <span style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }} title="Window size in CSS pixels, and the current --fit">
        {size}
        {fit && <span style={{ opacity: 0.7 }}> · fit {fit}</span>}
      </span>
      {CHOICES.map((c) => (
        <button
          key={c.id}
          type="button"
          title={c.title}
          aria-pressed={choice === c.id}
          onClick={() => pick(c.id)}
          style={{
            minWidth: 30, height: 26, padding: '0 8px', borderRadius: 999, border: 0, cursor: 'pointer',
            font: 'inherit', background: choice === c.id ? '#FCB213' : 'rgba(255,255,255,.14)', color: choice === c.id ? '#111827' : '#fff',
          }}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
