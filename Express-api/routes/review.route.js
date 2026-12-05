import express from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { recordAdminActivity } from "../utils/middleware/adminActivity.js";
import { auth } from "../utils/middleware/auth.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import {
  createReviewSchema,
  hostResponseSchema,
  propertyReviewsSchema,
  eligibleReviewsSchema,
  bookingReviewSchema,
  updateReviewSchema,
  reviewIdSchema,
  reviewListSchema,
  hostReviewListSchema,
  adminReviewListSchema,
  reviewModerationSchema,
} from "../utils/validations/schemas/review/reviewSchema.js";
import {
  createReview,
  deleteReview,
  getEligibleBookings,
  getBookingReview,
  getPropertyRating,
  getAllReviews,
  getGuestReviews,
  getHostReviews,
  getPropertyReviews,
  moderateReview,
  respondToReview,
  updateReview,
} from "../controllers/review.controller.js";

const router = express.Router();

router.get(
  "/property/:propertyId",
  validateZod(propertyReviewsSchema),
  asyncHandler(getPropertyReviews),
);
router.get("/property/:propertyId/stats", validateZod(eligibleReviewsSchema), asyncHandler(getPropertyRating));
router.get("/eligible/:propertyId", auth, roleAuth("user", "host"), validateZod(eligibleReviewsSchema), asyncHandler(getEligibleBookings));
router.get("/booking/:bookingId", auth, roleAuth("user", "host"), validateZod(bookingReviewSchema), asyncHandler(getBookingReview));
router.post(
  "/",
  auth,
  roleAuth("user", "host"),
  validateZod(createReviewSchema),
  asyncHandler(createReview),
);
router.get(
  "/mine",
  auth,
  roleAuth("user", "host"),
  validateZod(reviewListSchema),
  asyncHandler(getGuestReviews),
);
router.patch("/:id", auth, roleAuth("user", "host"), validateZod(updateReviewSchema), asyncHandler(updateReview));
router.delete("/:id", auth, roleAuth("user", "host"), validateZod(reviewIdSchema), asyncHandler(deleteReview));
router.get(
  "/host",
  auth,
  roleAuth("host"),
  validateZod(hostReviewListSchema),
  asyncHandler(getHostReviews),
);
router.get(
  "/admin",
  auth,
  roleAuth("admin"),
  validateZod(adminReviewListSchema),
  asyncHandler(getAllReviews),
);
router.patch(
  "/:id/response",
  auth,
  roleAuth("host"),
  validateZod(hostResponseSchema),
  asyncHandler(respondToReview),
);
router.patch(
  "/:id/moderation",
  auth,
  roleAuth("admin"),
  validateZod(reviewModerationSchema),
  recordAdminActivity("reviews"),
  asyncHandler(moderateReview),
);

export default router;
