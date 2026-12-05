import User from "../models/user.model.js";
import Property from "../models/property.model.js";
import Booking from "../models/booking.model.js";
import Payment from "../models/payment.model.js";
import Review from "../models/review.model.js";
import mongoose from "mongoose";

// Mongoose casts filters passed to find/countDocuments, but it does not cast
// values inside aggregation pipelines. Host IDs come from JWT claims as
// strings, while the corresponding fields in MongoDB are ObjectIds.
const aggregateHostId = (hostId) =>
  hostId
    ? hostId instanceof mongoose.Types.ObjectId
      ? hostId
      : new mongoose.Types.ObjectId(hostId)
    : null;

const grouped = (Model, match, field) =>
  Model.aggregate([
    { $match: match },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  ]);
const bookingStatus = (hostId, from, to) =>
  grouped(Booking, {
    ...(hostId ? { host: aggregateHostId(hostId) } : {}),
    ...(from || to ? { createdAt: { ...(from ? { $gte: from } : {}), ...(to ? { $lt: to } : {}) } } : {}),
  }, "status");
const paymentTotals = async (hostId, from, to, bucket) => {
  const currency = {
    $cond: [
      { $in: ["$currency", [null, ""]] },
      { $ifNull: ["$booking.pricing.currency", "INR"] },
      "$currency",
    ],
  };
  const match = {
    status: "paid",
    ...(from || to
      ? {
          paidAt: {
            ...(from ? { $gte: from } : {}),
            ...(to ? { $lt: to } : {}),
          },
        }
      : {}),
  };
  const pipeline = [
    { $match: match },
    {
      $lookup: {
        from: "bookings",
        localField: "booking",
        foreignField: "_id",
        as: "booking",
      },
    },
    { $unwind: "$booking" },
  ];
  if (hostId) {
    pipeline.push({ $match: { "booking.host": aggregateHostId(hostId) } });
  }
  if (bucket)
    pipeline.push(
      {
        $group: {
          _id: {
            currency,
            period: {
              $dateTrunc: { date: "$paidAt", unit: bucket, timezone: "UTC" },
            },
          },
          amount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.period": 1 } },
    );
  else
    pipeline.push({
      $group: {
        _id: { currency },
        amount: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    });
  return Payment.aggregate(pipeline);
};

export const dashboardRepo = {
  countUsers: (filter = {}) => User.countDocuments(filter),
  countHosts: (filter = {}) => User.countDocuments({ $and: [{ $or: [{ role: "host" }, { roles: "host" }] }, filter] }),
  countProperties: (filter = {}) => Property.countDocuments(filter),
  countBookings: (filter = {}) => Booking.countDocuments(filter),
  countPayments: (filter = {}) => Payment.countDocuments(filter),
  countReviews: (filter = {}) => Review.countDocuments(filter),
  userRoles: () => grouped(User, {}, "role"),
  userStatuses: () =>
    User.aggregate([{ $group: { _id: "$active", count: { $sum: 1 } } }]),
  propertyStatuses: (hostId) =>
    grouped(Property, hostId ? { host: aggregateHostId(hostId) } : {}, "status"),
  bookingStatuses: bookingStatus,
  currentHostStays: (hostId) => {
    const current = new Date();
    const today = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth(), current.getUTCDate()));
    return Booking.countDocuments({ host: hostId, status: "confirmed", checkIn: { $lte: today }, checkOut: { $gt: today } });
  },
  hostOccupancy: async (hostId, from, to) => {
    const start = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
    const end = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate()));
    const nights = Math.max(0, Math.ceil((end - start) / 86400000));
    if (!nights) return { occupiedNights: 0, availableNights: 0, rate: null };

    const [properties, bookings] = await Promise.all([
      Property.find({ host: hostId, status: "approved" }).select("+blockedDates").lean(),
      Booking.find({ host: hostId, status: { $in: ["confirmed", "completed"] }, checkIn: { $lt: end }, checkOut: { $gt: start } }).select("property checkIn checkOut").lean(),
    ]);
    if (!properties.length) return { occupiedNights: 0, availableNights: 0, rate: null };

    const propertyById = new Map(properties.map((property) => [String(property._id), property]));
    const blocked = new Set();
    for (const property of properties) {
      for (const date of property.blockedDates || []) {
        if (date >= start.toISOString().slice(0, 10) && date < end.toISOString().slice(0, 10)) {
          blocked.add(`${property._id}:${date}`);
        }
      }
    }

    let occupiedNights = 0;
    for (const booking of bookings) {
      if (!propertyById.has(String(booking.property))) continue;
      const firstNight = Math.max(start.getTime(), booking.checkIn.getTime());
      const lastNight = Math.min(end.getTime(), booking.checkOut.getTime());
      for (let night = firstNight; night < lastNight; night += 86400000) {
        const date = new Date(night).toISOString().slice(0, 10);
        if (!blocked.has(`${booking.property}:${date}`)) occupiedNights += 1;
      }
    }

    const availableNights = properties.length * nights - blocked.size;
    return {
      occupiedNights,
      availableNights,
      rate: availableNights > 0 ? Math.round((occupiedNights / availableNights) * 10000) / 100 : null,
    };
  },
  failedPayments: (from, to) =>
    Payment.countDocuments({
      status: "failed",
      ...(from || to
        ? {
            createdAt: {
              ...(from ? { $gte: from } : {}),
              ...(to ? { $lt: to } : {}),
            },
          }
        : {}),
    }),
  grossTotals: paymentTotals,
  bookingMetrics: async (hostId, from, to) => {
    const match = {
      ...(hostId ? { host: aggregateHostId(hostId) } : {}),
      ...(from || to
        ? {
            createdAt: {
              ...(from ? { $gte: from } : {}),
              ...(to ? { $lt: to } : {}),
            },
          }
        : {}),
    };
    // Check-in/check-out are stored as UTC midnight dates (date-only values).
    // Compare them with today's UTC midnight so a stay is not considered over
    // just because the current time is later than 00:00 on its check-in day.
    const current = new Date();
    const today = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth(), current.getUTCDate()));
    const rows = await Booking.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $ifNull: ["$pricing.currency", "unknown"] },
          count: { $sum: 1 },
          gross: { $sum: "$pricing.totalAmount" },
          average: { $avg: "$pricing.totalAmount" },
          cancelled: {
            $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
          },
          upcoming: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $or: [
                      { $eq: ["$status", "confirmed"] },
                      { $and: [{ $eq: ["$status", "pending"] }, { $gt: ["$holdExpiresAt", current] }] },
                    ] },
                    { $gt: ["$checkIn", today] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          activeStays: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$status", "confirmed"] },
                    { $lte: ["$checkIn", today] },
                    { $gt: ["$checkOut", today] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
        },
      },
    ]);
    return rows.reduce(
      (result, row) => {
        result.count += row.count;
        result.cancelled += row.cancelled;
        result.upcoming += row.upcoming;
        result.activeStays += row.activeStays;
        result.completed += row.completed;
        result.grossBookingValueByCurrency[row._id] = row.gross;
        result.averageBookingValueByCurrency[row._id] = row.average;
        return result;
      },
      {
        count: 0,
        cancelled: 0,
        upcoming: 0,
        activeStays: 0,
        completed: 0,
        grossBookingValueByCurrency: {},
        averageBookingValueByCurrency: {},
      },
    );
  },
  revenueByPeriod: async (hostId, from, to, bucket) =>
    paymentTotals(hostId, from, to, bucket),
  hostReviews: async (hostId, from, to) => {
    const match = { visibility: "visible", ...(from || to ? { createdAt: { ...(from ? { $gte: from } : {}), ...(to ? { $lt: to } : {}) } } : {}) };
    const [summary] = await Review.aggregate([
      { $match: match },
      { $lookup: { from: "properties", localField: "property", foreignField: "_id", as: "property" } },
      { $unwind: "$property" },
      { $match: { "property.host": aggregateHostId(hostId) } },
      { $group: {
        _id: null,
        count: { $sum: 1 },
        averageRating: { $avg: "$rating" },
        unanswered: { $sum: { $cond: [{ $or: [{ $eq: ["$hostResponse.message", null] }, { $eq: ["$hostResponse.message", ""] }] }, 1, 0] } },
      } },
    ]);
    return { count: summary?.count || 0, averageRating: summary?.averageRating ?? null, unanswered: summary?.unanswered || 0 };
  },
  hostPropertyCards: (hostId) => Property.find({ host: hostId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(6)
    .select("title city country thumbnail status rejectionReason category createdAt")
    .populate("category", "name")
    .lean(),
  hostProfile: (hostId) => User.findById(hostId).select("userName firstName lastName phone profile hostApplication").lean(),
  propertyBreakdown: async (hostId) =>
    Property.aggregate([
      { $match: hostId ? { host: aggregateHostId(hostId) } : {} },
      {
        $group: {
          _id: { category: "$category", city: "$city", status: "$status" },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
  hostPropertyAverages: async (hostId) => {
    const [row] = await Property.aggregate([
      { $match: { host: aggregateHostId(hostId) } },
      {
        $group: {
          _id: null,
          averageNightlyRate: { $avg: "$pricing.pricePerNight" },
          ratingCount: { $sum: "$rating.count" },
          totalReviews: { $sum: "$rating.count" },
          weightedRating: {
            $sum: { $multiply: ["$rating.average", "$rating.count"] },
          },
        },
      },
    ]);
    return {
      averageNightlyRate: row?.averageNightlyRate ?? null,
      averageGuestRating: row?.ratingCount
        ? row.weightedRating / row.ratingCount
        : null,
      totalReviews: row?.totalReviews ?? 0,
    };
  },
  hostPropertyPerformance: (hostId, skip = 0, limit = 20) =>
    Property.aggregate([
      { $match: { host: aggregateHostId(hostId) } },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: "bookings",
          let: { pid: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$property", "$$pid"] } } },
            {
              $group: {
                _id: null,
                bookings: { $sum: 1 },
                bookingValue: { $sum: "$pricing.totalAmount" },
              },
            },
          ],
          as: "bookingStats",
        },
      },
      {
        $lookup: {
          from: "reviews",
          let: { pid: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$property", "$$pid"] },
                    { $eq: ["$visibility", "visible"] },
                  ],
                },
              },
            },
            {
              $group: {
                _id: null,
                count: { $sum: 1 },
                average: { $avg: "$rating" },
              },
            },
          ],
          as: "reviewStats",
        },
      },
      {
        $project: {
          title: 1,
          city: 1,
          status: 1,
          pricing: 1,
          rating: 1,
          bookings: {
            $ifNull: [{ $arrayElemAt: ["$bookingStats.bookings", 0] }, 0],
          },
          bookingValue: {
            $ifNull: [{ $arrayElemAt: ["$bookingStats.bookingValue", 0] }, 0],
          },
          reviews: {
            $ifNull: [{ $arrayElemAt: ["$reviewStats.count", 0] }, 0],
          },
          averageRating: {
            $ifNull: [{ $arrayElemAt: ["$reviewStats.average", 0] }, 0],
          },
        },
      },
    ]),
  recentBookings: (hostId, skip, limit, from, to) =>
    Booking.find({ ...(hostId ? { host: hostId } : {}), ...(from || to ? { createdAt: { ...(from ? { $gte: from } : {}), ...(to ? { $lt: to } : {}) } } : {}) })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .select(
        "status checkIn checkOut pricing.totalAmount pricing.currency createdAt property guest",
      )
      .populate("property", "title city")
      .populate("guest", "userName")
      .lean(),
};
