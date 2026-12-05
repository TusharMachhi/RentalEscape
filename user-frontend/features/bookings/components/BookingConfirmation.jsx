"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useBooking } from "@/features/bookings/hooks/useBookings";

export default function BookingConfirmation({ bookingId }) {
  const router = useRouter();
  const { data, isLoading, error } = useBooking(bookingId);
  useEffect(() => {
    if (error?.response?.status === 401) router.replace("/login");
  }, [error, router]);
  if (isLoading)
    return <main className="p-12 text-center">Loading confirmation…</main>;
  if (error || !data)
    return (
      <main className="p-12 text-center" role="alert">
        Could not load this booking confirmation.
      </main>
    );
  if (data.status !== "confirmed")
    return (
      <main className="mx-auto max-w-xl space-y-4 px-5 py-16 text-center">
        <h1 className="text-2xl font-semibold">Payment confirmation pending</h1>
        <p>
          Your booking is not confirmed yet. Refresh this page or check My
          Bookings shortly.
        </p>
        <Link className="underline" href="/bookings">
          My bookings
        </Link>
      </main>
    );
  return (
    <main className="mx-auto max-w-xl space-y-4 px-5 py-16 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-green-100 text-3xl text-green-700">
        ✓
      </div>
      <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
        BOOKING CONFIRMED
      </p>
      <h1 className="text-3xl font-semibold">You’re all set</h1>
      <p>
        {data.property?.title} · {new Date(data.checkIn).toLocaleDateString()} –{" "}
        {new Date(data.checkOut).toLocaleDateString()}
      </p>
      <p className="text-sm text-gray-600">
        Payment status: {data.payment?.status || "confirmed"}
      </p>
      <div className="flex justify-center gap-3">
        <Link
          className="rounded-lg bg-rose-500 px-4 py-2 text-white"
          href={`/bookings/${bookingId}`}
        >
          View booking
        </Link>
        <Link className="rounded-lg border px-4 py-2" href="/bookings">
          My bookings
        </Link>
      </div>
    </main>
  );
}
