// Client helper for the Thailand lead forms → POST /api/enquiry (validated with zod on the server).
export type LeadPayload = {
  kind: 'quote' | 'callback' | 'question';
  source: string;
  packageSlug?: string;
  name?: string;
  countryCode: string;
  mobile: string;
  email: string;
  whatsapp?: boolean;
  consent: boolean;
  message?: string;
  company?: string;
  trip?: Record<string, string | number | undefined>;
};

export type LeadResult = { ok: true; ref: string } | { ok: false; errors: Record<string, string> };

export async function sendLead(payload: LeadPayload): Promise<LeadResult> {
  try {
    const res = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (res.ok && data.ok) return { ok: true, ref: data.ref };
    return { ok: false, errors: data.errors ?? { form: 'Something went wrong. Please try again.' } };
  } catch {
    return { ok: false, errors: { form: 'You seem to be offline. Please check your connection and try again.' } };
  }
}

/** Light client-side checks so obvious mistakes are flagged before the round trip (the server re-validates). */
export function checkContact(v: { name?: string; mobile: string; email: string; consent: boolean }, needName: boolean) {
  const e: Record<string, string> = {};
  if (needName && (!v.name || v.name.trim().length < 2)) e.name = 'Enter your name';
  if (!/^\+?\d[\d\s-]{6,16}$/.test(v.mobile.trim())) e.mobile = 'Enter a valid mobile number';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Enter a valid email';
  if (!v.consent) e.consent = 'Please agree to be contacted';
  return e;
}
