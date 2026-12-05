"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  useBooking,
  useCancelBooking,
} from "@/features/bookings/hooks/useBookings";
import BookingReviewActions from "@/features/reviews/components/BookingReviewActions";

export default function BookingDetails({ bookingId }) {
  const router = useRouter();
  const { data, isLoading, error } = useBooking(bookingId);
  const cancel = useCancelBooking();
  useEffect(() => {
    if (error?.response?.status === 401) router.replace("/login");
  }, [error, router]);
  if (isLoading) return <main className="p-12">Loading booking…</main>;
  if (error || !data)
    return (
      <main className="p-12" role="alert">
        {error?.response?.data?.message || "Booking not found."}
      </main>
    );
  const money = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: data.pricing.currency || "INR",
  });
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-5 py-10">
      <Link className="text-sm underline" href="/bookings">
        ← My bookings
      </Link>
      <header>
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
          BOOKING DETAILS
        </p>
        <h1 className="mt-2 text-3xl font-semibold">{data.property?.title}</h1>
        <p className="mt-2 capitalize">
          {data.status} · Payment {data.payment?.status || "unpaid"}
        </p>
      </header>
      <section className="space-y-2 rounded-2xl border p-5">
        <p>
          {new Date(data.checkIn).toLocaleDateString()} –{" "}
          {new Date(data.checkOut).toLocaleDateString()}
        </p>
        <p>
          {data.guests.adults + data.guests.children} guests ·{" "}
          {data.pricing.nights} nights
        </p>
        <p>Total: {money.format(data.pricing.totalAmount)}</p>
      </section>
      <BookingReviewActions bookingId={bookingId} propertyId={data.property?._id} />
      {data.status === "pending" && (
        <Link
          className="inline-block rounded-lg bg-rose-500 px-4 py-2 text-white"
          href={`/booking/review/${bookingId}`}
        >
          Continue payment
        </Link>
      )}
      {["pending", "confirmed"].includes(data.status) && (
        <button
          disabled={cancel.isPending}
          onClick={async () => {
            if (
              window.confirm(
                "Cancel this booking? Any refund depends on its cancellation policy.",
              )
            )
              await cancel.mutateAsync(bookingId);
          }}
          className="ml-3 rounded-lg border px-4 py-2"
        >
          {cancel.isPending ? "Cancelling…" : "Cancel booking"}
        </button>
      )}
      {cancel.error && (
        <p role="alert" className="text-red-700">
          {cancel.error.response?.data?.message || "Could not cancel booking."}
        </p>
      )}
    </main>
  );
}
