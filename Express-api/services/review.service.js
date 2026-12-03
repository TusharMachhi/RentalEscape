import mongoose from "mongoose";
import { ApiError } from "../utils/ErorrClassAPi.js";
import { bookingRepo } from "../repositories/booking.repo.js";
import { propertyRepo } from "../repositories/property.repo.js";
import { reviewRepo } from "../repositories/review.repo.js";

export const isBookingReviewable = (booking, guestId, now = new Date()) =>
  booking.guest.toString() === guestId &&
  booking.status === "completed" &&
  booking.checkOut <= now;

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
  const rating = await reviewRepo.getRatingSummary(propertyId);
  await propertyRepo.updateById(propertyId, { rating });
};

export const reviewService = {
  createReview: async (guestId, { bookingId, rating, comment }) => {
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

  getGuestReviews: async (guestId, { page, limit }) => {
    const [reviews, total] = await Promise.all([
      reviewRepo.findForGuest(guestId, { skip: (page - 1) * limit, limit }),
      reviewRepo.count({ guest: guestId }),
    ]);
    return pageResult(page, limit, total, reviews);
  },

  getHostReviews: async (hostId, { page, limit }) => {
    const properties = await propertyRepo.find({ host: hostId }, "_id");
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

  getAllReviews: async ({ page, limit }) => {
    const [reviews, total] = await Promise.all([
      reviewRepo.findAll({ skip: (page - 1) * limit, limit }),
      reviewRepo.count(),
    ]);
    return pageResult(page, limit, total, reviews);
  },
};
