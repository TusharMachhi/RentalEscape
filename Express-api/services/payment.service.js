import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { ApiError } from "../utils/ErorrClassAPi.js";
import { bookingRepo } from "../repositories/booking.repo.js";
import { paymentRepo } from "../repositories/payment.repo.js";
import User from "../models/user.model.js";

const razorpayClient = () => {
  const { RAZORPAY_KEY_ID: key_id, RAZORPAY_KEY_SECRET: key_secret } =
    process.env;
  if (!key_id || !key_secret)
    throw new ApiError(503, "Razorpay payments are not configured");
  return new Razorpay({ key_id, key_secret });
};

export const verifyHmac = (value, signature, secret) => {
  if (!value || !signature || !secret) return false;
  const expected = createHmac("sha256", secret).update(value).digest();
  let supplied;
  try {
    supplied = Buffer.from(signature, "hex");
  } catch {
    return false;
  }
  return (
    expected.length === supplied.length && timingSafeEqual(expected, supplied)
  );
};

const providerCall = async (callback) => {
  try {
    return await callback(razorpayClient());
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(502, "Payment provider request failed");
  }
};

const paginationFor = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

const refundLatePayment = async (providerPaymentId, payment) => {
  const refund = await providerCall((razorpay) =>
    razorpay.payments.refund(providerPaymentId, {
      amount: Math.round(payment.amount * 100),
      notes: { reason: "booking_hold_expired" },
    }),
  );
  await paymentRepo.updateByOrderId(payment.providerOrderId, {
    providerPaymentId,
    status: refund.status === "processed" ? "refunded" : payment.status,
    refundedAt: refund.status === "processed" ? new Date() : null,
    providerRefundId: refund.id,
    refundStatus: refund.status,
    refundAmount: refund.status === "processed" ? payment.amount : 0,
    refundRequestedAmount: payment.amount,
  });
  return refund.status === "processed";
};

const confirmCapturedPayment = async (payment, providerPaymentId) => {
  if (payment.status === "refunded") return payment;
  const booking = await bookingRepo.findById(payment.booking);
  if (!booking) throw new ApiError(404, "Payment booking not found");
  const now = new Date();
  if (
    payment.status === "paid" &&
    booking.status === "confirmed" &&
    payment.providerPaymentId === providerPaymentId
  )
    return payment;
  if (
    booking.status === "confirmed" &&
    booking.razorpayOrderId === payment.providerOrderId &&
    booking.razorpayPaymentId === providerPaymentId
  ) {
    return paymentRepo.updateByOrderId(payment.providerOrderId, {
      providerPaymentId,
      status: "paid",
      paidAt: booking.confirmedAt || now,
      failureReason: null,
    });
  }
  const confirmed = await bookingRepo.confirmPending(
    booking._id,
    payment.providerOrderId,
    providerPaymentId,
    now,
  );
  if (!confirmed) {
    const latestBooking = await bookingRepo.findById(booking._id);
    if (
      latestBooking?.status === "confirmed" &&
      latestBooking.razorpayOrderId === payment.providerOrderId &&
      latestBooking.razorpayPaymentId === providerPaymentId
    ) {
      return paymentRepo.updateByOrderId(payment.providerOrderId, {
        providerPaymentId,
        status: "paid",
        paidAt: latestBooking.confirmedAt || now,
        failureReason: null,
      });
    }
    const refunded = await refundLatePayment(providerPaymentId, payment);
    if (booking.status === "pending") {
      await bookingRepo.updateStatus(booking._id, "expired", {
        holdExpiresAt: null,
      });
    }
    throw new ApiError(
      409,
      refunded
        ? "Booking hold expired; captured payment was refunded"
        : "Booking hold expired; the captured payment refund is still processing",
    );
  }
  return paymentRepo.updateByOrderId(payment.providerOrderId, {
    providerPaymentId,
    status: "paid",
    paidAt: new Date(),
    failureReason: null,
  });
};

