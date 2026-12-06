import Payment from "../models/payment.model.js";

export const paymentRepo = {
  create: (data) => new Payment(data).save(),
  findById: (id) => Payment.findById(id),
  findByProviderPaymentId: (providerPaymentId) =>
    Payment.findOne({ providerPaymentId }).select("+webhookEventIds"),
  findLatestForBooking: (booking) =>
    Payment.findOne({ booking })
      .sort({ createdAt: -1 })
      .select("booking user amount currency provider providerOrderId providerPaymentId status paidAt refundedAt providerRefundId refundStatus refundAmount refundRequestedAmount refundFailureReason createdAt")
      .lean(),
  findLatestForBookings: (bookings) =>
    Payment.find({ booking: { $in: bookings } })
      .sort({ createdAt: -1 })
      .select("booking amount currency provider providerOrderId providerPaymentId status paidAt refundedAt providerRefundId refundStatus refundAmount refundRequestedAmount refundFailureReason createdAt")
      .lean(),
  claimRefund: (id, refundAmount) =>
    Payment.findOneAndUpdate(
      {
        _id: id,
      status: { $in: ["paid", "partially_refunded"] },
        refundStatus: { $nin: ["initiated", "pending", "processed"] },
      },
      {
        $set: {
          refundStatus: "initiated",
          refundRequestedAmount: refundAmount,
          refundFailureReason: null,
        },
      },
      { new: true },
    ),
  recordRefund: (id, update) =>
    Payment.findByIdAndUpdate(id, { $set: update }, { new: true }),
  findByOrderId: (providerOrderId) => Payment.findOne({ providerOrderId }).select("+webhookEventIds"),
  addWebhookEvent: (providerOrderId, eventId) => Payment.updateOne(
    { providerOrderId }, { $addToSet: { webhookEventIds: eventId } },
  ),
  markFailedUnlessPaid: (providerOrderId, update) => Payment.findOneAndUpdate(
    { providerOrderId, status: { $ne: "paid" } }, { $set: update }, { new: true, runValidators: true },
  ),
  findForUser: (user, { skip = 0, limit = 20 } = {}) =>
    Payment.find({ user })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("booking", "property checkIn checkOut status pricing")
      .lean(),
  findAll: ({ skip = 0, limit = 20, filter = {} } = {}) =>
    Payment.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("booking", "property guest checkIn checkOut status")
      .populate("user", "userName email")
      .lean(),
  count: (filter = {}) => Payment.countDocuments(filter),
  getHostRevenue: async (host) => {
    const [summary] = await Payment.aggregate([
      { $match: { status: "paid" } },
      {
        $lookup: {
          from: "bookings",
          localField: "booking",
          foreignField: "_id",
          as: "bookingRecord",
        },
      },
      { $unwind: "$bookingRecord" },
      { $match: { "bookingRecord.host": host } },
      {
        $group: {
          _id: "$currency",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);
    return summary ?? { _id: "INR", total: 0, count: 0 };
  },
  getRevenueSummary: async () => {
    const [summary] = await Payment.aggregate([
      { $match: { status: "paid" } },
      {
        $group: {
          _id: "$currency",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);
    return summary ?? { _id: "INR", total: 0, count: 0 };
  },
  updateByOrderId: (providerOrderId, update) =>
    Payment.findOneAndUpdate(
      { providerOrderId },
      { $set: update },
      { new: true, runValidators: true },
    ),
};
