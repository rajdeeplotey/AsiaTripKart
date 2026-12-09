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

/** The fields the "Personal details" sheet may change (checked again on the server). */
export const PROFILE_LIMITS = { name: 80, mobile: 20, city: 60 } as const;
export const MOBILE_RE = /^\+?[0-9][0-9 ()-]{5,18}[0-9]$/;
export const NAME_RE = /^[\p{L}][\p{L}\p{M} .'-]*$/u;
