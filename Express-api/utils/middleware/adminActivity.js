import AdminActivity from "../../models/adminActivity.model.js";
import { logger } from "../../config/logger.js";

export const recordAdminActivity = (resource) => (req, res, next) => {
  res.once("finish", () => {
    if (res.statusCode < 200 || res.statusCode >= 300 || !req.user?.userId) return;
    const outcome = req.body?.status || (typeof req.body?.active === "boolean" ? (req.body.active ? "activated" : "deactivated") : req.body?.visibility || "");
    const verb = req.method === "POST" ? "created" : req.method === "DELETE" ? "deleted" : req.method === "PATCH" ? "updated" : req.method.toLowerCase();
    const action = `${resource} ${outcome || verb}`;
    AdminActivity.create({ admin: req.user.userId, action, resource, resourceId: req.params?.id || null, method: req.method })
      .catch((error) => logger.error("Failed to record admin activity", { message: error.message, resource }));
  });
  next();
};
