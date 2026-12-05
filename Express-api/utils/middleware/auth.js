import { userRepo } from "../../repositories/user.repo.js";
import { asyncHandler } from "../asyncHandler.js";
import { ApiError } from "../ErorrClassAPi.js";
import jwt from "jsonwebtoken";
import { assertCsrfRequest } from "./csrfProtection.js";
import { getAuthCookieNames, setCsrfCookie } from "../authCookies.js";
export const auth = asyncHandler(async (req, res, next) => {
  const cookieNames = getAuthCookieNames(req);
  const token = req.cookies?.[cookieNames.access];
  if (!token) {
    throw new ApiError(401, "invalid token");
  }
  let decoded;
  try { decoded = jwt.verify(token, process.env.ACCESSTOKEN_SECRET); }
  catch { throw new ApiError(401, "invalid or expired access token"); }

  const user = await userRepo.findById(decoded?.userId);

  if (!user) {
    throw new ApiError(404, "user not found");
  }
  if (!user.active) throw new ApiError(403, "account is disabled");
  if (decoded.role !== user.role) throw new ApiError(401, "session role is no longer valid");
  if ((decoded.sessionVersion || 0) !== (user.sessionVersion || 0)) throw new ApiError(401, "session has expired; sign in again");
  if (user.isPasswordChanged(decoded?.iat)) {
    throw new ApiError(401, "user recetly changed password");
  }

  if (["POST", "PATCH", "PUT", "DELETE"].includes(req.method)) assertCsrfRequest(req);
  else if (!req.cookies?.[cookieNames.csrf]) setCsrfCookie(res, req);

  // `roles` may contain secondary permissions, while `role` remains the
  // account's primary role. Keep both so an incomplete legacy roles array
  // cannot lock a valid user out of user/host routes.
  const roles = [...new Set([...(user.roles || []), user.role || "user"])];
  req.user = { ...decoded, role: user.role || decoded.role, roles };
  next();
});
