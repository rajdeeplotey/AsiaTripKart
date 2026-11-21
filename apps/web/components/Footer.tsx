import Image from 'next/image';
import Link from 'next/link';
import { CalendarClock, Clock, Headset, Landmark, Lock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { SITE, whatsappHref, type PaymentMethod, type SocialNetwork } from '@/config/site';
import { BackToTop } from '@/components/footer/BackToTop';
import { ExploreTabs } from '@/components/footer/ExploreTabs';
import { LinkColumns } from '@/components/footer/LinkColumns';
import { NewsletterForm } from '@/components/footer/NewsletterForm';
import { SOCIAL, SocialIcon } from '@/components/footer/SocialIcon';
import { COLUMNS, EXPLORE_TABS } from '@/components/footer/links';
import s from '@/components/footer/footer.module.css';

/**
 * "We accept" brand tiles (all 64 × 40px; 56 × 36px below 768px), each with the brand's original logo, unaltered
 * (public/images/payments/, sources in CREDITS.md there). `file: null` would show the brand name as text instead.
 *
 * Sizing: the VISIBLE mark is sized, not the file, because some files carry their own transparent clear space
 * (`fillW`/`fillH`: the share of the file's width/height the mark takes up; `ratio`: the mark's width ÷ height).
 * The mark gets its optical target height (`markH`), capped so it stays inside the tile's safe area: 44 × 22px on
 * desktop, 38 × 19px on phones (`safeW` overrides the width for RuPay on phones, so it keeps NPCI's 10.5px minimum).
 */
type BrandMark = {
  label: string;
  file: string | null;
  w: number;
  h: number;
  fillW: number;
  fillH: number;
  ratio: number;
  markH: [desktop: number, phone: number];
  safeW?: [desktop: number, phone: number];
  safeH?: [desktop: number, phone: number];
};
const PAYMENT_MARKS: Record<Exclude<PaymentMethod, 'netbanking' | 'emi'>, BrandMark> = {
  upi: { label: 'UPI', file: '/images/payments/upi.svg', w: 370, h: 131, fillW: 1, fillH: 1, ratio: 2.831, markH: [18, 16] },
  visa: { label: 'Visa', file: '/images/payments/visa.svg', w: 295.2, h: 144, fillW: 0.756, fillH: 0.5, ratio: 3.1, markH: [14, 12] },
  mastercard: { label: 'Mastercard', file: '/images/payments/mastercard-symbol.svg', w: 1000, h: 618, fillW: 1, fillH: 1, ratio: 1.618, markH: [22, 19] },
  rupay: { label: 'RuPay', file: '/images/payments/rupay.svg', w: 204, h: 54, fillW: 1, fillH: 1, ratio: 3.801, markH: [16, 14], safeW: [44, 40] },
  // The full "AMERICAN EXPRESS" Blue Box (its two lines of text need more height than the 22px safe area to stay legible,
  // so this one fills more of its tile, still 5px clear top and bottom; `safeH`).
  amex: { label: 'American Express', file: '/images/payments/amex.svg', w: 1000, h: 997.5, fillW: 1, fillH: 1, ratio: 1.0025, markH: [30, 26], safeH: [30, 26] },
};
const SAFE: { w: [number, number]; h: [number, number] } = { w: [44, 38], h: [22, 19] };

/** Height of the image element so its visible mark is as tall as it may be, at desktop (0) or phone (1) size. */
function logoHeight(m: BrandMark, size: 0 | 1) {
  const maxW = (m.safeW ?? SAFE.w)[size];
  const markH = Math.min(m.markH[size], (m.safeH ?? SAFE.h)[size], maxW / m.ratio);
  return `${(markH / m.fillH).toFixed(2)}px`;
}
const PAYMENT_ORDER: PaymentMethod[] = ['upi', 'visa', 'mastercard', 'rupay', 'amex', 'netbanking', 'emi'];
const SOCIAL_ORDER: SocialNetwork[] = ['instagram', 'facebook', 'youtube', 'linkedin', 'x', 'whatsapp'];

const LOGO = { src: '/brand/asiatripkart-horizontal-white.png', width: 1600, height: 196 };

function contactCards() {
  const { phone, phoneDisplay, whatsapp, officeCities, officesHref } = SITE.contact;
  const cards: { key: string; href?: string; external?: boolean; icon: React.ReactNode; title: string; sub: string }[] = [];
  if (phone) cards.push({ key: 'call', href: `tel:${phone}`, icon: <Phone />, title: 'Call us 24×7', sub: phoneDisplay ?? phone });
  if (whatsapp) cards.push({ key: 'wa', href: whatsappHref(whatsapp), external: true, icon: <MessageCircle />, title: 'WhatsApp us', sub: 'Replies in minutes' });
  if (officeCities.length) {
    cards.push({
      key: 'visit', href: officesHref ?? undefined, icon: <MapPin />, title: 'Visit us',
      sub: officeCities.length > 2 ? `${officeCities.length} cities` : officeCities.join(' · '),
    });
  }
  return cards;
}

function socialLinks() {
  return SOCIAL_ORDER.flatMap((n) => {
    const url = n === 'whatsapp' ? SITE.social.whatsapp ?? (SITE.contact.whatsapp ? whatsappHref(SITE.contact.whatsapp) : null) : SITE.social[n];
    return url ? [{ network: n, url }] : [];
  });
}

function orgJsonLd(socials: { url: string }[]) {
  const { phone, email, address } = SITE.contact;
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: SITE.name,
    ...(SITE.legal.companyName ? { legalName: SITE.legal.companyName } : {}),
    url: SITE.url,
    logo: `${SITE.url}/brand/asiatripkart-horizontal.png`,
    areaServed: 'Asia',
    ...(phone ? { telephone: phone } : {}),
    ...(email ? { email } : {}),
    ...(address
      ? { address: { '@type': 'PostalAddress', streetAddress: address.street, addressLocality: address.city, addressRegion: address.region, postalCode: address.postalCode, addressCountry: address.country } }
      : {}),
    ...(socials.length ? { sameAs: socials.map((x) => x.url) } : {}),
  };
}

