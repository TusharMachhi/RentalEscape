import User from "../models/user.model.js";
import { ApiError } from "../utils/ErorrClassAPi.js";
import { hashAuthToken } from "./authTokens.js";

export const genAccessAndRefreshToken = async (userId, role) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "user not found");
  }
  if (!user.active) throw new ApiError(403, "account is disabled");
  const current = await User.findByIdAndUpdate(
    userId,
    { $inc: { sessionVersion: 1 } },
    { new: true },
  );
  const sessionVersion = current.sessionVersion;
  const claims = {
    userId,
    role: current.role || role,
    roles: current.roles?.length ? current.roles : [current.role || role],
    sessionVersion,
  };
  const accessToken = user.generateAccessToken(claims);
  const refreshToken = user.generateRefreshToken(claims);
  const saved = await User.findOneAndUpdate(
    { _id: userId, sessionVersion },
    {
      $set: { refreshTokenHash: hashAuthToken(refreshToken) },
      $unset: { refreshToken: 1 },
    },
    { new: true },
  );
  if (!saved) throw new ApiError(409, "session changed; sign in again");
  return { accessToken, refreshToken };
};
