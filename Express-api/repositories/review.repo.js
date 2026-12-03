import Review from "../models/review.model.js";

export const reviewRepo = {
  create: (data) => new Review(data).save(),
  findById: (id) => Review.findById(id),
  findByBookingAndGuest: (booking, guest) => Review.findOne({ booking, guest }),
  findVisibleForProperty: (property, { skip = 0, limit = 20 } = {}) =>
    Review.find({ property, visibility: "visible" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("guest", "userName profile.secureUrl")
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
  findAll: ({ skip = 0, limit = 20 } = {}) =>
    Review.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("property", "title")
      .populate("guest", "userName email")
      .lean(),
  count: (filter = {}) => Review.countDocuments(filter),
  getRatingSummary: async (property) => {
    const [summary] = await Review.aggregate([
      { $match: { property, visibility: "visible" } },
      {
        $group: {
          _id: null,
          average: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);
    return {
      average: summary ? Math.round(summary.average * 100) / 100 : 0,
      count: summary?.count ?? 0,
    };
  },
  updateById: (id, update) =>
    Review.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true }),
};
