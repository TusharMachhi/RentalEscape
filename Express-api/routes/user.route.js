import express from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import { auth } from "../utils/middleware/auth.js";
import {
  registerSchema,
  loginUserSchema,
  adminUserListSchema,
  adminUserIdSchema,
  adminUserUpdateSchema,
} from "../utils/validations/schemas/user/userSchema.js";
import {
  register,
  loginUser,
  uploadProfileImage,
  refresAceeshToken,
  getAllUser,
  logoutUser,
  getUserById,
  getCurrentUser,
  deleteUser,
  updateCurrentUser,
  getAdminUser,
  updateAdminUser,
} from "../controllers/user.controller.js";
import { uploadfile, cleanupUploadedFiles, verifyUploadedImages } from "../utils/middleware/multer.js";
import { updateProfileSchema } from "../utils/validations/schemas/user/profileSchema.js";
import { csrfProtection } from "../utils/middleware/csrfProtection.js";
import { loginRateLimit } from "../utils/rateLimiters.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";
import { recordAdminActivity } from "../utils/middleware/adminActivity.js";

const router = express.Router();

router
  .route("/create-user")
  .post(validateZod(registerSchema), asyncHandler(register));

router
  .route("/login-user")
  .post(loginRateLimit, validateZod(loginUserSchema), asyncHandler(loginUser));

router.route("/logout-user").post(auth, asyncHandler(logoutUser));

router.route("/refresh-accesstoken").post(csrfProtection, asyncHandler(refresAceeshToken));

router.route("/getall-users").get(auth, roleAuth("admin"), validateZod(adminUserListSchema), asyncHandler(getAllUser));
router.route("/admin/:id").get(auth, roleAuth("admin"), validateZod(adminUserIdSchema), asyncHandler(getAdminUser));
router.route("/admin/:id").patch(auth, roleAuth("admin"), validateZod(adminUserUpdateSchema), recordAdminActivity("users"), asyncHandler(updateAdminUser));
router.route("/me").get(auth, asyncHandler(getCurrentUser));
router.route("/me").patch(auth, validateZod(updateProfileSchema), asyncHandler(updateCurrentUser));
router.route("/get-user/:id").get(auth, roleAuth("admin"), asyncHandler(getUserById));
router.route("/delete-user").delete(auth, asyncHandler(deleteUser));

router
  .route("/upload-profile")
  .patch(auth, uploadfile.single("profile"), cleanupUploadedFiles, verifyUploadedImages, asyncHandler(uploadProfileImage));

export default router;
