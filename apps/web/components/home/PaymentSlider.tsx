import { BrandPlane } from '@/components/BrandPlane';
import { SITE, type PaymentMethod } from '@/config/site';
import s from './payment-slider.module.css';

/*
 * Two-row payment slider (replaces the old "Pay your way, securely" strip). Row 1: payment marks gliding left;
 * row 2: checkout perks gliding right. Only methods enabled in config/site.ts (SITE.payments) are shown.
 *
 * Marks: the brands' artwork, unmodified, straight on the section background (sources in
 * public/images/payments/CREDITS.md). No filters or opacity; only the row's edge fade softens them.
 * `mark` is the share of the file's height taken by the logo itself; the rest is the brand's own clear space, kept,
 * so the file is sized up until the visible logo is `h` tall (desktop, phones). Wide wordmarks (Visa, UPI, RuPay)
 * 26 / 22px; square marks are taller so they look the same size: Mastercard 34 / 28px, the Amex box 40 / 34px.
 * A brand without a logo file falls back to its name.
 */
type Mark = { key: PaymentMethod; name: string; logo?: { src: string; width: number; height: number; mark: number; h: [number, number] } };
const MARKS: Mark[] = [
  { key: 'upi', name: 'UPI', logo: { src: '/images/payments/upi.svg', width: 463, height: 163, mark: 1, h: [26, 22] } },
  { key: 'visa', name: 'Visa', logo: { src: '/images/payments/visa.svg', width: 1230, height: 600, mark: 0.5, h: [26, 22] } },
  { key: 'mastercard', name: 'Mastercard', logo: { src: '/images/payments/mastercard.svg', width: 999, height: 776, mark: 1, h: [34, 28] } },
  { key: 'rupay', name: 'RuPay', logo: { src: '/images/payments/rupay.svg', width: 255, height: 67, mark: 1, h: [26, 22] } },
  { key: 'amex', name: 'American Express', logo: { src: '/images/payments/amex.svg', width: 1000, height: 998, mark: 1, h: [40, 34] } },
];

// Only perks that are true today. "Instant confirmation" and "Encrypted checkout" stay off until the payment gateway
// is live and confirms them.
const PERKS: { label: string; on: boolean }[] = [
  { label: 'No-cost EMI', on: SITE.payments.emi },
  { label: 'Net banking', on: SITE.payments.netbanking },
];

// Each half of a belt must be wider than the widest row, so the items repeat inside it.
const LOGO_REPEAT = 3;
const PERK_REPEAT = 6;

function Belt({ children, repeat, className = '' }: { children: (hidden: boolean) => React.ReactNode; repeat: number; className?: string }) {
  const half = (copy: number) => (
    <ul className={s.set} aria-hidden={copy > 0 || undefined}>
      {Array.from({ length: repeat }, (_, r) => (
        <li key={r} className={s.rep} aria-hidden={(copy === 0 && r > 0) || undefined}>
          <ul className={s.items}>{children(copy > 0 || r > 0)}</ul>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={s.row}>
      <div className={`${s.belt} ${className}`}>
        {half(0)}
        <div className={s.copy}>{half(1)}</div>
      </div>
    </div>
  );
}

export function PaymentSlider() {
  const marks = MARKS.filter((m) => SITE.payments[m.key]);
  const perks = PERKS.filter((p) => p.on);
  return (
    <section className={s.section} aria-label="Payment options">
      <div className="container-av">
        {/* Focusable so keyboard users can pause the motion (it pauses on hover and focus). */}
        <div className={s.group} role="group" aria-label="Payment methods we accept" tabIndex={0}>
          <Belt repeat={LOGO_REPEAT} className={s.left}>
            {(hidden) =>
              marks.map((m) => (
                <li key={m.key} className={s.mark}>
                  {m.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- official artwork, served as-is
                    <img
                      src={m.logo.src}
                      alt={hidden ? '' : m.name}
                      width={m.logo.width}
                      height={m.logo.height}
                      className={s.logo}
                      style={{ '--share': m.logo.mark, '--h': `${m.logo.h[0]}px`, '--h-sm': `${m.logo.h[1]}px` } as React.CSSProperties}
                      decoding="async"
                      draggable={false}
                    />
                  ) : (
                    <span className={s.name}>{m.name}</span>
                  )}
                </li>
              ))
            }
          </Belt>
          <Belt repeat={PERK_REPEAT} className={s.right}>
            {() =>
              perks.map((p) => (
                <li key={p.label} className={s.perk}>
                  {/* The logo's plane, nose forward: this row slides right and BrandPlane already faces right. */}
                  <BrandPlane className={s.plane} />
                  {p.label}
                </li>
              ))
            }
          </Belt>
        </div>
      </div>
    </section>
  );
}
