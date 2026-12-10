'use client';

import { useEffect, useState } from 'react';

/**
 * DEVELOPMENT ONLY (Header.tsx renders it only when NODE_ENV is 'development'; a production build leaves it out).
 * A small chip in the bottom-right corner showing the window size live (CSS pixels) and the current screen-fit value
 * (--fit in app/globals.css, strength C), for checking a page against docs/screen-rules.md on a real screen.
 * The strength is fixed in app/globals.css; this chip only reads it.
 */
export function FitSwitch() {
  const [size, setSize] = useState('');
  const [fit, setFit] = useState('');

  useEffect(() => {
    const update = () => {
      setSize(`${window.innerWidth} x ${window.innerHeight}`);
      setFit(getComputedStyle(document.documentElement).getPropertyValue('--fit').trim());
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <div
      data-fit-switch
      aria-hidden
      style={{
        position: 'fixed', right: 12, bottom: 12, zIndex: 2147483000, padding: '7px 12px', borderRadius: 999,
        background: 'rgba(17,24,39,.88)', color: '#fff', font: '600 12px/1 system-ui, sans-serif',
        fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(0,0,0,.3)', pointerEvents: 'none',
      }}
      title="Window size in CSS pixels, and the current --fit"
    >
      {size}
      {fit && <span style={{ opacity: 0.7 }}> · fit {fit}</span>}
    </div>
  );
}
