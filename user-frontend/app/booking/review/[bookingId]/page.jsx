import { Suspense } from "react";
import BookingReview from "@/features/bookings/components/BookingReview";

async function Review({ params }) {
  const { bookingId } = await params;
  return <BookingReview bookingId={bookingId} />;
}

export default function Page({ params }) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-3xl px-5 py-12">
          Loading booking review…
        </main>
      }
    >
      <Review params={params} />
    </Suspense>
  );
}
