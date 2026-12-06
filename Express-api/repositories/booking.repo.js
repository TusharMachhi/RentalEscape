import Booking from "../models/booking.model.js";

export const bookingRepo = {
  findUnavailablePropertyIds: (from, to, now = new Date()) =>
    Booking.distinct("property", {
      $or: [
        { status: "confirmed" },
        { status: "pending", holdExpiresAt: { $gt: now } },
      ],
      checkIn: { $lt: to },
      checkOut: { $gt: from },
    }),

  findOverlappingForProperty: (propertyId, from, to) =>
    Booking.find(
      {
        property: propertyId,
        $or: [
          { status: "confirmed" },
          {
            status: "pending",
            holdExpiresAt: { $gt: new Date() },
          },
        ],
        checkIn: { $lt: to },
        checkOut: { $gt: from },
      },
      { checkIn: 1, checkOut: 1, _id: 0 },
    ).lean(),

  findConflicting: (propertyId, checkIn, checkOut, session) =>
    Booking.findOne({
      property: propertyId,
      $or: [
        { status: "confirmed" },
        {
          status: "pending",
          holdExpiresAt: { $gt: new Date() },
        },
      ],
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    }).session(session || null),

  create: (data, session) => new Booking(data).save({ session }),

  findById: (id) => Booking.findById(id),

  cancelForGuest: (id, guest, now, cancellationReason) =>
    Booking.findOneAndUpdate(
      {
        _id: id,
        guest,
        status: { $in: ["pending", "confirmed"] },
        checkIn: { $gt: now },
      },
      {
        $set: {
          status: "cancelled",
          cancelledAt: now,
          holdExpiresAt: null,
          ...(cancellationReason ? { cancellationReason } : {}),
        },
      },
      { new: true, runValidators: true },
    ),

  findReviewableForGuest: (property, guest, now = new Date()) =>
    Booking.find({
      property,
      guest,
      status: "completed",
      checkOut: { $lte: now },
    })
      .select("_id property guest status checkOut")
      .sort({ checkOut: -1 })
      .lean(),

  findForGuest: (guest, options = {}) =>
    Booking.find({ guest, ...(options.filter || {}) })
      .sort({ createdAt: -1 })
      .skip(options.skip ?? 0)
      .limit(options.limit ?? 20)
      .populate("property", "title city country address state thumbnail pricing.currency cancellationPolicy")
      .populate("host", "userName firstName lastName email phone")
      .lean(),

  findForHost: (host, options = {}) =>
    Booking.find({ host, ...(options.filter || {}) })
      .sort({ createdAt: -1 })
      .skip(options.skip ?? 0)
      .limit(options.limit ?? 20)
      .populate("property", "title city country thumbnail")
      .populate("guest", "userName email")
      .lean(),

  findRecent: (limit = 5) =>
    Booking.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("property", "title")
      .populate("guest", "userName")
      .lean(),

  findAdmin: ({ filter, skip, limit }) =>
    Booking.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("property", "title city country thumbnail")
      .populate("guest", "userName email")
      .populate("host", "userName email")
      .lean(),

  count: (filter = {}) => Booking.countDocuments(filter),

  expirePending: (now = new Date()) =>
    Booking.updateMany(
      {
        status: "pending",
        $or: [
          { holdExpiresAt: { $lte: now } },
          { holdExpiresAt: null },
          { holdExpiresAt: { $exists: false } },
        ],
      },
      { $set: { status: "expired", holdExpiresAt: null } },
    ),

  updateStatus: (id, status, fields = {}) =>
    Booking.findByIdAndUpdate(
      id,
      { $set: { status, ...fields } },
      { returnDocument: "after", runValidators: true },
    ),
  attachRazorpayOrder: (id, orderId) =>
    Booking.updateOne(
      { _id: id, status: "pending" },
      { $set: { razorpayOrderId: orderId } },
    ),
  confirmPending: (id, orderId, paymentId, now) =>
    Booking.findOneAndUpdate(
      {
        _id: id,
        status: "pending",
        razorpayOrderId: orderId,
        holdExpiresAt: { $gt: now },
      },
      {
        $set: {
          status: "confirmed",
          holdExpiresAt: null,
          confirmedAt: now,
          razorpayPaymentId: paymentId,
        },
      },
      { new: true, runValidators: true },
    ),
};
