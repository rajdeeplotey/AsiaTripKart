import type { Metadata } from 'next';
import { OFFER_TABS, OFFERS } from '@/data/offers';
import { formatOfferDate, termsFor } from '@/lib/offer-terms';

export const metadata: Metadata = {
  title: 'Offer terms and conditions',
  description: 'Full terms for every current AsiaTripKart offer.',
};

/** Full terms for every offer; each offer's details popup links to its own section (#offer-id). */
export default function OfferTermsPage() {
  return (
    <div className="container-av py-12 lg:py-[calc(4rem*var(--fit))]">
      <h1 className="text-h1 lg:[font-size:calc(var(--text-h1)*var(--fit))]">Offer terms and conditions</h1>
      <p className="mt-3 max-w-2xl text-body text-ink-600">The full conditions for each offer shown on the AsiaTripKart homepage.</p>
      {OFFER_TABS.map((t) => (
        <section key={t.id} className="mt-10" aria-labelledby={`terms-${t.id}`}>
          <h2 id={`terms-${t.id}`} className="text-h3">{t.label}</h2>
          {OFFERS.filter((o) => o.tab === t.id).map((o) => (
            <article key={o.id} id={o.id} className="mt-5 scroll-mt-28 rounded-card border border-line bg-surface p-5">
              <h3 className="font-body text-body font-bold text-ink-900">
                {o.headline} · {o.figure}
              </h3>
              <p className="mt-1 text-small text-ink-500">
                Valid till {formatOfferDate(o.validTill, true)} · {o.howToUse}
                {o.code ? ` · Code ${o.code}` : ''}
              </p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-small text-ink-600">
                {termsFor(o).map((line) => <li key={line}>{line}</li>)}
              </ul>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}
