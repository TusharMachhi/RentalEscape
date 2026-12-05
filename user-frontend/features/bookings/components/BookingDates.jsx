"use client";

import { useState } from "react";
import DateRangePicker from "@/features/properties/components/DateRangePicker";

export default function BookingDates({
  value,
  onChange,
  unavailableDates = [],
  minNights = 2,
  maxNights = 30,
  loading = false,
  availabilityError,
  onRetryAvailability,
}) {
  const [internalRange, setInternalRange] = useState({
    from: undefined,
    to: undefined,
  });
  const dateRange = value ?? internalRange;
  const setDateRange = onChange ?? setInternalRange;

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <DateRangePicker
        value={dateRange}
        onChange={setDateRange}
        unavailableDates={unavailableDates}
        minNights={minNights}
        maxNights={maxNights}
        loading={loading}
        availabilityError={availabilityError}
        onRetryAvailability={onRetryAvailability}
      />

      {dateRange.from && <p>Check-in: {dateRange.from.toLocaleDateString()}</p>}

      {dateRange.to && <p>Checkout: {dateRange.to.toLocaleDateString()}</p>}
    </div>
  );
}
