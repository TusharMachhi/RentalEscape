import User from "../models/user.model.js";
import Property from "../models/property.model.js";
import Booking from "../models/booking.model.js";
import Payment from "../models/payment.model.js";
import Review from "../models/review.model.js";

const grouped = (Model, match, field) =>
  Model.aggregate([
    { $match: match },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  ]);
const bookingStatus = (hostId) =>
  grouped(Booking, hostId ? { host: hostId } : {}, "status");
const paymentTotals = async (hostId, from, to, bucket) => {
  const match = {
    status: { $in: ["paid", "refunded", "partially_refunded"] },
    ...(from || to
      ? {
          paidAt: {
            ...(from ? { $gte: from } : {}),
            ...(to ? { $lt: to } : {}),
          },
        }
      : {}),
  };
  const pipeline = [{ $match: match }];
  if (hostId) {
    pipeline.push(
      {
        $lookup: {
          from: "bookings",
          localField: "booking",
          foreignField: "_id",
          as: "booking",
        },
      },
      { $unwind: "$booking" },
      { $match: { "booking.host": hostId } },
    );
  }
  if (bucket)
    pipeline.push(
      {
        $group: {
          _id: {
            currency: "$currency",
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
        _id: "$currency",
        amount: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    });
  return Payment.aggregate(pipeline);
};

export const dashboardRepo = {
  countUsers: (filter = {}) => User.countDocuments(filter),
  countProperties: (filter = {}) => Property.countDocuments(filter),
  countBookings: (filter = {}) => Booking.countDocuments(filter),
  countPayments: (filter = {}) => Payment.countDocuments(filter),
  countReviews: (filter = {}) => Review.countDocuments(filter),
  userRoles: () => grouped(User, {}, "role"),
  userStatuses: () =>
    User.aggregate([{ $group: { _id: "$active", count: { $sum: 1 } } }]),
  propertyStatuses: (hostId) =>
    grouped(Property, hostId ? { host: hostId } : {}, "status"),
  bookingStatuses: bookingStatus,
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
      ...(hostId ? { host: hostId } : {}),
      ...(from || to
        ? {
            createdAt: {
              ...(from ? { $gte: from } : {}),
              ...(to ? { $lt: to } : {}),
            },
          }
        : {}),
    };
    const now = new Date();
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
                    { $in: ["$status", ["confirmed", "pending"]] },
                    { $gte: ["$checkIn", now] },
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
                    { $lte: ["$checkIn", now] },
                    { $gt: ["$checkOut", now] },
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
  propertyBreakdown: async (hostId) =>
    Property.aggregate([
      { $match: hostId ? { host: hostId } : {} },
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
      { $match: { host: hostId } },
      {
        $group: {
          _id: null,
          averageNightlyRate: { $avg: "$pricing.pricePerNight" },
          ratingCount: { $sum: "$rating.count" },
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
    };
  },
  hostPropertyPerformance: (hostId, skip = 0, limit = 20) =>
    Property.aggregate([
      { $match: { host: hostId } },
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
  recentBookings: (hostId, skip, limit) =>
    Booking.find(hostId ? { host: hostId } : {})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select(
        "status checkIn checkOut pricing.totalAmount pricing.currency createdAt property",
      )
      .populate("property", "title city")
      .lean(),
};
