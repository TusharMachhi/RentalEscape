import test from "node:test";
import assert from "node:assert/strict";
import { isBookingReviewable } from "../services/review.service.js";
import { reviewService } from "../services/review.service.js";
import { bookingRepo } from "../repositories/booking.repo.js";
import { propertyRepo } from "../repositories/property.repo.js";
import { reviewRepo } from "../repositories/review.repo.js";
import { createReviewSchema, updateReviewSchema } from "../utils/validations/schemas/review/reviewSchema.js";

test("only the guest's completed booking after checkout is reviewable", () => {
  const now = new Date("2030-01-10T00:00:00.000Z");
  const booking = {
    guest: "guest-1",
    property: "property-1",
    status: "completed",
    checkOut: new Date("2030-01-09T00:00:00.000Z"),
  };
  assert.equal(isBookingReviewable(booking, "guest-1", now, "property-1"), true);
  assert.equal(isBookingReviewable(booking, "guest-2", now, "property-1"), false);
  assert.equal(isBookingReviewable(booking, "guest-1", now, "property-2"), false);
  assert.equal(isBookingReviewable({ ...booking, status: "confirmed" }, "guest-1", now), false);
  assert.equal(isBookingReviewable({ ...booking, checkOut: new Date("2030-01-11T00:00:00.000Z") }, "guest-1", now), false);
});

test("review schemas require valid stars and nonempty descriptions", () => {
  const base = { params: {}, query: {}, body: { bookingId: "507f1f77bcf86cd799439011", rating: 5, comment: "Wonderful stay" } };
  assert.equal(createReviewSchema.safeParse(base).success, true);
  assert.equal(createReviewSchema.safeParse({ ...base, body: { ...base.body, rating: 6 } }).success, false);
  assert.equal(createReviewSchema.safeParse({ ...base, body: { ...base.body, comment: "no" } }).success, false);
  assert.equal(updateReviewSchema.safeParse({ ...base, body: { rating: 5, comment: "Wonderful stay" }, params: { id: "507f1f77bcf86cd799439011" } }).success, true);
});

test("eligible guests can create a review and refresh the property's stored rating", async () => {
  const originals = {
    booking: bookingRepo.findById,
    duplicate: reviewRepo.findByBookingAndGuest,
    create: reviewRepo.create,
    summary: reviewRepo.getRatingSummary,
    updateProperty: propertyRepo.updateById,
  };
  const booking = { _id: "booking-1", guest: { toString: () => "guest-1" }, property: "property-1", status: "completed", checkOut: new Date("2020-01-09") };
  let storedRating;
  try {
    bookingRepo.findById = async () => booking;
    reviewRepo.findByBookingAndGuest = async () => null;
    reviewRepo.create = async (review) => ({ _id: "review-1", ...review });
    reviewRepo.getRatingSummary = async () => ({ average: 4.5, count: 2, breakdown: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 } });
    propertyRepo.updateById = async (_id, update) => { storedRating = update.rating; };
    const created = await reviewService.createReview("guest-1", { bookingId: "booking-1", rating: 5, title: "Lovely", comment: "Wonderful stay" });
    assert.equal(created.title, "Lovely");
    assert.deepEqual(storedRating, { average: 4.5, count: 2 });
  } finally {
    bookingRepo.findById = originals.booking;
    reviewRepo.findByBookingAndGuest = originals.duplicate;
    reviewRepo.create = originals.create;
    reviewRepo.getRatingSummary = originals.summary;
    propertyRepo.updateById = originals.updateProperty;
  }
});

test("a booking cannot receive a duplicate review", async () => {
  const originalFindBooking = bookingRepo.findById;
  const originalFindReview = reviewRepo.findByBookingAndGuest;
  try {
    bookingRepo.findById = async () => ({ _id: "booking-1", guest: { toString: () => "guest-1" }, status: "completed", checkOut: new Date("2020-01-01"), property: "property-1" });
    reviewRepo.findByBookingAndGuest = async () => ({ _id: "existing-review" });
    await assert.rejects(reviewService.createReview("guest-1", { bookingId: "booking-1", rating: 4, comment: "Nice stay" }), { statusCode: 409 });
  } finally {
    bookingRepo.findById = originalFindBooking;
    reviewRepo.findByBookingAndGuest = originalFindReview;
  }
});

