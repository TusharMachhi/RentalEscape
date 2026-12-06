import { ApiError } from "../utils/ErorrClassAPi.js";
import { logger } from "../config/logger.js";
import { userRepo } from "../repositories/user.repo.js";
import { emailService } from "./email.service.js";
import {
  createOpaqueToken,
  hashAuthToken,
  safeTokenHashEqual,
} from "../utils/authTokens.js";
import { passwordResetTemplate } from "../templates/emails/password-reset.template.js";
import { passwordChangedTemplate } from "../templates/emails/password-changed.template.js";
import { emailVerificationTemplate } from "../templates/emails/email-verification.template.js";

const TOKEN_TTL_MS = 15 * 60 * 1000;
const frontends = {
  user: process.env.USER_FRONTEND_URL || "http://localhost:3000",
  host: process.env.HOST_FRONTEND_URL || "http://localhost:5174",
  admin: process.env.ADMIN_FRONTEND_URL || "http://localhost:5173",
};
const accountUrl = (role, path, params) => {
  const url = new URL(path, frontends[role] || frontends.user);
  for (const [key, value] of Object.entries(params))
    url.searchParams.set(key, value);
  return url.toString();
};
const notifySafely = async (email, template, purpose) => {
  try {
    await emailService.sendEmail({ to: email, ...template });
  } catch (error) {
    logger.warn("Account email could not be sent", {
      purpose,
      code: error.code,
    });
  }
};

export const authService = {
  requestPasswordReset: async (email) => {
    const user = await userRepo.findByEmail(email);
    if (!user || !user.active) return;
    const token = createOpaqueToken();
    await userRepo.setPasswordReset(
      user._id,
      hashAuthToken(token),
      new Date(Date.now() + TOKEN_TTL_MS),
    );
    const resetUrl = accountUrl(user.role, "/reset-password", {
      email: user.email,
      token,
    });
    await notifySafely(
      user.email,
      passwordResetTemplate({ name: user.userName, resetUrl }),
      "password-reset",
    );
  },

  resetPassword: async ({ email, token, newPassword }) => {
    const user = await userRepo.consumeResetToken(
      email,
      hashAuthToken(token),
      new Date(),
    );
    if (!user) throw new ApiError(400, "Reset link is invalid or expired");
    user.password = newPassword;
    user.passwordChangedAt = new Date();
    user.sessionVersion = (user.sessionVersion || 0) + 1;
    user.refreshToken = null;
    user.refreshTokenHash = null;
    await user.save();
    await notifySafely(
      user.email,
      passwordChangedTemplate({ name: user.userName }),
      "password-changed",
    );
  },

  changePassword: async (userId, { currentPassword, newPassword }) => {
    const user = await userRepo.findById(userId, "+password +refreshTokenHash");
    if (!user || !user.active) throw new ApiError(404, "Account not found");
    if (!(await user.isCorrectPassword(currentPassword)))
      throw new ApiError(401, "Current password is incorrect");
    if (await user.isCorrectPassword(newPassword))
      throw new ApiError(
        400,
        "Choose a password you have not used for this account",
      );
    user.password = newPassword;
    user.passwordChangedAt = new Date();
    user.sessionVersion = (user.sessionVersion || 0) + 1;
    user.refreshToken = null;
    user.refreshTokenHash = null;
    await user.save();
    await notifySafely(
      user.email,
      passwordChangedTemplate({ name: user.userName }),
      "password-changed",
    );
  },

  requestEmailChange: async (userId, { email, password }) => {
    const user = await userRepo.findById(userId, "+password");
    if (!user || !user.active) throw new ApiError(404, "Account not found");
    if (!(await user.isCorrectPassword(password)))
      throw new ApiError(401, "Password is incorrect");
    if (email === user.email)
      throw new ApiError(400, "That is already your account email");
    const existing = await userRepo.findByEmail(email);
    if (existing)
      throw new ApiError(
        409,
        "That email is already associated with an account",
      );
    const pendingOwner = await userRepo.findByPendingEmail(email);
    if (pendingOwner && pendingOwner._id.toString() !== userId)
      throw new ApiError(409, "That email is already pending verification");
    const token = createOpaqueToken();
    await userRepo.setEmailVerification(
      userId,
      email,
      user.email,
      hashAuthToken(token),
      new Date(Date.now() + TOKEN_TTL_MS),
    );
    const verificationUrl = accountUrl(user.role, "/verify-email", {
      email,
      token,
    });
    await emailService.sendEmail({
      to: email,
      ...emailVerificationTemplate({ name: user.userName, verificationUrl }),
    });
  },

  verifyEmailChange: async ({ email, token }) => {
    const pending = await userRepo.findByPendingEmail(email);
    if (
      !pending ||
      !safeTokenHashEqual(token, pending.emailVerificationTokenHash)
    )
      throw new ApiError(400, "Verification link is invalid or expired");
    const oldEmail = pending.emailChangeFrom || pending.email;
    let user;
    try {
      user = await userRepo.consumeEmailVerificationToken(
        email,
        hashAuthToken(token),
        new Date(),
      );
    } catch (error) {
      if (error.code === 11000)
        throw new ApiError(
          409,
          "That email is already associated with an account",
        );
      throw error;
    }
    if (!user)
      throw new ApiError(400, "Verification link is invalid or expired");
    await userRepo.invalidateRefreshToken(user._id);
    await userRepo.saveEmailChange(user._id, { emailChangeFrom: null });
    await notifySafely(
      oldEmail,
      {
        subject: "Your EscapeRental email was changed",
        html: `<p>The email on your EscapeRental account was changed to ${user.email}. If this wasn't you, contact support.</p>`,
      },
      "email-changed",
    );
  },
};
