import express from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { auth } from "../utils/middleware/auth.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import { forgotPasswordSchema, resetPasswordSchema, changePasswordSchema } from "../utils/validations/schemas/authSchema.js";
import { passwordRecoveryRateLimit } from "../utils/rateLimiters.js";
import { forgotPassword, resetPassword, changePassword, logoutAllSessions } from "../controllers/auth.controller.js";

const router = express.Router();
router.post("/forgot-password", passwordRecoveryRateLimit, validateZod(forgotPasswordSchema), asyncHandler(forgotPassword));
router.post("/reset-password", passwordRecoveryRateLimit, validateZod(resetPasswordSchema), asyncHandler(resetPassword));
router.patch("/change-password", auth, validateZod(changePasswordSchema), asyncHandler(changePassword));
router.post("/logout-all", auth, asyncHandler(logoutAllSessions));
export default router;
