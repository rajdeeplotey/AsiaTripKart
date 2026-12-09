/** The Account page's data shape (lib/account.ts fills it on the server). Shared with the client components. */

export type NextTrip = {
  href: string; // the trip's own page in the account
  title: string;
  photo: { src: string; alt: string } | null;
  daysAway: number;
  dates: string; // e.g. "14 to 19 Jan 2027", formatted on the server
  travellers: string; // e.g. "2 adults"
  /** Null when the booking has nothing to pay (then only "Open trip" shows). */
  money: {
    paidShare: number; // 0 to 1, for the thin bar
    paid: string; // "₹14,500"
    total: string;
    balance: string; // "₹43,498"
    balanceBy: string; // "31 Dec"
    payHref: string; // the server payment flow for this booking
  } | null;
  /* Desktop window only (Part 6). Each is left out of the card when the server does not send it. */
  /** The booking's state in plain words, e.g. "Confirming your trip"; tone picks the pill colour. */
  status?: { label: string; tone: 'ok' | 'wait' | 'grey' } | null;
  bookingRef?: string | null;
  /** The four steps of a booking, in order, each done or not, as the server reports them. */
  steps?: { label: string; done: boolean }[] | null;
  invoiceHref?: string | null;
};

export type AccountSummary = {
  fullName: string | null;
  initials: string | null;
  email: string;
  emailVerified: boolean;
  mobile: string | null;
  city: string | null;
  counts: {
    upcomingTrips: number | null;
    /** Null: the page counts the trips saved on this device. */
    savedTrips: number | null;
    travellers: number | null;
    openEnquiries: number | null;
  };
  nextTrip: NextTrip | null;
};

/**
 * What the header needs for its account button and menu on every page (GET /api/account/me), for the signed-in
 * customer only. Made per request on the server; never cached (P1).
 */
export type AccountBrief = Pick<AccountSummary, 'fullName' | 'initials' | 'email'> & {
  counts: Pick<AccountSummary['counts'], 'upcomingTrips' | 'savedTrips'>;
};
export type MeAnswer = { signedIn: false } | { signedIn: true; account: AccountBrief };

/**
 * A small cookie that only says "this browser has a session" (value 1, nothing personal), readable by the page so
 * the header can hold its account place without showing "Log in" first. The login must set it next to the session
 * cookie, with the same lifetime, and log out clears it. The session itself stays in its own httpOnly cookie.
 */
export const SIGNED_IN_HINT = 'atk_in';

/** The fields the "Personal details" sheet may change (checked again on the server). */
export const PROFILE_LIMITS = { name: 80, mobile: 20, city: 60 } as const;
export const MOBILE_RE = /^\+?[0-9][0-9 ()-]{5,18}[0-9]$/;
export const NAME_RE = /^[\p{L}][\p{L}\p{M} .'-]*$/u;
