import express from "express";
import { auth } from "../utils/middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import { uploadfile, cleanupUploadedFiles, verifyUploadedImages } from "../utils/middleware/multer.js";
import { updateProfileSchema, changeEmailSchema, verifyEmailSchema } from "../utils/validations/schemas/user/profileSchema.js";
import { passwordRecoveryRateLimit } from "../utils/rateLimiters.js";
import { getMyProfile, updateMyProfile, uploadMyAvatar, removeMyAvatar, requestEmailChange, verifyEmailChange } from "../controllers/profile.controller.js";

const router = express.Router();
router.get("/me", auth, asyncHandler(getMyProfile));
router.patch("/me", auth, validateZod(updateProfileSchema), asyncHandler(updateMyProfile));
router.patch("/me/avatar", auth, uploadfile.single("avatar"), cleanupUploadedFiles, verifyUploadedImages, asyncHandler(uploadMyAvatar));
router.delete("/me/avatar", auth, asyncHandler(removeMyAvatar));
router.patch("/me/email", auth, validateZod(changeEmailSchema), asyncHandler(requestEmailChange));
router.post("/verify-email", passwordRecoveryRateLimit, validateZod(verifyEmailSchema), asyncHandler(verifyEmailChange));
export default router;
