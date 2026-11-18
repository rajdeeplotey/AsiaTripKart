'use client';

import Image from 'next/image';
import { ArrowRight, Check, IndianRupee } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDest } from '../DestinationContext';
import s from './build.module.css';

const STEPS = ['Pick cities', 'Choose nights & hotels', 'Get your price'];
// Flight path across the card (viewBox 1000 × 420).
const FLIGHT = 'M -30 360 C 220 140, 560 400, 1030 70';

/**
 * "Build your own Thailand trip" — the one dark card in the results: deep-green gradient, gold hairline frame and
 * glow, dotted Thailand map texture, a plane gliding along a dashed flight path, and the island photo in the
 * homepage arch shape. Clicking anywhere on the card does the same as "Start building" (the only control), so
 * there is no nested link or button.
 */
export function BuildYourOwnCard({ onOpen }: { onOpen: () => void }) {
  const ref = useRef<HTMLElement>(null);
  // 'shown' until JS runs (never invisible without it); 'wait' if still below the fold, then 'in' once it scrolls in.
  const [phase, setPhase] = useState<'shown' | 'wait' | 'in'>('shown');
  const [motion, setMotion] = useState(false);
  const { config, map: MAP, img } = useDest();
  const photo = img(config.buildYourOwnImage);
  const hours = `${config.enquiryHours.from}–${config.enquiryHours.to} ${config.enquiryHours.tz}`;

  useEffect(() => {
    setMotion(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const el = ref.current;
    if (!el) return;
    // Fade and rise once when it first scrolls into view (IntersectionObserver, no scroll listener).
    const io = new IntersectionObserver(([e]) => {
      if (!e) return;
      if (e.isIntersecting) { setPhase((p) => (p === 'wait' ? 'in' : p)); io.disconnect(); }
      else if (e.boundingClientRect.top > 0) setPhase((p) => (p === 'shown' ? 'wait' : p));
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className={`${s.card} ${phase === 'wait' ? s.wait : phase === 'in' ? s.in : ''}`} aria-labelledby="byo-title" onClick={onOpen}>
      <div className={s.deco} aria-hidden>
        <svg className={s.map} viewBox={`0 0 ${MAP.width} ${MAP.height}`}>
          <defs>
            <pattern id="byo-dots" width="7" height="7" patternUnits="userSpaceOnUse">
              <circle cx="3.5" cy="3.5" r="1.4" />
            </pattern>
          </defs>
          <path d={MAP.path} fill="url(#byo-dots)" />
          <path d={MAP.path} className={s.mapLine} />
        </svg>
        <svg className={s.flight} viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice">
          <path id="byo-route" d={FLIGHT} className={s.route} />
          <g className={s.plane}>
            <path d="M-11 -3 L5 -3 L12 0 L5 3 L-11 3 L-7 0 Z M-2 -3 L3 -12 L6 -12 L5 -3 Z M-2 3 L3 12 L6 12 L5 3 Z" />
            {motion ? (
              <animateMotion dur="8s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear">
                <mpath href="#byo-route" />
              </animateMotion>
            ) : null}
          </g>
        </svg>
      </div>
      <span className={s.frame} aria-hidden />

      <div className={s.text}>
        <p className={s.kicker}>Tailor-made</p>
        <h3 id="byo-title" className={s.title}>{`Build your own ${config.name} trip in `}<em>10 minutes</em></h3>
        <p className={s.sub}>Pick your cities, nights and hotel style; we’ll price it and send it to you, free and with no obligation.</p>
      </div>

      <ol className={s.steps} aria-label="How it works">
          {STEPS.map((x, i) => (
            <li key={x}><span>{i + 1}</span>{x}</li>
          ))}
      </ol>

      <div className={s.actions}>
        <button type="button" className={s.cta} onClick={(e) => { e.stopPropagation(); onOpen(); }}>
          <span className={s.pulse} aria-hidden />
          Start building <ArrowRight aria-hidden size={18} />
        </button>
        <ul className={s.ticks} aria-label="About your quote">
          <li><Check aria-hidden size={14} /> Free</li>
          <li><Check aria-hidden size={14} /> No obligation</li>
          <li><Check aria-hidden size={14} /> Reply within 1 hour ({hours})</li>
        </ul>
      </div>

      <div className={s.archWrap} aria-hidden>
        <div className={s.arch}>
          <div className={s.archPhoto}>
            <Image src={photo.src} alt="" fill sizes="(min-width: 1280px) 260px, (min-width: 641px) 280px, 70vw" placeholder={photo.blurDataURL ? 'blur' : 'empty'} blurDataURL={photo.blurDataURL} />
          </div>
        </div>
        <span className={s.chip}><IndianRupee size={14} /> Your trip, your price</span>
      </div>
    </section>
  );
}
