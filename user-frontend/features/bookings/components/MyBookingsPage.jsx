"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useMyBookings } from "@/features/bookings/hooks/useBookings";
import CancelBookingAction from "@/features/bookings/components/CancelBookingAction";

const tabs = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming", params: { period: "upcoming" } },
  { id: "pending", label: "Pending", params: { status: "pending" } },
  { id: "completed", label: "Completed", params: { status: "completed" } },
  { id: "cancelled", label: "Cancelled", params: { statusGroup: "cancelled" } },
];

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

const statusLabel = {
  pending: "Pending payment",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
  rejected: "Declined by host",
  expired: "Payment window expired",
};

const statusStyle = {
  pending: "bg-amber-50 text-amber-800",
  confirmed: "bg-emerald-50 text-emerald-800",
  completed: "bg-sky-50 text-sky-800",
  cancelled: "bg-gray-100 text-gray-700",
  rejected: "bg-rose-50 text-rose-800",
  expired: "bg-gray-100 text-gray-700",
};

const paymentLabel = {
  created: "Payment not started",
  pending: "Payment processing",
  paid: "Paid",
  failed: "Payment failed",
  refunded: "Refunded",
  partially_refunded: "Partially refunded",
};

export default function MyBookingsPage() {
  const router = useRouter();
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const selectedTab = tabs.find((item) => item.id === tab) || tabs[0];
  const { data, isPending, isError, error, refetch } = useMyBookings({
    page,
    limit: 20,
    ...selectedTab.params,
  });
  const bookings = data?.bookings || [];
  const pagination = data?.pagination;

  useEffect(() => {
    if (error?.response?.status === 401)
      router.replace("/login?next=%2Fbookings");
  }, [error, router]);

  const selectTab = (nextTab) => {
    setTab(nextTab);
    setPage(1);
  };

  return (
    <main className="min-h-[70vh] bg-[#fffafc]">
      <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-12">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DA1249]">YOUR TRIPS</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#29242a] sm:text-4xl">My bookings</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#68616a]">
              Keep track of your stays, payments, and the next steps for each reservation.
            </p>
          </div>
          <Link href="/#properties" className="inline-flex items-center gap-2 rounded-xl bg-[#DA1249] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#bd103f]">
            Find a stay <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </header>

        <div className="mt-8 overflow-x-auto border-b border-[#e9dfe5]">
          <div className="flex min-w-max gap-2" role="tablist" aria-label="Filter bookings">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => selectTab(item.id)}
                className={`rounded-t-xl border-b-2 px-4 py-3 text-sm font-semibold transition ${
                  tab === item.id
                    ? "border-[#DA1249] text-[#a30d39]"
                    : "border-transparent text-[#77717a] hover:text-[#29242a]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <section className="mt-6" aria-live="polite">
          {isPending ? (
            <BookingSkeleton />
          ) : isError ? (
            <div className="rounded-2xl border border-rose-200 bg-white p-7 text-center" role="alert">
              <h2 className="font-semibold text-[#29242a]">We couldn’t load your bookings</h2>
              <p className="mt-2 text-sm text-[#68616a]">{error?.response?.data?.message || "Please check your connection and try again."}</p>
              <button type="button" onClick={() => refetch()} className="mt-4 rounded-lg bg-[#DA1249] px-4 py-2 text-sm font-semibold text-white">Try again</button>
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState tab={tab} />
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          )}
        </section>

        {!isPending && !isError && pagination?.totalPages > 1 && (
          <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Booking pages">
            <button
              type="button"
              disabled={!pagination.hasPrevPage}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#e5dce1] px-3 py-2 text-sm font-medium disabled:opacity-40"
            >
              <ChevronLeft size={16} aria-hidden="true" /> Previous
            </button>
            <span className="text-sm text-[#68616a]">Page {pagination.page} of {pagination.totalPages}</span>
            <button
              type="button"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#e5dce1] px-3 py-2 text-sm font-medium disabled:opacity-40"
            >
              Next <ChevronRight size={16} aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>
    </main>
  );
}

function BookingCard({ booking }) {
  const property = booking.property || {};
  const payment = booking.payment;
  const currency = booking.pricing?.currency || payment?.currency || "INR";
  const guestCount = (booking.guests?.adults || 0) + (booking.guests?.children || 0) + (booking.guests?.infants || 0);
  const hostName = [booking.host?.firstName, booking.host?.lastName].filter(Boolean).join(" ") || booking.host?.userName;
  const amountPaid = payment && ["paid", "refunded", "partially_refunded"].includes(payment.status) ? payment.amount : 0;

  return (
    <article className="grid gap-4 rounded-2xl border border-[#eee4e9] bg-white p-4 shadow-[0_14px_40px_-34px_rgba(41,20,30,0.45)] sm:grid-cols-[180px_minmax(0,1fr)] sm:p-5 lg:grid-cols-[200px_minmax(0,1fr)_auto]">
      <Link href={`/bookings/${booking._id}`} className="group relative block aspect-[16/10] overflow-hidden rounded-xl bg-[#f3edf1] sm:aspect-[4/3]">
        {property.thumbnail?.secureUrl ? (
          <Image src={property.thumbnail.secureUrl} alt={property.title || "Booked stay"} fill unoptimized sizes="(max-width: 640px) 100vw, 200px" className="object-cover transition duration-300 group-hover:scale-105" />
        ) : <span className="grid h-full place-items-center text-sm text-[#77717a]">Stay photo</span>}
      </Link>

      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/bookings/${booking._id}`} className="line-clamp-1 text-lg font-semibold text-[#29242a] hover:text-[#a30d39]">
              {property.title || "Property"}
            </Link>
            <p className="mt-1 inline-flex items-center gap-1 text-sm text-[#68616a]">
              <MapPin size={14} aria-hidden="true" />
              {[property.city, property.state, property.country].filter(Boolean).join(", ") || "Location on booking details"}
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[booking.status] || "bg-gray-100 text-gray-700"}`}>
            {statusLabel[booking.status] || booking.status}
          </span>
        </div>

        <p className="mt-4 flex items-center gap-2 text-sm font-medium text-[#39343c]">
          <CalendarDays size={16} className="text-[#c31547]" aria-hidden="true" />
          {date(booking.checkIn)} <span className="text-[#a49aa2]">→</span> {date(booking.checkOut)}
        </p>
        <p className="mt-1 text-sm text-[#68616a]">{guestCount} {guestCount === 1 ? "guest" : "guests"} · {booking.pricing?.nights || 0} nights</p>

        <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 text-sm sm:grid-cols-3">
          <BookingFact label="Payment" value={paymentLabel[payment?.status] || "No payment recorded"} />
          <BookingFact label="Total" value={money(booking.pricing?.totalAmount, currency)} />
          <BookingFact label="Amount paid" value={money(amountPaid, currency)} />
          <BookingFact label="Booked on" value={date(booking.createdAt)} />
          <BookingFact label="Reference" value={booking._id} mono />
          {hostName && <BookingFact label="Host" value={hostName} />}
        </dl>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f0e9ed] pt-3">
          <Link href={`/bookings/${booking._id}`} className="rounded-lg bg-[#281820] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#432a37]">View details</Link>
          {payment && <Link href={`/bookings/${booking._id}#payment`} className="rounded-lg px-3 py-2 text-sm font-semibold text-[#514b55] hover:bg-gray-50">Payment details</Link>}
          {booking.status === "completed" && <Link href={`/bookings/${booking._id}#booking-review-heading`} className="rounded-lg px-3 py-2 text-sm font-semibold text-[#9f153d] hover:bg-[#fff1f5]">Write a review</Link>}
          {booking.status === "completed" || booking.status === "cancelled" ? <Link href={`/property/${property._id}`} className="rounded-lg px-3 py-2 text-sm font-semibold text-[#514b55] hover:bg-gray-50">Book again</Link> : null}
          {booking.host?.email && <a href={`mailto:${booking.host.email}?subject=${encodeURIComponent(`Booking ${booking._id}`)}`} className="rounded-lg px-3 py-2 text-sm font-semibold text-[#514b55] hover:bg-gray-50">Contact host</a>}
          <CancelBookingAction booking={booking} compact />
        </div>
      </div>
    </article>
  );
}

