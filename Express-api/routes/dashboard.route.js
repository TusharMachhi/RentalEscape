import express from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { auth } from "../utils/middleware/auth.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import {
  dashboardBookingsSchema,
  dashboardListSchema,
  dashboardRangeSchema,
  dashboardRevenueSchema,
  adminActivitySchema,
} from "../utils/validations/schemas/dashboardSchema.js";
import * as controller from "../controllers/dashboard.controller.js";

const admin = express.Router();
admin.use(auth, roleAuth("admin"));
admin.get(
  "/overview",
  validateZod(dashboardRangeSchema),
  asyncHandler(controller.adminOverview),
);
admin.get(
  "/revenue",
  validateZod(dashboardRevenueSchema),
  asyncHandler(controller.adminRevenue),
);
admin.get(
  "/bookings",
  validateZod(dashboardBookingsSchema),
  asyncHandler(controller.adminBookings),
);
admin.get(
  "/users",
  validateZod(dashboardRangeSchema),
  asyncHandler(controller.adminUsers),
);
admin.get("/properties", asyncHandler(controller.adminProperties));
admin.get("/activity", validateZod(adminActivitySchema), asyncHandler(controller.adminActivity));
admin.get(
  "/operations",
  validateZod(dashboardRangeSchema),
  asyncHandler(controller.adminOperations),
);

const host = express.Router();
host.use(auth, roleAuth("host"));
host.get(
  "/overview",
  validateZod(dashboardRangeSchema),
  asyncHandler(controller.hostOverview),
);
host.get(
  "/revenue",
  validateZod(dashboardRevenueSchema),
  asyncHandler(controller.hostRevenue),
);
host.get(
  "/bookings",
  validateZod(dashboardBookingsSchema),
  asyncHandler(controller.hostBookings),
);
host.get(
  "/properties",
  validateZod(dashboardListSchema),
  asyncHandler(controller.hostProperties),
);

export { admin as adminDashboardRoute, host as hostDashboardRoute };
