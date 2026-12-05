import { Suspense } from "react";
import BookingDetails from "@/features/bookings/components/BookingDetails";

async function Details({ params }) {
  const { bookingId } = await params;
  return <BookingDetails bookingId={bookingId} />;
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<main className="p-12">Loading booking…</main>}>
      <Details params={params} />
    </Suspense>
  );
}
