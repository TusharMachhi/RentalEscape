import { ApiError } from "../ErorrClassAPi.js";

export const roleAuth = (...role) => {
  return async (req, res, next) => {
    const assignedRoles = new Set([
      ...(Array.isArray(req?.user?.roles) ? req.user.roles : []),
      req?.user?.role,
    ].filter(Boolean));
    if (!role.some((permission) => assignedRoles.has(permission))) {
      throw new ApiError(403, "you are not allow to access");
    }
    next();
  };
};
