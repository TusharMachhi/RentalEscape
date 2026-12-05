import mongoose from "mongoose";
import { ApiError } from "../utils/ErorrClassAPi.js";
import { bookingRepo } from "../repositories/booking.repo.js";
import { propertyRepo } from "../repositories/property.repo.js";
import { reviewRepo } from "../repositories/review.repo.js";
import User from "../models/user.model.js";
import Property from "../models/property.model.js";

export const isBookingReviewable = (booking, guestId, now = new Date(), propertyId) =>
  booking.guest.toString() === guestId &&
  booking.status === "completed" &&
  booking.checkOut <= now &&
  (!propertyId || booking.property.toString() === propertyId);

const pageResult = (page, limit, total, reviews) => ({
  reviews,
  pagination: {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page * limit < total,
    hasPrevPage: page > 1,
  },
});

const updatePropertyRating = async (propertyId) => {
  const { average, count } = await reviewRepo.getRatingSummary(propertyId);
  await propertyRepo.updateById(propertyId, { rating: { average, count } });
};

export const reviewService = {
  createReview: async (guestId, { bookingId, rating, title = "", comment }) => {
    const booking = await bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Booking not found");
    if (booking.guest.toString() !== guestId) {
      throw new ApiError(403, "You can only review your own booking");
    }
    if (!isBookingReviewable(booking, guestId)) {
      throw new ApiError(409, "A review is available after a completed stay");
    }
    if (await reviewRepo.findByBookingAndGuest(bookingId, guestId)) {
      throw new ApiError(409, "This booking already has a review");
    }

    let review;
    try {
      review = await reviewRepo.create({
        booking: booking._id,
        property: booking.property,
        guest: guestId,
        rating,
        title,
        comment,
      });
    } catch (error) {
      if (error.code === 11000) {
        throw new ApiError(409, "This booking already has a review");
      }
      throw error;
    }

    await updatePropertyRating(booking.property);
    return review;
  },

  getEligibleBookings: async (guestId, propertyId) => {
    if (!(await propertyRepo.findById(propertyId, "_id"))) throw new ApiError(404, "Property not found");
    const bookings = await bookingRepo.findReviewableForGuest(propertyId, guestId);
    const reviewed = await reviewRepo.findBookingIds(guestId, bookings.map(({ _id }) => _id));
    const reviewedIds = new Set(reviewed.map((id) => id.toString()));
    return bookings.filter(({ _id }) => !reviewedIds.has(_id.toString()));
  },

  getBookingReview: async (guestId, bookingId) => {
    const booking = await bookingRepo.findById(bookingId);
    if (!booking || booking.guest.toString() !== guestId) throw new ApiError(404, "Booking not found");
    const eligible = isBookingReviewable(booking, guestId);
    const review = eligible ? await reviewRepo.findByBookingAndGuest(bookingId, guestId) : null;
    return { eligible, review };
  },

  updateReview: async (reviewId, guestId, changes) => {
    const review = await reviewRepo.findById(reviewId);
    if (!review) throw new ApiError(404, "Review not found");
    if (review.guest.toString() !== guestId) throw new ApiError(403, "You can only edit your own review");
    const updated = await reviewRepo.updateById(reviewId, changes);
    await updatePropertyRating(review.property);
    return updated;
  },

  deleteReview: async (reviewId, guestId) => {
    const review = await reviewRepo.findById(reviewId);
    if (!review) throw new ApiError(404, "Review not found");
    if (review.guest.toString() !== guestId) throw new ApiError(403, "You can only delete your own review");
    await reviewRepo.deleteById(reviewId);
    await updatePropertyRating(review.property);
    return { id: reviewId };
  },

  getPropertyReviews: async (propertyId, { page, limit }) => {
    if (!(await propertyRepo.findById(propertyId, "_id"))) {
      throw new ApiError(404, "Property not found");
    }
    const filter = { property: propertyId, visibility: "visible" };
    const [reviews, total] = await Promise.all([
      reviewRepo.findVisibleForProperty(propertyId, {
        skip: (page - 1) * limit,
        limit,
      }),
      reviewRepo.count(filter),
    ]);
    return pageResult(page, limit, total, reviews);
  },

  getPropertyRating: async (propertyId) => {
    if (!(await propertyRepo.findById(propertyId, "_id"))) throw new ApiError(404, "Property not found");
    return reviewRepo.getRatingSummary(propertyId);
  },

  getGuestReviews: async (guestId, { page, limit }) => {
    const [reviews, total] = await Promise.all([
      reviewRepo.findForGuest(guestId, { skip: (page - 1) * limit, limit }),
      reviewRepo.count({ guest: guestId }),
    ]);
    return pageResult(page, limit, total, reviews);
  },

  getHostReviews: async (hostId, { page, limit, propertyId }) => {
    const properties = propertyId
      ? [await propertyRepo.findOneForHost(propertyId, hostId)].filter(Boolean)
      : await propertyRepo.find({ host: hostId }, "_id");
    if (propertyId && !properties.length) throw new ApiError(404, "Property not found");
    const propertyIds = properties.map(({ _id }) => _id);
    const filter = { property: { $in: propertyIds } };
    const [reviews, total] = await Promise.all([
      reviewRepo.findForHost(propertyIds, {
        skip: (page - 1) * limit,
        limit,
      }),
      reviewRepo.count(filter),
    ]);
    return pageResult(page, limit, total, reviews);
  },

  respondToReview: async (reviewId, hostId, message) => {
    const review = await reviewRepo.findById(reviewId);
    if (!review) throw new ApiError(404, "Review not found");
    const property = await propertyRepo.findById(review.property, "host");
    if (!property || property.host.toString() !== hostId) {
      throw new ApiError(403, "You cannot respond to this review");
    }
    if (review.visibility !== "visible") {
      throw new ApiError(409, "A hidden review cannot receive a response");
    }
    const updated = await reviewRepo.updateById(reviewId, {
      hostResponse: { message, respondedAt: new Date() },
    });
    return updated;
  },

  moderateReview: async (reviewId, adminId, visibility) => {
    const review = await reviewRepo.findById(reviewId);
    if (!review) throw new ApiError(404, "Review not found");
    const updated = await reviewRepo.updateById(reviewId, {
      visibility,
      moderatedBy: new mongoose.Types.ObjectId(adminId),
      moderatedAt: new Date(),
    });
    await updatePropertyRating(review.property);
    return updated;
  },

  getAllReviews: async ({ page, limit, search, visibility, rating }) => {
    const filter = {};
    if (visibility) filter.visibility = visibility;
    if (rating) filter.rating = rating;
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const [users, properties] = await Promise.all([
        User.find({ $or: ["userName", "email"].map((field) => ({ [field]: { $regex: escaped, $options: "i" } })) }).select("_id").limit(500).lean(),
        Property.find({ title: { $regex: escaped, $options: "i" } }).select("_id").limit(500).lean(),
      ]);
      filter.$or = [
        { comment: { $regex: escaped, $options: "i" } },
        { guest: { $in: users.map((item) => item._id) } },
        { property: { $in: properties.map((item) => item._id) } },
      ];
    }
    const [reviews, total] = await Promise.all([
      reviewRepo.findAll({ skip: (page - 1) * limit, limit, filter }),
      reviewRepo.count(filter),
    ]);
    return pageResult(page, limit, total, reviews);
  },
};
