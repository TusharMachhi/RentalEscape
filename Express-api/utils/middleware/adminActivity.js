import { adminActivityService } from "../../services/adminActivity.service.js";
import { logger } from "../../config/logger.js";

export const recordAdminActivity = (resource) => (req, res, next) => {
  res.once("finish", () => {
    if (res.statusCode < 200 || res.statusCode >= 300 || !req.user?.userId) return;
    adminActivityService.record({ admin: req.user.userId, resource, resourceId: req.params?.id || null, method: req.method, body: req.body })
      .catch((error) => logger.error("Failed to record admin activity", { message: error.message, resource }));
  });
  next();
};
