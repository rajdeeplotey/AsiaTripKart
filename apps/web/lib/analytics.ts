/**
 * Fire-and-forget analytics event. The site has no analytics provider yet, so this forwards to whichever tag is
 * installed later: Google Tag Manager (window.dataLayer) and/or GA4 (window.gtag). Without one it does nothing.
 */
type Params = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (command: 'event', name: string, params?: Params) => void;
  }
}

export function track(event: string, params: Params = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer?.push({ event, ...params });
  window.gtag?.('event', event, params);
  if (process.env.NODE_ENV === 'development') console.debug('[analytics]', event, params);
}
