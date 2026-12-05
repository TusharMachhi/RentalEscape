import crypto from "node:crypto";

export const hashAuthToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");
export const safeTokenHashEqual = (token, expectedHash) => {
  if (!token || !expectedHash) return false;
  const actual = Buffer.from(hashAuthToken(token), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return (
    actual.length === expected.length &&
    crypto.timingSafeEqual(actual, expected)
  );
};
export const createOpaqueToken = () => crypto.randomBytes(32).toString("hex");
