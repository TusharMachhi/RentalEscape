import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      index: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true,
    },
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: { type: String, trim: true, maxlength: 120, default: "" },
    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 2000,
    },
    visibility: {
      type: String,
      enum: ["visible", "hidden"],
      default: "visible",
      index: true,
    },
    hostResponse: {
      message: { type: String, trim: true, maxlength: 1000 },
      respondedAt: { type: Date, default: null },
    },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    moderatedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

reviewSchema.index({ booking: 1, guest: 1 }, { unique: true });
reviewSchema.index({ property: 1, visibility: 1, createdAt: -1 });
reviewSchema.index({ visibility: 1, createdAt: -1, property: 1 });

const Review = mongoose.model("Review", reviewSchema);

export default Review;
