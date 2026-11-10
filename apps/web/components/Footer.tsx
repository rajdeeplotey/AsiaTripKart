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
 * Official acceptance marks in public/images/payments/ (see CREDITS.md there), shown unaltered on white tiles.
 * `file: null` = no official file on hand, so the slot shows the brand name as text instead.
 */
const PAYMENT_MARKS: Record<Exclude<PaymentMethod, 'netbanking' | 'emi'>, { label: string; file: string | null; w: number; h: number }> = {
  upi: { label: 'UPI', file: null, w: 0, h: 0 },
  visa: { label: 'Visa', file: '/images/payments/visa.svg', w: 295, h: 144 },
  mastercard: { label: 'Mastercard', file: null, w: 0, h: 0 },
  rupay: { label: 'RuPay', file: null, w: 0, h: 0 },
  amex: { label: 'American Express', file: '/images/payments/amex.png', w: 700, h: 700 },
};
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
        <div className={`${s.top} ${cards.length ? '' : s.topSolo}`}>
          <div>
            <p className={s.kick}>Stay inspired</p>
            <h2 className={s.h2}>Get <em>travel deals</em> and trip ideas in your inbox</h2>
            <NewsletterForm />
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
                  return (
                    <li key={m} className={`${s.pm} ${mark.file ? s.pmLogo : s.pmText}`}>
                      {mark.file ? <Image src={mark.file} alt={mark.label} width={mark.w} height={mark.h} unoptimized /> : mark.label}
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

      {/* f) sunset landmark panorama (decorative) */}
      {/* eslint-disable-next-line @next/next/no-img-element -- plain SVG file, nothing for the image optimiser to do */}
      <img className={s.pano} src="/images/footer/asia-skyline.svg" alt="" aria-hidden="true" width={1440} height={200} loading="lazy" decoding="async" />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd(socials)) }} />
    </footer>
  );
}
