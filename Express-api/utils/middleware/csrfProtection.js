import crypto from "node:crypto";
import { ApiError } from "../ErorrClassAPi.js";

export const assertCsrfRequest = (req) => {
  const cookieValue = req.cookies?.csrfToken;
  const headerValue = req.get("x-csrf-token");
  if (!cookieValue || !headerValue) throw new ApiError(403, "invalid CSRF token");
  const cookie = Buffer.from(cookieValue);
  const header = Buffer.from(headerValue);
  if (cookie.length !== header.length || !crypto.timingSafeEqual(cookie, header)) throw new ApiError(403, "invalid CSRF token");
};

export const csrfProtection = (req, res, next) => {
  try { assertCsrfRequest(req); next(); } catch (error) { next(error); }
};
