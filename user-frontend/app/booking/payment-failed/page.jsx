"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
function Failure() {
  const params = useSearchParams();
  const booking = params.get("booking");
  return (
    <main className="mx-auto max-w-xl space-y-4 px-5 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
        PAYMENT NOT CONFIRMED
      </p>
      <h1 className="text-3xl font-semibold">
        We couldn’t confirm your payment
      </h1>
      <p className="text-sm text-gray-600">
        {params.get("reason") || "Your booking has not been confirmed."}
      </p>
      <p className="text-sm">
        If your bank shows a debit, it may take time to reverse. The booking
        hold expires automatically.
      </p>
      <div className="flex justify-center gap-3">
        {booking && (
          <Link
            className="rounded-lg bg-rose-500 px-4 py-2 text-white"
            href={`/booking/review/${booking}`}
          >
            Try payment again
          </Link>
        )}
        <Link className="rounded-lg border px-4 py-2" href="/bookings">
          My bookings
        </Link>
      </div>
    </main>
  );
}
export default function Page() {
  return (
    <Suspense fallback={<main className="p-12 text-center">Loading…</main>}>
      <Failure />
    </Suspense>
  );
}
