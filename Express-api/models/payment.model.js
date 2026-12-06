import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      index: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },

    provider: {
      type: String,
      enum: [
        "razorpay",
        "stripe",
      ],
      required: true,
    },

    providerOrderId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },

    providerPaymentId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },

    providerSignature: {
      type: String,
      trim: true,
      select: false,
    },

    status: {
      type: String,
      enum: [
        "created",
        "pending",
        "paid",
        "failed",
        "refunded",
        "partially_refunded",
      ],
      default: "created",
      index: true,
    },

    paidAt: {
      type: Date,
      default: null,
    },

    refundedAt: {
      type: Date,
      default: null,
    },

    providerRefundId: { type: String, trim: true, default: null },
    refundStatus: { type: String, trim: true, default: null },
    refundAmount: { type: Number, min: 0, default: 0 },
    refundRequestedAmount: { type: Number, min: 0, default: 0 },
    refundFailureReason: { type: String, trim: true, default: null },

    failureReason: {
      type: String,
      trim: true,
    },
    webhookEventIds: { type: [String], default: [], select: false },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({
  booking: 1,
  createdAt: -1,
});
paymentSchema.index({ status: 1, paidAt: -1, booking: 1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
