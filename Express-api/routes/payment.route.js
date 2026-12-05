import express from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { auth } from "../utils/middleware/auth.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import {
  createPaymentOrderSchema,
  paymentListSchema,
  adminPaymentListSchema,
  verifyPaymentSchema,
} from "../utils/validations/schemas/payment/paymentSchema.js";
import {
  createPaymentOrder,
  getAllPayments,
  getMyPayments,
  paymentWebhook,
  verifyPayment,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/webhook", asyncHandler(paymentWebhook));
router.post(
  "/orders",
  auth,
  roleAuth("user", "host"),
  validateZod(createPaymentOrderSchema),
  asyncHandler(createPaymentOrder),
);
router.post(
  "/verify",
  auth,
  roleAuth("user", "host"),
  validateZod(verifyPaymentSchema),
  asyncHandler(verifyPayment),
);
router.get(
  "/mine",
  auth,
  roleAuth("user", "host"),
  validateZod(paymentListSchema),
  asyncHandler(getMyPayments),
);
router.get(
  "/admin",
  auth,
  roleAuth("admin"),
  validateZod(adminPaymentListSchema),
  asyncHandler(getAllPayments),
);

export default router;
