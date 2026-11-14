/**
 * Company facts shown in the footer and the Organization JSON-LD. Fill these in with real values only.
 * Anything left `null` (or empty) is hidden on the site; never put placeholder text here.
 */

export type PaymentMethod = 'upi' | 'visa' | 'mastercard' | 'rupay' | 'amex' | 'netbanking' | 'emi';
export type SocialNetwork = 'instagram' | 'facebook' | 'youtube' | 'linkedin' | 'x' | 'whatsapp';

export type SiteConfig = {
  name: string;
  url: string;
  /** One-line brand promise under the footer logo. */
  promise: string;
  contact: {
    /** E.164 format, e.g. '+911234567890'. Shown as "Call us 24×7". */
    phone: string | null;
    /** How the phone number is printed, e.g. '+91 12345 67890'. Falls back to `phone`. */
    phoneDisplay: string | null;
    /** WhatsApp number in E.164 format without spaces, e.g. '+911234567890'. */
    whatsapp: string | null;
    email: string | null;
    /** Office cities for the "Visit us" card, e.g. ['New Delhi', 'Mumbai']. */
    officeCities: string[];
    /** Optional page or map link for the "Visit us" card. */
    officesHref: string | null;
    /** Registered office for the JSON-LD address. */
    address: { street: string; city: string; region: string; postalCode: string; country: string } | null;
    /** Customer-support hours. */
    hours: string | null;
  };
  legal: {
    /** Registered company name, e.g. 'AsiaTripKart Travels Pvt Ltd'. */
    companyName: string | null;
    /** Company registration number (CIN), shown in the legal bar. */
    cin: string | null;
    gstin: string | null;
    /** Tourism registration shown as a trust badge, e.g. 'Ministry of Tourism approved · Reg. no. …'. */
    tourismRegistration: string | null;
  };
  /** Public profile URLs. Networks without a URL are not shown. */
  social: Record<SocialNetwork, string | null>;
  /**
   * Store listings for the app download banner (components/AppBanner.tsx). While null, the badges are shown without
   * links and a "Coming soon" label sits under them; once set, the badges link to the stores and the label hides.
   */
  appStoreUrl: string | null;
  playStoreUrl: string | null;
  /**
   * App-only offer shown as the dashed amber badge in the app banner, e.g. 'Extra ₹1,000 off your first app booking'.
   * Set it only when the offer really exists (with its terms); null hides the badge.
   */
  appOffer: string | null;
  /**
   * The app's REAL store rating, shown under the badges in the mobile app banner, e.g. { value: 4.8, store: 'App Store' }
   * → "★★★★★ 4.8 on App Store". Never fill in a made-up number; null shows "Coming soon" there instead.
   */
  appRating: { value: number; store: string } | null;
  /** Methods our payment gateway supports. Set any to false to hide it from "We accept". */
  payments: Record<PaymentMethod, boolean>;
  /** Pages that exist yet; links to missing pages stay hidden. */
  pages: {
    about: string | null;
    careers: string | null;
    stories: string | null;
    contact: string | null;
    faqs: string | null;
    cancellation: string | null;
    terms: string | null;
    privacy: string | null;
    grievance: string | null;
  };
};

export const SITE: SiteConfig = {
  name: 'AsiaTripKart',
  url: 'http://localhost:3000', // TODO: production domain
  promise: 'Premium holidays across Asia, planned by local experts and supported 24×7 on your trip.',
  contact: {
    phone: null, // TODO
    phoneDisplay: null,
    whatsapp: null, // TODO
    email: null, // TODO
    officeCities: [], // TODO
    officesHref: null,
    address: null, // TODO
    hours: 'Daily, 09:00–21:00 IST', // TODO: confirm (same hours as the Thailand enquiry forms)
  },
  legal: {
    companyName: null, // TODO
    cin: null, // TODO
    gstin: null, // TODO
    tourismRegistration: null, // TODO
  },
  social: {
    instagram: null, // TODO
    facebook: null,
    youtube: null,
    linkedin: null,
    x: null,
    whatsapp: null, // uses contact.whatsapp when set
  },
  appStoreUrl: null, // TODO: App Store listing URL at launch
  playStoreUrl: null, // TODO: Google Play listing URL at launch
  appOffer: null, // TODO: 'Extra ₹1,000 off your first app booking' once that offer is live
  appRating: null, // TODO: the real store rating once the app is live, e.g. { value: 4.8, store: 'App Store' }
  payments: {
    upi: true,
    visa: true,
    mastercard: true,
    rupay: true,
    amex: true,
    netbanking: true,
    emi: true,
  },
  pages: {
    about: null,
    careers: null,
    stories: null,
    contact: null,
    faqs: null,
    cancellation: null,
    terms: null,
    privacy: null,
    grievance: null,
  },
};

/** wa.me link for a WhatsApp number in E.164 format. */
export const whatsappHref = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`;
