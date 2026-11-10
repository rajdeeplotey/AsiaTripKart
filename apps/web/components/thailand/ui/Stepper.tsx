'use client';

import { Minus, Plus } from 'lucide-react';
import { useId } from 'react';
import s from './ui.module.css';

/** Number stepper with a visible label, live value and ±1 buttons that disable at the limits. */
export function Stepper({ label, hint, value, min = 0, max = 20, onChange }: { label: string; hint?: string; value: number; min?: number; max?: number; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div className={s.stepper} role="group" aria-labelledby={id}>
      <span id={id} className={s.stepperLabel}>
        {label} {hint && <small>{hint}</small>}
      </span>
      <span className={s.stepperControls}>
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
          <Minus aria-hidden size={16} />
        </button>
        <output aria-live="polite">{value}</output>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
          <Plus aria-hidden size={16} />
        </button>
      </span>
    </div>
  );
}