test("booking review status only exposes the authenticated guest's eligible completed stay", async () => {
  const originalFindBooking = bookingRepo.findById;
  const originalFindReview = reviewRepo.findByBookingAndGuest;
  try {
    bookingRepo.findById = async () => ({ _id: "booking-1", guest: { toString: () => "guest-1" }, property: "property-1", status: "completed", checkOut: new Date("2020-01-01") });
    reviewRepo.findByBookingAndGuest = async () => ({ _id: "review-1", rating: 5, comment: "Wonderful stay" });
    const state = await reviewService.getBookingReview("guest-1", "booking-1");
    assert.equal(state.eligible, true);
    assert.equal(state.review._id, "review-1");
    await assert.rejects(reviewService.getBookingReview("guest-other", "booking-1"), { statusCode: 404 });
    bookingRepo.findById = async () => ({ _id: "booking-2", guest: { toString: () => "guest-1" }, property: "property-1", status: "completed", checkOut: new Date("2999-01-01") });
    assert.deepEqual(await reviewService.getBookingReview("guest-1", "booking-2"), { eligible: false, review: null });
  } finally {
    bookingRepo.findById = originalFindBooking;
    reviewRepo.findByBookingAndGuest = originalFindReview;
  }
});

test("only the review owner can edit or delete a review", async () => {
  const originals = { find: reviewRepo.findById, update: reviewRepo.updateById, remove: reviewRepo.deleteById };
  try {
    reviewRepo.findById = async () => ({ guest: { toString: () => "guest-owner" }, property: "property-1" });
    reviewRepo.updateById = async () => assert.fail("unauthorized edit must not update the review");
    reviewRepo.deleteById = async () => assert.fail("unauthorized delete must not delete the review");
    await assert.rejects(reviewService.updateReview("review-1", "guest-other", { rating: 1, comment: "Bad stay" }), { statusCode: 403 });
    await assert.rejects(reviewService.deleteReview("review-1", "guest-other"), { statusCode: 403 });
  } finally {
    reviewRepo.findById = originals.find;
    reviewRepo.updateById = originals.update;
    reviewRepo.deleteById = originals.remove;
  }
});

test("editing and deleting an owned review recalculate property rating", async () => {
  const originals = {
    find: reviewRepo.findById,
    update: reviewRepo.updateById,
    remove: reviewRepo.deleteById,
    summary: reviewRepo.getRatingSummary,
    updateProperty: propertyRepo.updateById,
  };
  const propertyUpdates = [];
  try {
    reviewRepo.findById = async () => ({ guest: { toString: () => "guest-1" }, property: "property-1" });
    reviewRepo.updateById = async (_id, fields) => ({ ...fields });
    reviewRepo.deleteById = async () => ({ acknowledged: true });
    reviewRepo.getRatingSummary = async () => ({ average: 4, count: 1, breakdown: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 0 } });
    propertyRepo.updateById = async (_id, update) => propertyUpdates.push(update.rating);
    const changed = await reviewService.updateReview("review-1", "guest-1", { rating: 4, title: "Updated", comment: "Still a nice stay" });
    assert.equal(changed.rating, 4);
    await reviewService.deleteReview("review-1", "guest-1");
    assert.deepEqual(propertyUpdates, [{ average: 4, count: 1 }, { average: 4, count: 1 }]);
  } finally {
    reviewRepo.findById = originals.find;
    reviewRepo.updateById = originals.update;
    reviewRepo.deleteById = originals.remove;
    reviewRepo.getRatingSummary = originals.summary;
    propertyRepo.updateById = originals.updateProperty;
  }
});
