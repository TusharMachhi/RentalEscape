import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true,
    },

    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    checkIn: {
      type: Date,
      required: true,
    },

    checkOut: {
      type: Date,
      required: true,
    },

    guests: {
      adults: {
        type: Number,
        required: true,
        min: 1,
      },

      children: {
        type: Number,
        default: 0,
        min: 0,
      },

      infants: {
        type: Number,
        default: 0,
        min: 0,
      },

      pets: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    pricing: {
      pricePerNight: {
        type: Number,
        required: true,
      },

      nights: {
        type: Number,
        required: true,
      },

      subtotal: {
        type: Number,
        required: true,
      },

      cleaningFee: {
        type: Number,
        default: 0,
      },

      serviceFee: {
        type: Number,
        default: 0,
      },

      taxes: { type: Number, default: 0, min: 0 },

      discount: {
        type: Number,
        default: 0,
      },

      totalAmount: {
        type: Number,
        required: true,
      },

      currency: {
        type: String,
        default: "INR",
      },
    },

    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "cancelled",
        "completed",
        "rejected",
        "expired",
      ],
      default: "pending",
      index: true,
    },

    cancellationReason: {
      type: String,
      trim: true,
    },

    cancellationPolicy: {
      type: String,
      enum: ["flexible", "moderate", "strict"],
      default: "moderate",
    },

    holdExpiresAt: {
      type: Date,
      default: null,
      index: true,
    },

    razorpayOrderId: { type: String, trim: true, default: null, index: true },
    razorpayPaymentId: { type: String, trim: true, default: null },

    confirmedAt: {
      type: Date,
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

bookingSchema.index({
  property: 1,
  status: 1,
  holdExpiresAt: 1,
  checkIn: 1,
  checkOut: 1,
});

bookingSchema.pre("validate", function () {
  if (this.checkIn && this.checkOut && this.checkOut <= this.checkIn) {
    this.invalidate("checkOut", "Check-out must be after check-in");
  }
});

bookingSchema.index({
  guest: 1,
  createdAt: -1,
});
bookingSchema.index({ host: 1, createdAt: -1, status: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
