import express from "express";
import { auth } from "../utils/middleware/auth.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";
import { uploadfile, cleanupUploadedFiles, verifyUploadedImages } from "../utils/middleware/multer.js";
import {
  createProperty,
  createHostApplication,
  getMyHostApplication,
  getHostApplications,
  getPropertyAvailability,
} from "../controllers/property.controller.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import {
  createPropertySchema,
  propertyAvailabilitySchema,
  adminPropertyListSchema,
  propertyModerationSchema,
  adminListingStatusSchema,
  hostPropertyListSchema,
  hostApplicationsSchema,
  hostPropertyIdSchema,
  updatePropertySchema,
  availabilityUpdateSchema,
  hostListingStatusSchema,
  publicPropertySearchSchema,
} from "../utils/validations/schemas/property/propertySchema.js";
import { parseJsonFields } from "../utils/middleware/nestedBodyjsonParser.js";
import {
  getAllProperties,
  getPropertyById,
  getHostProperties,
  getAdminProperties,
  moderateProperty,
  updateAdminListingStatus,
  getRandomProperty,
  getHostProperty,
  getHostPropertyAvailability,
  updateHostProperty,
  deleteHostProperty,
  submitHostProperty,
  updateHostAvailability,
  setHostListingStatus,
} from "../controllers/property.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { recordAdminActivity } from "../utils/middleware/adminActivity.js";

const router = express.Router();

router.get("/host-application/me", auth, roleAuth("user", "host"), asyncHandler(getMyHostApplication));
router.post("/host-application", auth, roleAuth("user", "host"), uploadfile.fields([{ name: "thumbnail", maxCount: 1 }, { name: "images", maxCount: 10 }]), cleanupUploadedFiles, verifyUploadedImages, parseJsonFields(["location", "guests", "amenities", "pricing", "bookingRules", "houseRules"]), validateZod(createPropertySchema), asyncHandler(createHostApplication));
router.get("/admin/host-applications", auth, roleAuth("admin"), validateZod(hostApplicationsSchema), asyncHandler(getHostApplications));

router.get(
  "/host/mine",
  auth,
  roleAuth("host"),
  validateZod(hostPropertyListSchema),
  asyncHandler(getHostProperties),
);
router.get("/host/:id", auth, roleAuth("host"), validateZod(hostPropertyIdSchema), asyncHandler(getHostProperty));
router.get("/host/:id/availability", auth, roleAuth("host"), validateZod(propertyAvailabilitySchema), asyncHandler(getHostPropertyAvailability));
router.patch("/host/:id/submit", auth, roleAuth("host"), validateZod(hostPropertyIdSchema), asyncHandler(submitHostProperty));
router.patch("/host/:id/status", auth, roleAuth("host"), validateZod(hostListingStatusSchema), asyncHandler(setHostListingStatus));
router.patch("/host/:id/availability", auth, roleAuth("host"), validateZod(availabilityUpdateSchema), asyncHandler(updateHostAvailability));
router.patch("/host/:id", auth, roleAuth("host"), uploadfile.fields([{ name: "thumbnail", maxCount: 1 }, { name: "images", maxCount: 10 }, { name: "replacementImages", maxCount: 10 }]), cleanupUploadedFiles, verifyUploadedImages, parseJsonFields(["location", "guests", "amenities", "pricing", "bookingRules", "houseRules", "removeImages", "replaceImageIds"]), validateZod(updatePropertySchema), asyncHandler(updateHostProperty));
router.delete("/host/:id", auth, roleAuth("host"), validateZod(hostPropertyIdSchema), asyncHandler(deleteHostProperty));
router.get(
  "/admin/properties",
  auth,
  roleAuth("admin"),
  validateZod(adminPropertyListSchema),
  asyncHandler(getAdminProperties),
);
router.patch(
  "/:id/moderation",
  auth,
  roleAuth("admin"),
  validateZod(propertyModerationSchema),
  recordAdminActivity("properties"),
  asyncHandler(moderateProperty),
);
router.patch("/admin/:id/listing-status", auth, roleAuth("admin"), validateZod(adminListingStatusSchema), recordAdminActivity("properties"), asyncHandler(updateAdminListingStatus));

router.route("/create-property").post(
  auth,
  roleAuth("host"),
  uploadfile.fields([
    { name: "thumbnail", maxCount: 1 },
    { name: "images", maxCount: 10 },
  ]),
  cleanupUploadedFiles,
  verifyUploadedImages,
  parseJsonFields([
    "location",
    "guests",
    "amenities",
    "pricing",
    "bookingRules",
    "houseRules",
  ]),
  validateZod(createPropertySchema),
  asyncHandler(createProperty),
);

router.route("/getall-properties").get(validateZod(publicPropertySearchSchema), asyncHandler(getAllProperties));
router.route("/get-property/:id").get(asyncHandler(getPropertyById));
router
  .route("/get-property/:id/availability")
  .get(
    validateZod(propertyAvailabilitySchema),
    asyncHandler(getPropertyAvailability),
  );
router.route("/get-property-random").get(asyncHandler(getRandomProperty));

export default router;
