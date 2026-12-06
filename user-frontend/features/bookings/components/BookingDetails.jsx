"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Mail, MapPin, Phone } from "lucide-react";
import { useBooking } from "@/features/bookings/hooks/useBookings";
import BookingReviewActions from "@/features/reviews/components/BookingReviewActions";
import CancelBookingAction from "@/features/bookings/components/CancelBookingAction";

const date = (value) => new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "UTC",
}).format(new Date(value));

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

const bookingStatus = {
  pending: "Pending payment",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
  rejected: "Declined by host",
  expired: "Payment window expired",
};

const paymentStatus = {
  created: "Payment not started",
  pending: "Payment processing",
  paid: "Paid",
  failed: "Payment failed",
  refunded: "Refunded",
  partially_refunded: "Partially refunded",
};

export default function BookingDetails({ bookingId }) {
  const router = useRouter();
  const { data, isPending, error } = useBooking(bookingId);

  useEffect(() => {
    if (error?.response?.status === 401)
      router.replace(`/login?next=${encodeURIComponent(`/bookings/${bookingId}`)}`);
  }, [error, router, bookingId]);

  if (isPending) {
    return <main className="mx-auto min-h-[70vh] max-w-5xl px-5 py-12" role="status">Loading booking details…</main>;
  }
  if (error || !data) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-3xl px-5 py-12" role="alert">
        <p className="font-semibold text-[#29242a]">We couldn’t open this booking.</p>
        <p className="mt-2 text-sm text-[#68616a]">{error?.response?.data?.message || "Booking not found."}</p>
        <Link className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#a30d39] hover:underline" href="/bookings"><ArrowLeft size={16} /> My bookings</Link>
      </main>
    );
  }

  const property = data.property || {};
  const payment = data.payment;
  const pricing = data.pricing || {};
  const currency = pricing.currency || payment?.currency || "INR";
  const amountPaid = payment && ["paid", "refunded", "partially_refunded"].includes(payment.status)
    ? Number(payment.amount || 0)
    : 0;
  const remainingAmount = Math.max(0, Number(pricing.totalAmount || 0) - amountPaid);
  const hostName = [data.host?.firstName, data.host?.lastName].filter(Boolean).join(" ") || data.host?.userName || "Your host";
  const address = [property.address, property.city, property.state, property.country].filter(Boolean).join(", ");

  return (
    <main className="min-h-[70vh] bg-[#fffafc]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-11">
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-[#68616a] transition hover:text-[#a30d39]" href="/bookings">
          <ArrowLeft size={16} aria-hidden="true" /> My bookings
        </Link>

        <header className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DA1249]">RESERVATION DETAILS</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#29242a] sm:text-4xl">{property.title || "Your stay"}</h1>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[#68616a]">
              <MapPin size={15} aria-hidden="true" />{[property.city, property.state, property.country].filter(Boolean).join(", ") || "Property location"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-[#f2e9ee] px-3 py-1.5 text-sm font-semibold capitalize text-[#51404a]">{bookingStatus[data.status] || data.status}</span>
            <span className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-[#51404a] ring-1 ring-[#e9dfe5]">{paymentStatus[payment?.status] || "Unpaid"}</span>
          </div>
        </header>

        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.8fr)]">
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-[#eee4e9] bg-white">
              <div className="relative aspect-[16/8] bg-[#f3edf1]">
                {property.thumbnail?.secureUrl ? (
                  <Image src={property.thumbnail.secureUrl} alt={property.title || "Booked property"} fill unoptimized sizes="(max-width: 1024px) 100vw, 680px" className="object-cover" />
                ) : <span className="grid h-full place-items-center text-sm text-[#77717a]">Property photo unavailable</span>}
              </div>
              <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                <Info label="Check-in" value={date(data.checkIn)} />
                <Info label="Check-out" value={date(data.checkOut)} />
                <Info label="Guests" value={`${data.guests?.adults || 0} adults${data.guests?.children ? `, ${data.guests.children} children` : ""}${data.guests?.infants ? `, ${data.guests.infants} infants` : ""}${data.guests?.pets ? `, ${data.guests.pets} pets` : ""}`} />
                <Info label="Length of stay" value={`${pricing.nights || 0} nights`} />
              </div>
            </section>

            <section className="rounded-2xl border border-[#eee4e9] bg-white p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-[#29242a]">Reservation</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <Info label="Booking reference" value={data._id} mono />
                <Info label="Booked on" value={date(data.createdAt)} />
                <Info label="Address" value={address || "Address shared in property details"} />
                <Info label="Cancellation policy" value={data.cancellationQuote?.policy?.label || data.cancellationPolicy || "Not available"} />
              </dl>
            </section>

            <PriceBreakdown pricing={pricing} currency={currency} amountPaid={amountPaid} remainingAmount={remainingAmount} />

            <section id="payment" className="scroll-mt-6 rounded-2xl border border-[#eee4e9] bg-white p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-[#29242a]">Payment details</h2>
              {payment ? (
                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Info label="Payment status" value={paymentStatus[payment.status] || payment.status} />
                  <Info label="Payment method" value={payment.provider ? payment.provider[0].toUpperCase() + payment.provider.slice(1) : "Not recorded"} />
                  <Info label="Amount charged" value={money(payment.amount, payment.currency || currency)} />
                  <Info label="Payment date" value={payment.paidAt ? date(payment.paidAt) : payment.createdAt ? date(payment.createdAt) : "Not paid"} />
                  {payment.providerPaymentId && <Info label="Transaction reference" value={payment.providerPaymentId} mono />}
                  {payment.providerOrderId && <Info label="Order reference" value={payment.providerOrderId} mono />}
                  {payment.providerRefundId && <Info label="Refund reference" value={payment.providerRefundId} mono />}
                  {payment.refundStatus && <Info label="Refund status" value={payment.refundStatus} />}
                  {payment.refundAmount > 0 && <Info label="Refunded amount" value={money(payment.refundAmount, payment.currency || currency)} />}
                  {payment.refundStatus === "pending" && <p className="text-sm text-amber-800 sm:col-span-2">Your refund is awaiting confirmation from the payment provider.</p>}
                  {payment.refundFailureReason && <p className="text-sm text-rose-700 sm:col-span-2">{payment.refundFailureReason}. Contact support for help.</p>}
                </dl>
              ) : (
                <p className="mt-3 text-sm text-[#68616a]">No payment record is available yet.</p>
              )}
            </section>

            {data.status === "pending" && (
              <Link className="inline-flex items-center rounded-xl bg-[#DA1249] px-4 py-3 text-sm font-semibold text-white hover:bg-[#bd103f]" href={`/booking/review/${bookingId}`}>
                Continue to payment
              </Link>
            )}
            <section id="booking-review-heading" className="scroll-mt-6">
              <BookingReviewActions bookingId={bookingId} propertyId={property._id} />
            </section>
          </div>

          <aside className="space-y-5">
            <section className="rounded-2xl border border-[#eee4e9] bg-white p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-[#29242a]">Your host</h2>
              <p className="mt-2 font-medium text-[#39343c]">{hostName}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {data.host?.email && <a href={`mailto:${data.host.email}?subject=${encodeURIComponent(`Booking ${data._id}`)}`} className="inline-flex items-center gap-2 rounded-lg border border-[#e5dce1] px-3 py-2 text-sm font-semibold text-[#514b55] hover:bg-[#fff5f7]"><Mail size={15} aria-hidden="true" /> Email host</a>}
                {data.host?.phone && <a href={`tel:${data.host.phone}`} className="inline-flex items-center gap-2 rounded-lg border border-[#e5dce1] px-3 py-2 text-sm font-semibold text-[#514b55] hover:bg-[#fff5f7]"><Phone size={15} aria-hidden="true" /> Call host</a>}
                {!data.host?.email && !data.host?.phone && <p className="text-sm text-[#68616a]">Contact details are not available for this host.</p>}
              </div>
            </section>

            <section className="rounded-2xl border border-[#eee4e9] bg-white p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-[#29242a]">Need help?</h2>
              <p className="mt-2 text-sm leading-6 text-[#68616a]">Contact support with your booking reference if you have a question about this reservation.</p>
              <Link href="/help" className="mt-3 inline-block text-sm font-semibold text-[#a30d39] hover:underline">Visit Help and Support</Link>
            </section>

            <div className="space-y-3 rounded-2xl border border-[#eee4e9] bg-white p-5 sm:p-6">
              {property._id && ["completed", "cancelled"].includes(data.status) && (
                <Link href={`/property/${property._id}`} className="block rounded-xl border border-[#e5dce1] px-4 py-3 text-center text-sm font-semibold text-[#514b55] transition hover:bg-[#fff5f7]">Book this stay again</Link>
              )}
              <CancelBookingAction booking={data} />
              {data.status === "confirmed" && (
                <p className="flex items-center gap-2 text-xs leading-5 text-[#77717a]"><CalendarDays size={14} aria-hidden="true" />Keep this page handy for your stay details.</p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Info({ label, value, mono = false }) {
  return <div className="min-w-0"><dt className="text-xs font-medium uppercase tracking-wide text-[#918893]">{label}</dt><dd className={`mt-1 break-words text-sm font-medium text-[#39343c] ${mono ? "font-mono text-xs" : ""}`}>{value}</dd></div>;
}

function PriceBreakdown({ pricing, currency, amountPaid, remainingAmount }) {
  const rows = [
    ["Accommodation", pricing.subtotal],
    ["Cleaning fee", pricing.cleaningFee],
    ["Service fee", pricing.serviceFee],
    ["Taxes", pricing.taxes],
  ].filter(([, amount]) => amount !== undefined && amount !== null);
  if (pricing.discount > 0) rows.push(["Discount", -pricing.discount]);

  return (
    <section className="rounded-2xl border border-[#eee4e9] bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-[#29242a]">Original price breakdown</h2>
      <p className="mt-1 text-xs text-[#77717a]">Based on the amount saved when you booked.</p>
      <dl className="mt-4 space-y-3">
        {rows.map(([label, amount]) => (
          <div key={label} className="flex justify-between gap-3 text-sm">
            <dt className="text-[#68616a]">{label}</dt>
            <dd className="font-medium text-[#39343c]">{money(amount, currency)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 border-t border-[#eee4e9] pt-3 text-sm font-bold">
          <dt>Total</dt><dd>{money(pricing.totalAmount, currency)}</dd>
        </div>
        <div className="flex justify-between gap-3 text-sm">
          <dt className="text-[#68616a]">Amount paid</dt><dd>{money(amountPaid, currency)}</dd>
        </div>
        {remainingAmount > 0 && (
          <div className="flex justify-between gap-3 text-sm">
            <dt className="text-[#68616a]">Remaining balance</dt><dd>{money(remainingAmount, currency)}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