export const paymentService = {
  refundForCancellation: async (paymentId, refundAmount) => {
    const payment = await paymentRepo.findById(paymentId);
    if (!payment || !["paid", "partially_refunded"].includes(payment.status))
      return { status: "not_paid", amount: 0, currency: payment?.currency || "INR" };
    if (payment.provider !== "razorpay" || !payment.providerPaymentId)
      return { status: "unavailable", amount: 0, currency: payment.currency };

    const refundable = Math.max(0, payment.amount - (payment.refundAmount || 0));
    const amount = Math.min(refundable, Number(refundAmount));
    if (!Number.isFinite(amount) || amount <= 0)
      return { status: "not_eligible", amount: 0, currency: payment.currency };

    const claimed = await paymentRepo.claimRefund(payment._id, amount);
    if (!claimed) {
      const latest = await paymentRepo.findById(payment._id);
      return {
        status: latest?.refundStatus || "pending",
        amount: latest?.refundAmount || amount,
        currency: latest?.currency || payment.currency,
      };
    }

    try {
      const result = await providerCall((razorpay) =>
        razorpay.payments.refund(payment.providerPaymentId, {
          amount: Math.round(amount * 100),
          notes: {
            bookingId: payment.booking.toString(),
            reason: "guest_booking_cancellation",
          },
        }),
      );
      const refundStatus = result.status || "pending";
      const fullyRefunded = amount >= refundable;
      const paymentStatus = refundStatus === "processed"
        ? (fullyRefunded ? "refunded" : "partially_refunded")
        : payment.status;
      await paymentRepo.recordRefund(payment._id, {
        status: paymentStatus,
        refundStatus,
        ...(refundStatus === "processed" ? { refundAmount: (payment.refundAmount || 0) + amount } : {}),
        refundRequestedAmount: amount,
        providerRefundId: result.id || null,
        refundedAt: refundStatus === "processed" ? new Date() : null,
        refundFailureReason: refundStatus === "failed" ? "Razorpay could not process the refund" : null,
      });
      return { status: refundStatus, amount, currency: payment.currency };
    } catch {
      // The provider may have accepted the request before a network failure.
      // Keep it pending so a repeat click cannot create a duplicate refund.
      await paymentRepo.recordRefund(payment._id, {
        refundStatus: "pending",
        refundRequestedAmount: amount,
        refundFailureReason: null,
      });
      return { status: "pending", amount, currency: payment.currency };
    }
  },

  createOrder: async (userId, bookingId) => {
    const booking = await bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Booking not found");
    if (booking.guest.toString() !== userId) {
      throw new ApiError(403, "You cannot pay for this booking");
    }
    if (
      booking.status !== "pending" ||
      !booking.holdExpiresAt ||
      booking.holdExpiresAt <= new Date()
    ) {
      throw new ApiError(
        409,
        "Booking payment hold has expired or is not payable",
      );
    }
    if (booking.pricing.currency !== "INR") {
      throw new ApiError(
        400,
        "Razorpay checkout currently supports INR bookings only",
      );
    }

    const amount = Math.round(booking.pricing.totalAmount * 100);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new ApiError(400, "Booking total is not a valid payment amount");
    }
    const latestPayment = await paymentRepo.findLatestForBooking(booking._id);
    if (
      latestPayment &&
      ["created", "pending"].includes(latestPayment.status)
    ) {
      return {
        payment: latestPayment,
        checkout: {
          keyId: process.env.RAZORPAY_KEY_ID,
          orderId: latestPayment.providerOrderId,
          amount,
          currency: latestPayment.currency,
        },
      };
    }
    const order = await providerCall((razorpay) =>
      razorpay.orders.create({
        amount,
        currency: "INR",
        receipt: booking._id.toString(),
        notes: { bookingId: booking._id.toString(), guestId: userId },
      }),
    );
    await bookingRepo.attachRazorpayOrder(booking._id, order.id);
    const payment = await paymentRepo.create({
      booking: booking._id,
      user: userId,
      amount: booking.pricing.totalAmount,
      currency: "INR",
      provider: "razorpay",
      providerOrderId: order.id,
      status: "created",
    });

    return {
      payment,
      checkout: {
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
      },
    };
  },

  verifyCheckout: async (userId, data) => {
    const payment = await paymentRepo.findByOrderId(data.providerOrderId);
    if (!payment) throw new ApiError(404, "Payment order not found");
    if (payment.user.toString() !== userId) {
      throw new ApiError(403, "You cannot verify this payment");
    }
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret)
      throw new ApiError(503, "Razorpay payments are not configured");
    const signedData = `${data.providerOrderId}|${data.providerPaymentId}`;
    if (!verifyHmac(signedData, data.providerSignature, keySecret)) {
      throw new ApiError(400, "Payment signature is invalid");
    }
    if (
      payment.status === "paid" &&
      payment.providerPaymentId === data.providerPaymentId
    ) {
      const booking = await bookingRepo.findById(payment.booking);
      if (booking?.status === "confirmed") return payment;
    }
    const providerPayment = await providerCall((razorpay) =>
      razorpay.payments.fetch(data.providerPaymentId),
    );
    const booking = await bookingRepo.findById(payment.booking);
    if (
      !booking ||
      providerPayment.order_id !== data.providerOrderId ||
      providerPayment.amount !== Math.round(payment.amount * 100) ||
      providerPayment.currency !== payment.currency
    ) {
      throw new ApiError(400, "Payment does not match the booking order");
    }
    if (providerPayment.status !== "captured")
      throw new ApiError(409, "Payment has not been captured yet");
    return confirmCapturedPayment(payment, data.providerPaymentId);
  },

  handleWebhook: async ({ rawBody, signature, event, eventId }) => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret || !verifyHmac(rawBody, signature, secret)) {
      throw new ApiError(401, "Invalid payment webhook signature");
    }

    const payload = JSON.parse(rawBody.toString("utf8"));
    const webhookEvent = event || payload.event;
    if (webhookEvent?.startsWith("refund.")) {
      const refund = payload.payload?.refund?.entity;
      if (!refund?.payment_id)
        return { received: true, ignored: true };
      const payment = await paymentRepo.findByProviderPaymentId(refund.payment_id);
      if (!payment) return { received: true, ignored: true };
      if (eventId && payment.webhookEventIds?.includes(eventId))
        return { received: true, duplicate: true };
      const refundStatus = refund.status || webhookEvent.split(".")[1];
      const currentRefundAmount = Number(refund.amount) / 100;
      const sameRefundAlreadyRecorded = refund.id && refund.id === payment.providerRefundId && payment.refundStatus === "processed";
      if (sameRefundAlreadyRecorded && refundStatus !== "processed")
        return { received: true, stale: true };
      const refundAmount = refundStatus === "processed"
        ? (sameRefundAlreadyRecorded ? payment.refundAmount : (payment.refundAmount || 0) + currentRefundAmount)
        : payment.refundAmount;
      const paymentStatus = refundStatus === "processed"
        ? (refundAmount >= payment.amount ? "refunded" : "partially_refunded")
        : refundStatus === "failed"
          ? (payment.refundAmount > 0 ? "partially_refunded" : "paid")
          : payment.status;
      await paymentRepo.recordRefund(payment._id, {
        status: paymentStatus,
        refundStatus,
        refundAmount: Number.isFinite(refundAmount) ? refundAmount : payment.refundAmount,
        refundRequestedAmount: Number.isFinite(currentRefundAmount) ? currentRefundAmount : payment.refundRequestedAmount,
        providerRefundId: refund.id || payment.providerRefundId,
        refundedAt: refundStatus === "processed" ? new Date() : payment.refundedAt,
        refundFailureReason: refundStatus === "failed" ? "Razorpay could not process the refund" : null,
      });
      if (eventId) await paymentRepo.addWebhookEvent(payment.providerOrderId, eventId);
      return { received: true };
    }

    const entity = payload.payload?.payment?.entity;
    if (!entity?.order_id) {
      return { received: true, ignored: true };
    }
    const payment = await paymentRepo.findByOrderId(entity.order_id);
    if (!payment) return { received: true, ignored: true };
    if (eventId && payment.webhookEventIds?.includes(eventId))
      return { received: true, duplicate: true };

    if (webhookEvent === "payment.captured") {
      if (
        entity.status === "captured" &&
        entity.amount === Math.round(payment.amount * 100) &&
        entity.currency === payment.currency &&
        payment.status !== "paid"
      ) {
        await confirmCapturedPayment(payment, entity.id);
      }
    } else if (webhookEvent === "payment.failed") {
      if (payment.status !== "paid")
        await paymentRepo.markFailedUnlessPaid(payment.providerOrderId, {
          providerPaymentId: entity.id,
          status: "failed",
          failureReason: entity.error_description || "Payment failed",
        });
    }
    if (eventId)
      await paymentRepo.addWebhookEvent(payment.providerOrderId, eventId);
    return { received: true };
  },

  getMyPayments: async (userId, { page, limit }) => {
    const [payments, total] = await Promise.all([
      paymentRepo.findForUser(userId, { skip: (page - 1) * limit, limit }),
      paymentRepo.count({ user: userId }),
    ]);
    return { payments, pagination: paginationFor(page, limit, total) };
  },

  getAllPayments: async ({ page, limit, status, search, from, to }) => {
    const filter = {};
    if (status) filter.status = status;
    if (from || to) {
      const until = to ? new Date(`${to}T00:00:00.000Z`) : null;
      if (until) until.setUTCDate(until.getUTCDate() + 1);
      filter.createdAt = {
        ...(from ? { $gte: new Date(`${from}T00:00:00.000Z`) } : {}),
        ...(until ? { $lt: until } : {}),
      };
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const users = await User.find({
        $or: ["userName", "email"].map((field) => ({
          [field]: { $regex: escaped, $options: "i" },
        })),
      })
        .select("_id")
        .limit(500)
        .lean();
      filter.$or = ["providerOrderId", "providerPaymentId"].map((field) => ({
        [field]: { $regex: escaped, $options: "i" },
      }));
      filter.$or.push({ user: { $in: users.map((user) => user._id) } });
    }
    const [payments, total] = await Promise.all([
      paymentRepo.findAll({ skip: (page - 1) * limit, limit, filter }),
      paymentRepo.count(filter),
    ]);
    return { payments, pagination: paginationFor(page, limit, total) };
  },
};
