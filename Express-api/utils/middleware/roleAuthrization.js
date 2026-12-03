import { ApiError } from "../ErorrClassAPi.js";

export const roleAuth = (...role) => {
  return async (req, res, next) => {
    const assignedRoles = req?.user?.roles || [req?.user?.role];
    if (!role.some((permission) => assignedRoles.includes(permission))) {
      throw new ApiError(403, "you are not allow to access");
    }
    next();
  };
};
