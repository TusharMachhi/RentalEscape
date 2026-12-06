import { ApiError } from "../utils/ErorrClassAPi.js";
import { bookingRepo } from "../repositories/booking.repo.js";
import { propertyRepo } from "../repositories/property.repo.js";
import { paymentRepo } from "../repositories/payment.repo.js";
import { paymentService } from "./payment.service.js";
import { calculateCancellationRefund } from "../utils/bookingCancellation.js";
import Payment from "../models/payment.model.js";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import Property from "../models/property.model.js";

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
      cancellationPolicy: property.cancellationPolicy || "moderate",
      status: "pending",
      holdExpiresAt: new Date(Date.now() + HOLD_DURATION_MS),
    });
    } finally {
      await propertyRepo.releaseBookingLock(property._id, lockToken);
    }
  },

  getGuestBookings: async (guestId, { page, limit, status, period, statusGroup }) => {
    const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const filter = {};
    if (status) filter.status = status;
    if (statusGroup === "cancelled") filter.status = { $in: ["cancelled", "rejected", "expired"] };
    if (period === "upcoming") {
      filter.checkIn = { $gte: today };
      if (!status && !statusGroup) filter.status = { $in: ["pending", "confirmed"] };
    }
    const [bookings, total] = await Promise.all([
      bookingRepo.findForGuest(guestId, { skip: (page - 1) * limit, limit, filter }),
      bookingRepo.count({ guest: guestId, ...filter }),
    ]);
    const payments = await paymentRepo.findLatestForBookings(bookings.map(({ _id }) => _id));
    const paymentByBooking = new Map();
    for (const payment of payments) {
      const key = payment.booking.toString();
      if (!paymentByBooking.has(key)) paymentByBooking.set(key, payment);
    }
    for (const booking of bookings) {
      const payment = paymentByBooking.get(booking._id.toString()) || null;
      booking.payment = payment;
      booking.canCancel = ["pending", "confirmed"].includes(booking.status) && booking.checkIn > now;
      const amountPaid = payment && ["paid", "partially_refunded"].includes(payment.status)
        ? Math.max(0, payment.amount - (payment.refundAmount || 0))
        : 0;
      booking.cancellationQuote = calculateCancellationRefund(booking, amountPaid);
    }
    return { bookings, pagination: paginationFor(page, limit, total) };
  },

  getHostBookings: async (hostId, { page, limit, status, period, search, from, to }) => {
    const current = new Date();
    const today = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth(), current.getUTCDate()));
    const filter = { ...(status ? { status } : {}) };
    if (period === "upcoming") {
      if (status && !["pending", "confirmed"].includes(status)) filter.status = "__no_match__";
      else if (!status) filter.status = { $in: ["pending", "confirmed"] };
      filter.checkIn = { $gt: today };
    }
    if (period === "current") { filter.status = status && status !== "confirmed" ? "__no_match__" : "confirmed"; filter.checkIn = { $lte: today }; filter.checkOut = { $gt: today }; }
    if (period === "past") filter.checkOut = { $lte: today };
    if (from || to) {
      const until = to ? new Date(`${to}T00:00:00.000Z`) : null;
      if (until) until.setUTCDate(until.getUTCDate() + 1);
      const checkIn = { ...(filter.checkIn || {}) };
      if (from) {
        const lowerBound = new Date(`${from}T00:00:00.000Z`);
        checkIn.$gte = checkIn.$gte && checkIn.$gte > lowerBound ? checkIn.$gte : lowerBound;
      }
      if (until) checkIn.$lt = until;
      filter.checkIn = checkIn;
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const [matchedUsers, matchedProperties] = await Promise.all([
        User.find({ $or: ["userName", "email"].map((field) => ({ [field]: { $regex: escaped, $options: "i" } })) }).select("_id").limit(500).lean(),
        Property.find({ host: hostId, title: { $regex: escaped, $options: "i" } }).select("_id").limit(500).lean(),
      ]);
      filter.$or = [{ guest: { $in: matchedUsers.map((user) => user._id) } }, { property: { $in: matchedProperties.map((property) => property._id) } }];
    }
    const [bookings, total] = await Promise.all([
      bookingRepo.findForHost(hostId, { skip: (page - 1) * limit, limit, filter }),
      bookingRepo.count({ host: hostId, ...filter }),
    ]);
    const payments = await Payment.find({ booking: { $in: bookings.map(({ _id }) => _id) } })
      .sort({ createdAt: -1 }).select("booking status amount currency paidAt").lean();
    const paymentByBooking = new Map();
    for (const payment of payments) if (!paymentByBooking.has(payment.booking.toString())) paymentByBooking.set(payment.booking.toString(), payment);
    for (const booking of bookings) booking.payment = paymentByBooking.get(booking._id.toString()) || null;
    return { bookings, pagination: paginationFor(page, limit, total) };
  },

  getAdminBookings: async ({ page, limit, status, search, from, to }) => {
    const filter = {};
    if (status) filter.status = status;
    if (from || to) {
      const until = to ? new Date(`${to}T00:00:00.000Z`) : null;
      if (until) until.setUTCDate(until.getUTCDate() + 1);
      filter.createdAt = { ...(from ? { $gte: new Date(`${from}T00:00:00.000Z`) } : {}), ...(until ? { $lt: until } : {}) };
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const [matchedUsers, matchedProperties] = await Promise.all([
        User.find({ $or: ["userName", "email"].map((field) => ({ [field]: { $regex: escaped, $options: "i" } })) }).select("_id").limit(500).lean(),
        Property.find({ title: { $regex: escaped, $options: "i" } }).select("_id").limit(500).lean(),
      ]);
      filter.$or = [{ razorpayOrderId: { $regex: escaped, $options: "i" } }, { razorpayPaymentId: { $regex: escaped, $options: "i" } }, { guest: { $in: matchedUsers.map((user) => user._id) } }, { host: { $in: matchedUsers.map((user) => user._id) } }, { property: { $in: matchedProperties.map((property) => property._id) } }];
    }
    const [bookings, total] = await Promise.all([
      bookingRepo.findAdmin({ filter, skip: (page - 1) * limit, limit }),
      bookingRepo.count(filter),
    ]);
    const payments = await Payment.find({ booking: { $in: bookings.map(({ _id }) => _id) } })
      .sort({ createdAt: -1 }).select("booking status amount currency paidAt provider providerPaymentId providerOrderId refundedAt refundStatus").lean();
    const paymentByBooking = new Map();
    for (const payment of payments) if (!paymentByBooking.has(payment.booking.toString())) paymentByBooking.set(payment.booking.toString(), payment);
    for (const booking of bookings) booking.payment = paymentByBooking.get(booking._id.toString()) || null;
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
    await booking.populate([
      { path: "property", select: "title address city state country thumbnail cancellationPolicy" },
      { path: "guest", select: "userName firstName lastName email profile" },
      { path: "host", select: "userName firstName lastName email phone" },
    ]);
    const payment = await paymentRepo.findLatestForBooking(booking._id);
    const amountPaid = payment && ["paid", "partially_refunded"].includes(payment.status)
      ? Math.max(0, payment.amount - (payment.refundAmount || 0))
      : 0;
    return {
      ...booking.toObject(),
      payment,
      canCancel: ["pending", "confirmed"].includes(booking.status) && booking.checkIn > new Date(),
      cancellationQuote: calculateCancellationRefund(booking, amountPaid),
    };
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
    const now = new Date();
    if (booking.checkIn <= now) {
      throw new ApiError(409, "A stay cannot be cancelled after check-in");
    }
    const payment = await paymentRepo.findLatestForBooking(booking._id);
    const amountPaid = payment && ["paid", "partially_refunded"].includes(payment.status)
      ? Math.max(0, payment.amount - (payment.refundAmount || 0))
      : 0;
    const cancellationQuote = calculateCancellationRefund(booking, amountPaid, now);
    const cancelled = await bookingRepo.cancelForGuest(bookingId, guestId, now);
    if (!cancelled) throw new ApiError(409, "Booking changed and can no longer be cancelled");

    let refund = {
      status: amountPaid > 0 ? "not_eligible" : "not_paid",
      ...cancellationQuote,
    };
    if (cancellationQuote.refundAmount > 0 && payment) {
      refund = await paymentService.refundForCancellation(
        payment._id,
        cancellationQuote.refundAmount,
      );
    }
    return { booking: cancelled, refund };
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
