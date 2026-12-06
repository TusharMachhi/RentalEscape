import express from "express";
import userRoute from "./routes/user.route.js";
import categoryRoute from "./routes/category.route.js";
import propertyRoute from "./routes/property.route.js";
import bookingRoute from "./routes/booking.route.js";
import reviewRoute from "./routes/review.route.js";
import paymentRoute from "./routes/payment.route.js";
import favoriteRoute from "./routes/favorite.route.js";
import {
  adminDashboardRoute,
  hostDashboardRoute,
} from "./routes/dashboard.route.js";
import authRoute from "./routes/auth.route.js";
import profileRoute from "./routes/profile.route.js";
import { configureCors } from "./config/corsConfig.js";
import { apiVersioning } from "./utils/middleware/apiVersioning.js";
import { ApiError } from "./utils/ErorrClassAPi.js";
import { globalErrorHandler } from "./utils/globalErorrHandler.js";

import cookieParser from "cookie-parser";

const app = express();
app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));
app.use(configureCors());
app.use(
  express.json({
    verify: (req, res, buffer) => {
      if (req.originalUrl === "/api/v1/payments/webhook") {
        req.rawBody = Buffer.from(buffer);
      }
    },
  }),
);
app.set("query parser", "extended");
app.use(cookieParser());
app.use(apiVersioning("v1"));

app.use("/api/v1/users", userRoute);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/profile", profileRoute);
app.use("/api/v1/category", categoryRoute);
app.use("/api/v1/property", propertyRoute);
app.use("/api/v1/bookings", bookingRoute);
app.use("/api/v1/reviews", reviewRoute);
app.use("/api/v1/payments", paymentRoute);
app.use("/api/v1/favorites", favoriteRoute);
app.use("/api/v1/admin/dashboard", adminDashboardRoute);
app.use("/api/v1/host/dashboard", hostDashboardRoute);
app.all("/{*splat}", (req, res, next) => {
  next(new ApiError(404, `${req.originalUrl} not found`));
});
app.use(globalErrorHandler);
export { app };