function BookingFact({ label, value, mono = false }) {
  return <div className="min-w-0"><dt className="text-[11px] font-medium uppercase tracking-wide text-[#918893]">{label}</dt><dd className={`mt-0.5 truncate font-medium text-[#39343c] ${mono ? "font-mono text-xs" : ""}`} title={value}>{value}</dd></div>;
}

function EmptyState({ tab }) {
  const message = tab === "upcoming"
    ? "You don’t have any upcoming stays."
    : tab === "pending"
      ? "You don’t have bookings awaiting payment."
      : tab === "completed"
        ? "Completed stays will appear here."
        : tab === "cancelled"
          ? "You don’t have cancelled stays."
          : "Your stays will appear here after you reserve dates.";
  return (
    <section className="rounded-2xl border border-dashed border-[#dccdd5] bg-white px-6 py-12 text-center">
      <CalendarDays size={28} className="mx-auto text-[#c31547]" aria-hidden="true" />
      <h2 className="mt-4 text-lg font-semibold text-[#29242a]">Nothing here yet</h2>
      <p className="mt-2 text-sm text-[#68616a]">{message}</p>
      <Link href="/#properties" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#a30d39] hover:underline">Explore stays <ChevronRight size={16} aria-hidden="true" /></Link>
    </section>
  );
}

function BookingSkeleton() {
  return <div className="space-y-4" role="status" aria-label="Loading bookings">{Array.from({ length: 3 }, (_, index) => <div key={index} className="h-64 animate-pulse rounded-2xl bg-[#f1eaf0]" />)}</div>;
}
