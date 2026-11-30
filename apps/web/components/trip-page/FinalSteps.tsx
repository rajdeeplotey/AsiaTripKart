'use client';

import type { BookingStep } from '@/lib/booking';
import type { TripChoices, TripQuote } from '@/lib/trip-price';
import type { FlowDetails } from './BookingFlow';
import b from './booking.module.css';
import t from './trip.module.css';

/**
 * Steps 3 and 4 of the booking flow. Their content depends on how the booking is completed (an integrated payment
 * gateway, or a booking request through the enquiry API): this is the one module that changes when that is decided.
 * Until then it confirms nothing and takes no money: it says the step is not open yet.
 */
export function FinalSteps({ goStep }: { step: BookingStep; choices: TripChoices; quote: TripQuote; details: FlowDetails; goStep: (s: BookingStep) => void }) {
  return (
    <section className={`${t.box} ${b.block}`} aria-labelledby="final-title">
      <h2 id="final-title" className={`${b.blockTitle} ${t.hd}`}>Almost there</h2>
      <p className={b.note}>This last step is not open yet. Your choices and details are saved in this browser, so you can come back to finish.</p>
      <div className={b.actions}>
        <button type="button" className={b.btnBack} onClick={() => goStep(2)}>Back</button>
      </div>
    </section>
  );
}
