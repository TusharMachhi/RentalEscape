import express from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadfile, cleanupUploadedFiles, verifyUploadedImages } from "../utils/middleware/multer.js";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategory,
  updateCategory,
  getAllAdminCategories,
} from "../controllers/category.controller.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../utils/validations/schemas/category/categorySchema.js";
import { auth } from "../utils/middleware/auth.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";
import { recordAdminActivity } from "../utils/middleware/adminActivity.js";

const router = express.Router();

router
  .route("/create-category")
  .post(
    auth,
    roleAuth("admin"),
    uploadfile.single("image"),
    cleanupUploadedFiles,
    verifyUploadedImages,
    validateZod(createCategorySchema),
    recordAdminActivity("categories"),
    asyncHandler(createCategory),
  );

router.route("/getall-catergories").get(asyncHandler(getAllCategories));
router.route("/admin").get(auth, roleAuth("admin"), asyncHandler(getAllAdminCategories));
router.route("/get-category/:id").get(asyncHandler(getCategory));
router
  .route("/delete-category/:id")
  .delete(auth, roleAuth("admin"), recordAdminActivity("categories"), asyncHandler(deleteCategory));
router
  .route("/update-category/:id")
  .patch(
    auth,
    roleAuth("admin"),
    uploadfile.single("image"),
    cleanupUploadedFiles,
    verifyUploadedImages,
    validateZod(updateCategorySchema),
    recordAdminActivity("categories"),
    asyncHandler(updateCategory),
  );

export default router;
