"use client";

import { useCallback, useEffect, useState } from "react";
import { addDays, addMonths, endOfMonth, format, startOfToday } from "date-fns";
import { useRouter } from "next/navigation";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import BookingDates from "@/components/bookings/BookingDates";
import GuestSelector from "./GuestSelector";
import { getAmenityDetails } from "@/constants/amenityIcons";
import clientApi from "@/lib/axiosCLietApi";
import { useCreateBooking } from "@/hooks/useBookings";

const PropertyBook = ({ property, onCheckAvailability }) => {
  const router = useRouter();
  const createBooking = useCreateBooking();
  const propertyId = property?._id;
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [availabilityError, setAvailabilityError] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [dateRange, setDateRange] = useState({
    from: undefined,
    to: undefined,
  });

  const loadAvailability = useCallback(async (signal) => {
    if (!propertyId) return;

    const today = startOfToday();
    const from = format(today, "yyyy-MM-dd");
    const to = format(addDays(endOfMonth(addMonths(today, 12)), 1), "yyyy-MM-dd");

    try {
      setBookingError("");
      const response = await clientApi.get(
        `/property/get-property/${propertyId}/availability`,
        { params: { from, to }, signal },
      );
      setUnavailableDates(response.data?.data?.unavailableDates ?? []);
      setAvailabilityError(false);
    } catch (error) {
      if (error.code !== "ERR_CANCELED") {
        setAvailabilityError(true);
      }
    } finally {
      if (!signal?.aborted) setAvailabilityLoading(false);
    }
  }, [propertyId]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve().then(() => loadAvailability(controller.signal));
    return () => controller.abort();
  }, [loadAvailability]);

  const [guests, setGuests] = useState({
    adults: 1,
    children: 0,
    infants: 0,
    pets: 0,
  });

  const amenities = property?.amenities || [];
  const visibleAmenities = showAll ? amenities : amenities.slice(0, 10);

  const nights =
    dateRange.from && dateRange.to
      ? Math.round((dateRange.to - dateRange.from) / (1000 * 60 * 60 * 24))
      : 0;

  const pricePerNight = property?.pricing?.pricePerNight || 0;
  const cleaningFee = property?.pricing?.cleaningFee || 0;
  const currency = property?.pricing?.currency || "INR";
  const minNights = Math.max(1, property?.bookingRules?.minimumNights ?? 1);
  const maxNights = property?.bookingRules?.maximumNights ?? 30;

  const totalPrice = pricePerNight * nights + cleaningFee;

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });

  const handleCheckAvailability = async () => {
    try {
      const booking = await createBooking.mutateAsync({
        propertyId,
        checkIn: format(dateRange.from, "yyyy-MM-dd"),
        checkOut: format(dateRange.to, "yyyy-MM-dd"),
        guests,
      });
      router.push(`/booking/review/${booking._id}`);
    } catch (error) {
      if (error.response?.status === 401) {
        router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      setBookingError(error.response?.data?.message || "Could not reserve these dates. Please choose another stay.");
    }
  };

  return (
    <section className="grid grid-cols-1 gap-10 py-8 lg:grid-cols-[1.8fr_1fr] lg:gap-16">
      <div>
        <h2 className="mb-6 text-xl font-semibold">What this place offers</h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {visibleAmenities.map((amenity) => {
            const { name, icon: Icon } = getAmenityDetails(amenity);

            return (
              <div key={amenity} className="flex items-center gap-4">
                <Icon className="size-6 shrink-0 text-gray-700" />
                <span className="text-sm text-gray-700">{name}</span>
              </div>
            );
          })}
        </div>

        {amenities.length > 10 && (
          <Button
            variant="outline"
            className="mt-8"
            onClick={() => setShowAll((prev) => !prev)}
          >
            {showAll ? "Show less" : `Show all ${amenities.length} amenities`}
          </Button>
        )}
      </div>

      <div className="h-fit rounded-2xl border p-6 shadow-lg lg:sticky lg:top-24">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <span className="text-2xl font-semibold">
              {formattedPrice.format(pricePerNight)}
            </span>
            <span className="text-sm text-gray-500"> / night</span>
          </div>

          <span className="text-sm text-gray-500">
            {property?.rating?.average || 0} ★ ({property?.rating?.count || 0}{" "}
            reviews)
          </span>
        </div>

        <div className="space-y-4">
          <BookingDates
            value={dateRange}
            onChange={setDateRange}
            unavailableDates={unavailableDates}
            minNights={minNights}
            maxNights={maxNights}
            loading={availabilityLoading}
            availabilityError={availabilityError}
            onRetryAvailability={() => {
              setAvailabilityLoading(true);
              setAvailabilityError(false);
              loadAvailability();
            }}
          />

          <GuestSelector
            value={guests}
            onChange={setGuests}
            maxGuests={property?.guests?.maxGuests || 1}
          />
        </div>

        <Button
          className="mt-5 w-full"
          onClick={handleCheckAvailability}
          disabled={availabilityLoading || availabilityError || createBooking.isPending || !dateRange.from || !dateRange.to || nights < minNights || nights > maxNights}
        >
          {createBooking.isPending ? "Reserving dates…" : "Continue to checkout"}
        </Button>

        {bookingError && <p role="alert" className="mt-3 text-sm text-red-700">{bookingError}</p>}

        {nights > 0 && (
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span>
                {formattedPrice.format(pricePerNight)} × {nights} nights
              </span>
              <span>{formattedPrice.format(pricePerNight * nights)}</span>
            </div>

            {cleaningFee > 0 && (
              <div className="flex justify-between">
                <span>Cleaning fee</span>
                <span>{formattedPrice.format(cleaningFee)}</span>
              </div>
            )}

            <div className="flex justify-between border-t pt-3 font-semibold">
              <span>Total before taxes</span>
              <span>{formattedPrice.format(totalPrice)}</span>
            </div>
          </div>
        )}

        <button className="mt-5 flex w-full items-center justify-center gap-2 text-sm underline">
          <Flag className="size-4" />
          Report this listing
        </button>
      </div>
    </section>
  );
};

export default PropertyBook;
