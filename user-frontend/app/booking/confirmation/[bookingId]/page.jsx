import { Suspense } from "react";
import BookingConfirmation from "@/features/bookings/components/BookingConfirmation";

async function Confirmation({ params }) {
  const { bookingId } = await params;
  return <BookingConfirmation bookingId={bookingId} />;
}

export default function Page({ params }) {
  return (
    <Suspense
      fallback={<main className="p-12 text-center">Loading confirmation…</main>}
    >
      <Confirmation params={params} />
    </Suspense>
  );
}
