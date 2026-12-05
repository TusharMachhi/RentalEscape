import crypto from "node:crypto";

const sameSite =
  process.env.COOKIE_SAME_SITE ||
  (process.env.NODE_ENV === "production" ? "none" : "lax");
const cookieDomain = process.env.COOKIE_DOMAIN || undefined;
const production = process.env.NODE_ENV === "production";
const legacyCookieNames = {
  access: "accessToken",
  refresh: "refreshToken",
  csrf: "csrfToken",
};
export const getAuthCookieNames = (req) => {
  const client = req?.get?.("x-client-app");
  if (!["admin", "host", "user"].includes(client)) return legacyCookieNames;
  const prefix = `${client[0].toUpperCase()}${client.slice(1)}`;
  return {
    access: `${prefix}AccessToken`,
    refresh: `${prefix}RefreshToken`,
    csrf: `${prefix}CsrfToken`,
  };
};

export const authCookieOptions = (httpOnly = true) => ({
  httpOnly,
  secure: production || sameSite === "none",
  sameSite,
  path: "/",
  ...(cookieDomain ? { domain: cookieDomain } : {}),
});

export const setCsrfCookie = (res, req) => {
  res.cookie(
    getAuthCookieNames(req).csrf,
    crypto.randomBytes(24).toString("hex"),
    {
      ...authCookieOptions(false),
      maxAge: 30 * 24 * 60 * 60 * 1000,
    },
  );
};

export const setAuthCookies = (res, { accessToken, refreshToken }, req) => {
  const accessOptions = authCookieOptions(true);
  const names = getAuthCookieNames(req);
  res.cookie(names.access, accessToken, {
    ...accessOptions,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie(names.refresh, refreshToken, {
    ...accessOptions,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
  setCsrfCookie(res, req);
};

export const clearAuthCookies = (res, req) => {
  const names = getAuthCookieNames(req);
  for (const name of [names.access, names.refresh, names.csrf]) {
    res.clearCookie(name, authCookieOptions(name !== names.csrf));
  }
};
