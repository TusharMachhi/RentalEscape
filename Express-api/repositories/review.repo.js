import mongoose from "mongoose";
import Review from "../models/review.model.js";

export const reviewRepo = {
  create: (data) => new Review(data).save(),
  findById: (id) => Review.findById(id),
  findByBookingAndGuest: (booking, guest) => Review.findOne({ booking, guest }),
  findBookingIds: (guest, bookings) => Review.find({ guest, booking: { $in: bookings } }).distinct("booking"),
  findVisibleForProperty: (property, { skip = 0, limit = 20 } = {}) =>
    Review.find({ property, visibility: "visible" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("guest", "userName profile.secureUrl")
      .populate("booking", "status checkOut")
      .lean(),
  findForGuest: (guest, { skip = 0, limit = 20 } = {}) =>
    Review.find({ guest })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("property", "title city")
      .lean(),
  findForHost: (propertyIds, { skip = 0, limit = 20 } = {}) =>
    Review.find({ property: { $in: propertyIds } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("property", "title city")
      .populate("guest", "userName profile.secureUrl")
      .lean(),
  findAll: ({ skip = 0, limit = 20, filter = {} } = {}) =>
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("property", "title")
      .populate("guest", "userName email")
      .lean(),
  count: (filter = {}) => Review.countDocuments(filter),
  getRatingSummary: async (property) => {
    const propertyId = new mongoose.Types.ObjectId(property);
    const [result] = await Review.aggregate([
      { $match: { property: propertyId, visibility: "visible" } },
      { $facet: {
        summary: [{ $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } }],
        breakdown: [{ $group: { _id: "$rating", count: { $sum: 1 } } }],
      } },
    ]);
    const breakdown = Object.fromEntries([1, 2, 3, 4, 5].map((rating) => [rating, 0]));
    for (const row of result?.breakdown || []) breakdown[row._id] = row.count;
    const summary = result?.summary?.[0];
    return {
      average: summary ? Math.round(summary.average * 100) / 100 : 0,
      count: summary?.count ?? 0,
      breakdown,
    };
  },
  getRatingSummaries: async (properties = []) => {
    const ids = properties.map((property) => new mongoose.Types.ObjectId(property?._id || property));
    const summaries = ids.length ? await Review.aggregate([
      { $match: { property: { $in: ids }, visibility: "visible" } },
      { $group: { _id: "$property", average: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]) : [];
    const byProperty = new Map(ids.map((id) => [id.toString(), { average: 0, count: 0 }]));
    for (const summary of summaries) {
      byProperty.set(summary._id.toString(), {
        average: Math.round(summary.average * 100) / 100,
        count: summary.count,
      });
    }
    return byProperty;
  },
  updateById: (id, update) =>
    Review.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true }),
  deleteById: (id) => Review.findByIdAndDelete(id),
};
