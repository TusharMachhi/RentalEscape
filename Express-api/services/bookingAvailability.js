import { ApiError } from "../utils/ErorrClassAPi.js";
import { bookingRepo } from "../repositories/booking.repo.js";
import { propertyRepo } from "../repositories/property.repo.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export const buildUnavailableDates = (bookings, from, to) => {
  const unavailable = new Set();
  const rangeStart = Date.parse(`${from}T00:00:00.000Z`);
  const rangeEnd = Date.parse(`${to}T00:00:00.000Z`);

  for (const booking of bookings) {
    let night = Math.max(
      Date.parse(booking.checkIn.toISOString().slice(0, 10) + "T00:00:00.000Z"),
      rangeStart,
    );
    const checkout = Math.min(
      Date.parse(
        booking.checkOut.toISOString().slice(0, 10) + "T00:00:00.000Z",
      ),
      rangeEnd,
    );

    while (night < checkout) {
      unavailable.add(new Date(night).toISOString().slice(0, 10));
      night += DAY_MS;
    }
  }

  return [...unavailable].sort();
};

export const bookingAvailabilityService = {
  getUnavailableDates: async ({ propertyId, from, to }) => {
    const start = Date.parse(`${from}T00:00:00.000Z`);
    const end = Date.parse(`${to}T00:00:00.000Z`);

    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) {
      throw new ApiError(400, "A valid date range is required");
    }

    if (end - start > 400 * DAY_MS) {
      throw new ApiError(400, "Availability range cannot exceed 400 days");
    }

    const property = await propertyRepo.findById(propertyId, "+blockedDates");
    if (!property) {
      throw new ApiError(404, "Property not found");
    }

    const bookings = await bookingRepo.findOverlappingForProperty(
      propertyId,
      new Date(start),
      new Date(end),
    );

    const bookedDates = buildUnavailableDates(bookings, from, to);
    const blockedDates = (property.blockedDates || []).filter(
      (date) => date >= from && date < to,
    );
    return {
      bookedDates,
      blockedDates,
      unavailableDates: [...new Set([...bookedDates, ...blockedDates])].sort(),
    };
  },
};
