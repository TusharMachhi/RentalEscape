import Payment from "../models/payment.model.js";

export const paymentRepo = {
  create: (data) => new Payment(data).save(),
  findById: (id) => Payment.findById(id),
  findByOrderId: (providerOrderId) => Payment.findOne({ providerOrderId }).select("+webhookEventIds"),
  findLatestForBooking: (booking) => Payment.findOne({ booking }).sort({ createdAt: -1 }),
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
