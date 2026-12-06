"use client";

import { useState } from "react";
import { useCancelBooking } from "@/features/bookings/hooks/useBookings";

const money = (amount, currency = "INR") => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  } catch {
    return `${currency} ${Number(amount || 0).toLocaleString("en-IN")}`;
  }
};

export default function CancelBookingAction({ booking, compact = false }) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const cancel = useCancelBooking();
  const canCancel = booking.canCancel === true;

  if (!canCancel) return null;

  const submit = async () => {
    try {
      setErrorMessage("");
      const result = await cancel.mutateAsync(booking._id);
      const refund = result.refund;
      if (refund.status === "processed") {
        setNotice(`Booking cancelled. A refund of ${money(refund.amount, refund.currency)} was processed.`);
      } else if (refund.status === "pending" || refund.status === "initiated") {
        setNotice("Booking cancelled. Your refund is processing; check the payment details for updates.");
      } else if (refund.status === "not_eligible") {
        setNotice("Booking cancelled. The cancellation policy does not provide a refund for this timing.");
      } else if (refund.status === "unavailable") {
        setNotice("Booking cancelled, but an automatic refund is unavailable. Contact support for help.");
      } else if (refund.status === "failed") {
        setNotice("Booking cancelled, but the payment provider reported a refund failure. Contact support for help.");
      } else if (refund.status === "not_paid") {
        setNotice("Booking cancelled. No captured payment was found for a refund.");
      } else {
        setNotice("Booking cancelled. Contact support if you need help with the payment.");
      }
      setOpen(false);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "We could not cancel this booking. Please try again.");
    }
  };

  return (
    <>
      {notice ? (
        <p role="status" className="text-sm text-[#6b3343]">{notice}</p>
      ) : (
        <button
          type="button"
          onClick={() => { setErrorMessage(""); setOpen(true); }}
          className={compact
            ? "rounded-lg px-3 py-2 text-sm font-semibold text-[#9f153d] hover:bg-[#fff1f5]"
            : "rounded-xl border border-[#d9cbd1] px-4 py-2.5 text-sm font-semibold text-[#75283f] transition hover:border-[#DA1249] hover:bg-[#fff5f7]"}
        >
          Cancel booking
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[120] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !cancel.isPending) setOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`cancel-title-${booking._id}`}
            className="w-full max-w-lg rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#DA1249]">Reservation change</p>
            <h2 id={`cancel-title-${booking._id}`} className="mt-2 text-2xl font-semibold text-[#29242a]">Cancel this booking?</h2>
            <p className="mt-2 text-sm leading-6 text-[#68616a]">{booking.property?.title || "This stay"}</p>
            <div className="mt-5 rounded-2xl border border-[#eee4e9] bg-[#fffafc] p-4">
              <p className="text-sm font-semibold text-[#29242a]">
                {booking.cancellationQuote?.policy?.label || "Cancellation policy"}
              </p>
              <p className="mt-1 text-sm leading-6 text-[#68616a]">
                {booking.cancellationQuote?.policy?.description || "Refund eligibility depends on the property’s cancellation policy."}
              </p>
              <div className="mt-4 flex justify-between gap-3 border-t border-[#eee4e9] pt-3 text-sm">
                <span className="text-[#68616a]">Estimated refund</span>
                <strong className="text-[#29242a]">
                  {booking.cancellationQuote
                    ? money(booking.cancellationQuote.refundAmount, booking.cancellationQuote.currency)
                    : "Check payment details"}
                </strong>
              </div>
              {booking.cancellationQuote?.nonRefundableAmount > 0 && (
                <p className="mt-2 text-xs text-[#77717a]">
                  Estimated non-refundable amount: {money(booking.cancellationQuote.nonRefundableAmount, booking.cancellationQuote.currency)}
                </p>
              )}
              <p className="mt-2 text-xs leading-5 text-[#77717a]">
                Refunds are not marked complete until the payment provider confirms processing.
              </p>
            </div>
            {errorMessage && <p role="alert" className="mt-4 text-sm text-red-700">{errorMessage}</p>}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={cancel.isPending}
                onClick={() => setOpen(false)}
                className="rounded-xl border border-[#e5dce1] px-4 py-3 text-sm font-semibold text-[#514b55] disabled:opacity-50"
              >
                Keep booking
              </button>
              <button
                type="button"
                disabled={cancel.isPending}
                onClick={submit}
                className="rounded-xl bg-[#DA1249] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#bd103f] disabled:opacity-50"
              >
                {cancel.isPending ? "Cancelling…" : "Confirm cancellation"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
