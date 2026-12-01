"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import DateRangePicker from "./DateRangePicker";
import GuestSelector from "./GuestSelector";
import { getAmenityDetails } from "@/constants/amenityIcons";

const PropertyBook = ({ property, onCheckAvailability }) => {
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [dateRange, setDateRange] = useState({
    from: undefined,
    to: undefined,
  });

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

  const totalPrice = pricePerNight * nights + cleaningFee;

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });

  const handleCheckAvailability = () => {
    onCheckAvailability?.({
      propertyId: property?._id,
      checkIn: dateRange.from,
      checkOut: dateRange.to,
      guests,
      nights,
      totalPrice,
    });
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
          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
            unavailableDates={unavailableDates}
            minNights={property?.bookingRules?.minimumNights ?? 1}
            maxNights={property?.bookingRules?.maximumNights ?? 30}
            loading={availabilityLoading}
          />

          <GuestSelector
            value={guests}
            onChange={setGuests}
            maxGuests={property?.guests?.maxGuests || 1}
          />
        </div>

        <Button
          className="mt-5 w-full"
          disabled={!dateRange.from || !dateRange.to || nights <= 0}
          onClick={handleCheckAvailability}
        >
          Check availability
        </Button>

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
