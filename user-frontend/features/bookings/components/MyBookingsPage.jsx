"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMyBookings } from "@/features/bookings/hooks/useBookings";

export default function MyBookings() {
  const router = useRouter();
  const { data, isLoading, error } = useMyBookings();
  const bookings = data?.bookings || [];

  useEffect(() => {
    if (error?.response?.status === 401)
      router.replace("/login?next=/bookings");
  }, [error, router]);

  return (
    <main className="mx-auto min-h-[70vh] max-w-4xl space-y-6 px-5 py-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
          YOUR ACCOUNT
        </p>
        <h1 className="mt-2 text-3xl font-semibold">My bookings</h1>
      </header>
      {isLoading ? (
        <p role="status">Loading bookings…</p>
      ) : error ? (
        <p role="alert">
          {error.response?.data?.message || "Could not load bookings."}
        </p>
      ) : bookings.length === 0 ? (
        <section className="rounded-2xl border p-8 text-center">
          <h2 className="font-semibold">No bookings yet</h2>
          <p className="mt-2 text-sm text-gray-600">
            Your stays will appear here after you reserve dates.
          </p>
          <Link className="mt-4 inline-block underline" href="/property">
            Explore stays
          </Link>
        </section>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Link
              key={booking._id}
              href={`/bookings/${booking._id}`}
              className="grid gap-4 rounded-2xl border p-4 sm:grid-cols-[150px_1fr_auto] sm:items-center"
            >
              {booking.property?.thumbnail?.secureUrl && (
                <Image
                  src={booking.property.thumbnail.secureUrl}
                  alt=""
                  width={144}
                  height={112}
                  className="h-28 w-full rounded-xl object-cover sm:w-36"
                />
              )}
              <div>
                <h2 className="font-semibold">
                  {booking.property?.title || "Property"}
                </h2>
                <p className="text-sm text-gray-600">
                  {new Date(booking.checkIn).toLocaleDateString()} –{" "}
                  {new Date(booking.checkOut).toLocaleDateString()}
                </p>
                <p className="mt-1 text-sm">
                  {booking.guests.adults + booking.guests.children} guests ·{" "}
                  {booking.pricing.nights} nights
                </p>
              </div>
              <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-sm capitalize">
                {booking.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
