import crypto from "node:crypto";

const sameSite = process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === "production" ? "none" : "lax");
const cookieDomain = process.env.COOKIE_DOMAIN || undefined;
const production = process.env.NODE_ENV === "production";

export const authCookieOptions = (httpOnly = true) => ({
  httpOnly,
  secure: production || sameSite === "none",
  sameSite,
  path: "/",
  ...(cookieDomain ? { domain: cookieDomain } : {}),
});

export const setCsrfCookie = (res) => {
  res.cookie("csrfToken", crypto.randomBytes(24).toString("hex"), {
    ...authCookieOptions(false),
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

export const setAuthCookies = (res, { accessToken, refreshToken }) => {
  const accessOptions = authCookieOptions(true);
  res.cookie("accessToken", accessToken, { ...accessOptions, maxAge: 15 * 60 * 1000 });
  res.cookie("refreshToken", refreshToken, { ...accessOptions, maxAge: 30 * 24 * 60 * 60 * 1000 });
  setCsrfCookie(res);
};

export const clearAuthCookies = (res) => {
  for (const name of ["accessToken", "refreshToken", "csrfToken"]) {
    res.clearCookie(name, authCookieOptions(name !== "csrfToken"));
  }
};
