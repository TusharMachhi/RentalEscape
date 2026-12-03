import express from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { auth } from "../utils/middleware/auth.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import {
  createReviewSchema,
  hostResponseSchema,
  propertyReviewsSchema,
  reviewListSchema,
  reviewModerationSchema,
} from "../utils/validations/schemas/review/reviewSchema.js";
import {
  createReview,
  getAllReviews,
  getGuestReviews,
  getHostReviews,
  getPropertyReviews,
  moderateReview,
  respondToReview,
} from "../controllers/review.controller.js";

const router = express.Router();

router.get(
  "/property/:propertyId",
  validateZod(propertyReviewsSchema),
  asyncHandler(getPropertyReviews),
);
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
router.get(
  "/host",
  auth,
  roleAuth("host"),
  validateZod(reviewListSchema),
  asyncHandler(getHostReviews),
);
router.get(
  "/admin",
  auth,
  roleAuth("admin"),
  validateZod(reviewListSchema),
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
  asyncHandler(moderateReview),
);

export default router;
