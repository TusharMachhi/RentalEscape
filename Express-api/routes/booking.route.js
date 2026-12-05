import express from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { auth } from "../utils/middleware/auth.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import {
  bookingIdSchema,
  bookingListSchema,
  hostBookingListSchema,
  adminBookingListSchema,
  createBookingSchema,
  updateBookingStatusSchema,
} from "../utils/validations/schemas/booking/bookingSchema.js";
import {
  cancelBooking,
  createBooking,
  getBooking,
  getAdminBookings,
  getHostBookings,
  getMyBookings,
  updateHostBooking,
} from "../controllers/booking.controller.js";

const router = express.Router();

router.post(
  "/",
  auth,
  roleAuth("user", "host"),
  validateZod(createBookingSchema),
  asyncHandler(createBooking),
);
router.get(
  "/admin",
  auth,
  roleAuth("admin"),
  validateZod(adminBookingListSchema),
  asyncHandler(getAdminBookings),
);
router.get(
  "/mine",
  auth,
  roleAuth("user", "host"),
  validateZod(bookingListSchema),
  asyncHandler(getMyBookings),
);
router.get(
  "/host",
  auth,
  roleAuth("host"),
  validateZod(hostBookingListSchema),
  asyncHandler(getHostBookings),
);
router.get(
  "/:id",
  auth,
  validateZod(bookingIdSchema),
  asyncHandler(getBooking),
);
router.patch(
  "/:id/cancel",
  auth,
  roleAuth("user", "host"),
  validateZod(bookingIdSchema),
  asyncHandler(cancelBooking),
);
router.patch(
  "/:id/host-status",
  auth,
  roleAuth("host"),
  validateZod(updateBookingStatusSchema),
  asyncHandler(updateHostBooking),
);

export default router;