export function Footer() {
  const cards = contactCards();
  const socials = socialLinks();
  const { email, hours } = SITE.contact;
  const { companyName, cin, tourismRegistration } = SITE.legal;
  const payments = PAYMENT_ORDER.filter((m) => SITE.payments[m]);
  const legalLine = [companyName, cin ? `CIN ${cin}` : null].filter(Boolean).join(' · ');
  const year = new Date().getFullYear();

  return (
    <footer id="footer" className={s.footer}>
      <div className={s.in}>
        {/* a) newsletter + contact */}
        <div className={s.top}>
          <div className={s.newsCol}>
            <p className={s.kick}>Stay inspired</p>
            <h2 className={s.h2}>Get <em>travel deals</em> and trip ideas in your inbox</h2>
            <NewsletterForm />
          </div>
          {/* Right side: the app (same "coming soon" claim as the homepage newsletter section) and, once SITE.contact has
              real values, the contact cards. The app block is for wide screens only, so tablets and phones look as before. */}
          <div className={`${s.topSide} ${cards.length ? '' : s.appOnly}`}>
          <div className={s.app}>
            <p className={s.appTitle}>The Asia<span className={s.appTitleHi}>Trip</span>Kart app</p>
            <p className={s.appSub}>Your itinerary offline, live trip updates and one-tap support.</p>
            <ul className={s.appBadges} aria-label="App availability">
              {['App Store', 'Google Play'].map((store) => (
                <li key={store} className={s.appBadge}>
                  <span>Coming soon on</span>
                  <b>{store}</b>
                </li>
              ))}
            </ul>
          </div>
          {cards.length ? (
            <ul id="footer-contact" className={s.contact} aria-label="Contact us">
              {cards.map((c) => {
                const inner = (
                  <>
                    <span className={s.ic} aria-hidden>{c.icon}</span>
                    <span className={s.cpText}><b>{c.title}</b><span>{c.sub}</span></span>
                  </>
                );
                return (
                  <li key={c.key}>
                    {c.href ? (
                      <a className={s.cp} href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener' } : {})}>{inner}</a>
                    ) : (
                      <div className={s.cp}>{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : null}
          </div>
        </div>

        {/* b) tabbed SEO links */}
        <ExploreTabs tabs={EXPLORE_TABS} />

        {/* c) brand + link columns */}
        <div className={s.cols}>
          <div className={s.brand}>
            <Link href="/" className={s.logo}>
              <Image src={LOGO.src} alt="AsiaTripKart" width={LOGO.width} height={LOGO.height} sizes="180px" />
            </Link>
            <p>{SITE.promise}</p>
            {email || hours ? (
              <ul>
                {email ? <li><Mail aria-hidden /><a href={`mailto:${email}`}>{email}</a></li> : null}
                {hours ? <li><Clock aria-hidden /><span>{hours}</span></li> : null}
              </ul>
            ) : null}
          </div>
          <LinkColumns columns={COLUMNS} />
        </div>

        {/* d) trust + payments */}
        <div className={s.trust}>
          <ul className={s.badges} aria-label="Why book with us">
            {tourismRegistration ? <li className={s.bdg}><ShieldCheck aria-hidden />{tourismRegistration}</li> : null}
            <li className={s.bdg}><Lock aria-hidden />Secure payments</li>
            <li className={s.bdg}><Headset aria-hidden />24×7 on-trip support</li>
          </ul>
          {payments.length ? (
            <div className={s.pay}>
              <small id="footer-pay">We accept</small>
              <ul aria-labelledby="footer-pay">
                {payments.map((m) => {
                  if (m === 'netbanking' || m === 'emi') {
                    const Icon = m === 'netbanking' ? Landmark : CalendarClock;
                    return <li key={m} className={`${s.pm} ${s.pmText}`}><Icon aria-hidden />{m === 'netbanking' ? 'Net banking' : 'EMI'}</li>;
                  }
                  const mark = PAYMENT_MARKS[m];
                  if (!mark.file) {
                    return <li key={m} className={`${s.pm} ${s.pmBrand} ${s.pmName}`} title={mark.label}>{mark.label}</li>;
                  }
                  // Width follows from the file's own proportions (never set together with the height).
                  const vars = { '--logo-h': logoHeight(mark, 0), '--logo-h-sm': logoHeight(mark, 1) } as React.CSSProperties;
                  return (
                    <li key={m} className={`${s.pm} ${s.pmBrand}`} style={vars} title={mark.label}>
                      <Image src={mark.file} alt={mark.label} width={mark.w} height={mark.h} unoptimized />
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>

        {/* e) legal bar */}
        <div className={s.legal}>
          <p>
            © {year} AsiaTripKart. All rights reserved.
            {legalLine ? <span className={s.legalName}> · {legalLine}</span> : null}
          </p>
          {socials.length ? (
            <ul className={s.soc} aria-label="AsiaTripKart on social media">
              {socials.map(({ network, url }) => (
                <li key={network}>
                  <a href={url} target="_blank" rel="noopener" aria-label={`AsiaTripKart on ${SOCIAL[network].name}`}>
                    <SocialIcon network={network} />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <BackToTop />
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd(socials)) }} />
    </footer>
  );
}
