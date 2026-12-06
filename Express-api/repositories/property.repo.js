import { baseRepo } from "./base.repo.js";
import PropertyModel from "../models/property.model.js";

export const propertyRepo = {
  ...baseRepo(PropertyModel),

  acquireBookingLock: (id, token) =>
    PropertyModel.findOneAndUpdate(
      {
        _id: id,
        $or: [
          { bookingLock: null },
          { bookingLock: { $exists: false } },
          { bookingLockUntil: { $lte: new Date() } },
        ],
      },
      {
        $set: {
          bookingLock: token,
          bookingLockUntil: new Date(Date.now() + 30_000),
        },
      },
      { new: true },
    ),
  releaseBookingLock: (id, token) =>
    PropertyModel.updateOne(
      { _id: id, bookingLock: token },
      { $set: { bookingLock: null, bookingLockUntil: null } },
    ),

  countDocuments: (filter = {}) => {
    return PropertyModel.countDocuments(filter);
  },
  searchPublic: ({ filter, sort, skip, limit, textSearch }) => {
    let query = PropertyModel.find(filter)
      .select(
        "title slug description city state country address location guests amenities thumbnail images pricing rating category isFeatured createdAt",
      )
      .populate("category", "name slug");
    if (textSearch)
      query = query.select({ score: { $meta: "textScore" } }).sort({
        score: { $meta: "textScore" },
        isFeatured: -1,
        "rating.average": -1,
        createdAt: -1,
      });
    else query = query.sort(sort);
    return query.skip(skip).limit(limit).lean();
  },
  findForHost: (
    host,
    { skip = 0, limit = 20, filter = {}, sort = { createdAt: -1 } } = {},
  ) =>
    PropertyModel.find({ host, ...filter })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select(
        "title city status thumbnail images rating bookingCount pricing createdAt rejectionReason",
      )
      .lean(),
  findOneForHost: (id, host) =>
    PropertyModel.findOne({ _id: id, host }).select("+blockedDates"),
  updateForHost: (id, host, update) =>
    PropertyModel.findOneAndUpdate({ _id: id, host }, update, {
      new: true,
      runValidators: true,
    }),
  moderatePending: (id, update) =>
    PropertyModel.findOneAndUpdate(
      { _id: id, status: { $in: ["draft", "pending"] } },
      update,
      { new: true, runValidators: true },
    ),
  updateAdminListingStatus: (id, currentStatus, status) =>
    PropertyModel.findOneAndUpdate(
      { _id: id, status: currentStatus },
      { $set: { status } },
      { new: true, runValidators: true },
    ),
  deleteForHost: (id, host) =>
    PropertyModel.findOneAndDelete({ _id: id, host }),
  getRandomProperty: async () => {
    const [property] = await PropertyModel.aggregate([
      { $match: { status: "approved" } },
      {
        $sample: { size: 1 },
      },
    ]);

    return property ?? null;
  },
};
