import { ApiError } from "../utils/ErorrClassAPi.js";
import { bookingRepo } from "../repositories/booking.repo.js";
import { propertyRepo } from "../repositories/property.repo.js";
import Payment from "../models/payment.model.js";
import mongoose from "mongoose";

const DAY_MS = 24 * 60 * 60 * 1000;
const HOLD_DURATION_MS = 15 * 60 * 1000;

export const getStayNights = (checkIn, checkOut) => {
  const start = Date.parse(`${checkIn}T00:00:00.000Z`);
  const end = Date.parse(`${checkOut}T00:00:00.000Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return (end - start) / DAY_MS;
};

const paginationFor = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

export const bookingService = {
  createBooking: async (guestId, data) => {
    const property = await propertyRepo.findById(data.propertyId, "+blockedDates");
    if (!property || property.status !== "approved") {
      throw new ApiError(404, "Approved property not found");
    }

    const nights = getStayNights(data.checkIn, data.checkOut);
    const minimumNights = Math.max(1, property.bookingRules?.minimumNights ?? 1);
    const maximumNights = property.bookingRules?.maximumNights ?? 30;
    const currentDay = new Date();
    const today = Date.UTC(
      currentDay.getUTCFullYear(),
      currentDay.getUTCMonth(),
      currentDay.getUTCDate(),
    );
    const checkIn = new Date(`${data.checkIn}T00:00:00.000Z`);
    const checkOut = new Date(`${data.checkOut}T00:00:00.000Z`);

    if (checkIn.getTime() < today) {
      throw new ApiError(400, "Check-in cannot be in the past");
    }
    if (nights < minimumNights || nights > maximumNights) {
      throw new ApiError(
        400,
        `Stay must be between ${minimumNights} and ${maximumNights} nights`,
      );
    }
    const blocked = (property.blockedDates || []).some((date) => date >= data.checkIn && date < data.checkOut);
    if (blocked) throw new ApiError(409, "One or more selected dates are blocked by the host");

    const guestCount =
      data.guests.adults + data.guests.children + data.guests.infants;
    if (guestCount > property.guests.maxGuests) {
      throw new ApiError(400, "Guest count exceeds this property's limit");
    }
    if (data.guests.pets > 0 && !property.guests.allowsPets) {
      throw new ApiError(400, "This property does not allow pets");
    }

    // Serialize reservations per property with an atomic MongoDB lock. This
    // works on standalone MongoDB deployments as well as replica sets.
    const lockToken = new mongoose.Types.ObjectId().toString();
    const locked = await propertyRepo.acquireBookingLock(property._id, lockToken);
    if (!locked) throw new ApiError(409, "Property is processing another booking; try again");
    try {
    const conflict = await bookingRepo.findConflicting(
      property._id,
      checkIn,
      checkOut,
    );
    if (conflict) {
      throw new ApiError(409, "Selected dates are no longer available");
    }

    const pricePerNight = property.pricing.pricePerNight;
    const subtotal = pricePerNight * nights;
    const cleaningFee = property.pricing.cleaningFee ?? 0;

    return bookingRepo.create({
      guest: guestId,
      host: property.host,
      property: property._id,
      checkIn,
      checkOut,
      guests: data.guests,
      pricing: {
        pricePerNight,
        nights,
        subtotal,
        cleaningFee,
        serviceFee: 0,
        taxes: 0,
        discount: 0,
        totalAmount: subtotal + cleaningFee,
        currency: property.pricing.currency || "INR",
      },
      status: "pending",
      holdExpiresAt: new Date(Date.now() + HOLD_DURATION_MS),
    });
    } finally {
      await propertyRepo.releaseBookingLock(property._id, lockToken);
    }
  },

  getGuestBookings: async (guestId, { page, limit }) => {
    const [bookings, total] = await Promise.all([
      bookingRepo.findForGuest(guestId, { skip: (page - 1) * limit, limit }),
      bookingRepo.count({ guest: guestId }),
    ]);
    return { bookings, pagination: paginationFor(page, limit, total) };
  },

  getHostBookings: async (hostId, { page, limit, status, period }) => {
    const filter = { host: hostId, ...(status ? { status } : {}), ...(period === "upcoming" ? { checkOut: { $gte: new Date() } } : period === "past" ? { checkOut: { $lt: new Date() } } : {}) };
    const [bookings, total] = await Promise.all([
      bookingRepo.findForHost(hostId, { skip: (page - 1) * limit, limit, status, period }),
      bookingRepo.count(filter),
    ]);
    return { bookings, pagination: paginationFor(page, limit, total) };
  },

  getBooking: async (bookingId, requester) => {
    const booking = await bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Booking not found");
    const isGuest = booking.guest.toString() === requester.userId;
    const isHost = booking.host.toString() === requester.userId;
    if (!isGuest && !isHost && requester.role !== "admin") {
      throw new ApiError(403, "You cannot access this booking");
    }
    await booking.populate([{ path: "property", select: "title city country thumbnail cancellationPolicy" }, { path: "guest", select: "userName email profile" }]);
    const payment = await Payment.findOne({ booking: booking._id }).sort({ createdAt: -1 }).select("status amount currency paidAt").lean();
    return { ...booking.toObject(), payment };
  },

  cancelBooking: async (bookingId, guestId) => {
    const booking = await bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Booking not found");
    if (booking.guest.toString() !== guestId) {
      throw new ApiError(403, "You cannot cancel this booking");
    }
    if (!["pending", "confirmed"].includes(booking.status)) {
      throw new ApiError(409, "Booking cannot be cancelled in its current state");
    }
    if (booking.checkIn <= new Date()) {
      throw new ApiError(409, "A stay cannot be cancelled after check-in");
    }
    return bookingRepo.updateStatus(bookingId, "cancelled", {
      cancelledAt: new Date(),
      holdExpiresAt: null,
    });
  },

  updateHostBooking: async (bookingId, hostId, status) => {
    const booking = await bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Booking not found");
    if (booking.host.toString() !== hostId) {
      throw new ApiError(403, "You cannot update this booking");
    }

    if (status === "rejected" && booking.status === "pending") {
      return bookingRepo.updateStatus(bookingId, "rejected", {
        holdExpiresAt: null,
      });
    }
    if (
      status === "completed" &&
      booking.status === "confirmed" &&
      booking.checkOut <= new Date()
    ) {
      return bookingRepo.updateStatus(bookingId, "completed", {
        holdExpiresAt: null,
      });
    }
    throw new ApiError(409, "Requested booking status transition is not allowed");
  },
};
