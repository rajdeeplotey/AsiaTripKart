import Image from 'next/image';
import type { CSSProperties } from 'react';
import login from '@/components/account/login/login.module.css';
import heroCss from '@/components/home/hero.module.css';
import m from '@/components/tour-packages/explore-mobile.module.css';
import t from '@/components/trips/trips.module.css';
import w from '@/components/wishlist/wishlist-phone.module.css';
import { ELNIDO_BANNER } from '@/lib/phone-banner';
import g from './glass.module.css';
import { PHONE_BANNER_SIZES } from './phone-sizes';
import sk from './bar-loading.module.css';

// The loading views of the task bar's five pages (their loading.tsx files). Next.js shows one the moment its page is
// tapped (it is what is fetched ahead for a page made per customer, and never holds any of their data), until the page
// itself arrives. Each is drawn with its page's own frame, so the real page takes its place without a jump: the same
// photo banner (the El Nido photo, the same crop and size) and glass caption, the same search capsule or glass cards;
// what waits for data is a soft placeholder. Marked data-skeleton and aria-busy.

const pulse = `${sk.block} ${sk.pulse}`;
const FUJI = '/JAPAN1%20ENHANCED.jpg'; // the login page's photo (LoginScreen.tsx)
const box = (width: number | string, height: number, radius?: number): CSSProperties => ({ width, height, borderRadius: radius });

/** A line still to come, inside a real text line of the caption. */
const Line = ({ width }: { width: string }) => <span className={`${sk.line} ${sk.pulse}`} style={{ width }} />;

function Banner({ className, cap, children }: { className?: string; cap?: string; children: React.ReactNode }) {
  return (
    <section className={className} data-photo>
      <Image src={ELNIDO_BANNER.src} alt="" fill sizes={PHONE_BANNER_SIZES} quality={75} loading="eager" fetchPriority="high" style={{ objectPosition: ELNIDO_BANNER.position }} />
      <div className={`${cap} ${g.caption}`} data-glass="caption">{children}</div>
    </section>
  );
}

/** Rows of trip-card placeholders under a banner. */
function Cards({ pad }: { pad?: string }) {
  return (
    <div className={pad}>
      <div className={sk.stack}>
        <div className={pulse} style={box('46%', 22, 8)} />
        <div className={sk.row}>
          <div className={pulse} style={box(236, 290, 22)} />
          <div className={pulse} style={box(236, 290, 22)} />
        </div>
      </div>
    </div>
  );
}

export function ExploreLoading() {
  return (
    <>
      <div className={m.root} data-skeleton aria-busy="true">
        <Banner className={m.ban} cap={m.banCap}>
          <p className={m.eyb}>Explore</p>
          <p className={m.t1}>Asia <em>tour packages</em></p>
          <p className={m.sub}>Handpicked trips, planned around you</p>
          <ul className={m.gst}>
            {[64, 92, 104].map((width) => <li key={width} className={g.pill} data-glass="pill" style={{ width }}>&nbsp;</li>)}
          </ul>
        </Banner>
        <div className={m.pad}>
          <div className={`${m.srch} ${g.control}`} />
          <div className={sk.stack}>
            <div className={sk.row}>
              {[0, 1, 2, 3, 4].map((i) => <div key={i} className={pulse} style={box(62, 62, 31)} />)}
            </div>
            <div className={sk.row}>
              {[86, 104, 96, 110].map((width) => <div key={width} className={pulse} style={box(width, 38, 99)} />)}
            </div>
          </div>
        </div>
        <Cards pad={m.pad} />
      </div>
      <div className={sk.desk} data-skeleton />
    </>
  );
}

/** Trips: signed out, nothing booked or with bookings, the banner and caption have the same size. */
export function TripsLoading() {
  return (
    <>
      <div className={t.root} data-skeleton aria-busy="true">
        <Banner className={t.ban} cap={t.cap}>
          <div className={t.capText}>
            <p className={t.eyb}>My trips</p>
            <p className={t.t1}><Line width="70%" /></p>
            <p className={t.sub}><Line width="92%" /><br /><Line width="60%" /></p>
          </div>
        </Banner>
        <Cards pad={w.pad} />
      </div>
      <div className={sk.desk} data-skeleton />
    </>
  );
}

export function WishlistLoading() {
  return (
    <>
      <div className={w.root} data-skeleton aria-busy="true">
        <Banner className={w.ban} cap={w.cap}>
          <div className={w.capText}>
            <p className={w.eyb}>Wishlist</p>
            <p className={w.t1}><Line width="62%" /></p>
            <p className={w.sub}><Line width="88%" /></p>
          </div>
        </Banner>
        <Cards pad={w.pad} />
      </div>
      <div className={sk.desk} data-skeleton />
    </>
  );
}

/** Account: the login page (components/account/login/LoginScreen.tsx): the same Mount Fuji photo, logo and label, the
 *  form still to come. There is no login system in this copy yet, so /account is always the login page. */
export function AccountLoading() {
  return (
    <div className={login.page} data-skeleton aria-busy="true">
      <div aria-hidden className={login.photo}>
        <Image src={FUJI} alt="" fill priority quality={80} sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" />
      </div>
      <div className={login.form}>
        <Image className={login.logo} src="/brand/asiatripkart-horizontal-white.png" alt="" width={1600} height={196} priority sizes="(max-width: 767.98px) 236px, 280px" />
        <p className={login.label}>My account</p>
        <div className={sk.form} />
      </div>
    </div>
  );
}

/** Home: the hero's own box (same height on every screen), in the colour behind its photos. */
export function HomeLoading() {
  return (
    <section
      data-skeleton
      aria-busy="true"
      className={`${heroCss.hero} ${sk.hero} relative isolate z-[1] flex min-h-[max(30rem,calc(100svh-var(--tabbar-h,calc(4rem+env(safe-area-inset-bottom)))))] flex-col lg:min-h-[max(35rem,100svh)]`}
    />
  );
}
