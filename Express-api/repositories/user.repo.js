import { baseRepo } from "./base.repo.js";
import Model from "../models/user.model.js";

export const userRepo = {
  ...baseRepo(Model),

  findByEmail: (email, select = "") => Model.findOne({ email }).select(select),

  invalidateRefreshToken: (userId) =>
    Model.findByIdAndUpdate(
      userId,
      { $unset: { refreshToken: 1, refreshTokenHash: 1 }, $inc: { sessionVersion: 1 } },
      { returnDocument: "after", runValidators: true },
    ),
  incrementSessionVersion: (userId) => Model.findByIdAndUpdate(userId, { $inc: { sessionVersion: 1 } }, { new: true }),
  setRefreshTokenHash: (userId, sessionVersion, refreshTokenHash) => Model.findOneAndUpdate(
    { _id: userId, sessionVersion },
    { $set: { refreshTokenHash }, $unset: { refreshToken: 1 } },
    { new: true, runValidators: true },
  ),
  rotateRefreshToken: (userId, previousHash, legacyToken, nextTokenHash, sessionVersion) =>
    Model.findOneAndUpdate(
      { _id: userId, $or: [...(previousHash ? [{ refreshTokenHash: previousHash }] : []), ...(legacyToken ? [{ refreshToken: legacyToken }] : [])] },
      { $set: { refreshTokenHash: nextTokenHash, sessionVersion }, $unset: { refreshToken: 1 } },
      { returnDocument: "after", runValidators: true },
    ),
  findForPasswordReset: (email) => Model.findOne({ email }).select("+passwordResetTokenHash +passwordResetExpiresAt +refreshTokenHash"),
  findByPendingEmail: (pendingEmail) => Model.findOne({ pendingEmail }).select("email emailChangeFrom userName role +emailVerificationTokenHash +emailVerificationExpiresAt"),
  setPasswordReset: (userId, tokenHash, expiresAt) => Model.findByIdAndUpdate(userId, { $set: { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: expiresAt } }, { new: true }),
  setEmailVerification: (userId, pendingEmail, oldEmail, tokenHash, expiresAt) => Model.findByIdAndUpdate(userId, { $set: { pendingEmail, emailChangeFrom: oldEmail, emailVerificationTokenHash: tokenHash, emailVerificationExpiresAt: expiresAt } }, { new: true }),
  saveEmailChange: (userId, updates) => Model.findByIdAndUpdate(userId, { $set: updates }, { new: true, runValidators: true }),
  consumeResetToken: (email, tokenHash, now) => Model.findOneAndUpdate(
    { email, passwordResetTokenHash: tokenHash, passwordResetExpiresAt: { $gt: now } },
    { $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 } },
    { new: true, runValidators: true },
  ).select("+password +refreshTokenHash"),
  consumeEmailVerificationToken: (email, tokenHash, now) => Model.findOneAndUpdate(
    { pendingEmail: email, emailVerificationTokenHash: tokenHash, emailVerificationExpiresAt: { $gt: now } },
    { $set: { email, emailVerified: true }, $unset: { pendingEmail: 1, emailVerificationTokenHash: 1, emailVerificationExpiresAt: 1 } },
    { new: true, runValidators: true },
  ),
  clearProfileAvatar: (userId) => Model.findByIdAndUpdate(userId, { $set: { profile: { publicId: null, assetId: null, secureUrl: null } } }, { new: true }),
  claimHostApplication: (userId) => Model.findOneAndUpdate(
    { _id: userId, role: { $ne: "host" }, $and: [
      { $or: [{ "hostApplication.status": { $in: ["not_started", "rejected"] } }, { "hostApplication.status": { $exists: false } }] },
      { $or: [{ roles: "user" }, { roles: { $exists: false }, role: "user" }] },
    ] },
    { $set: { "hostApplication.status": "submitting" } },
    { new: true, runValidators: true },
  ),
  completeHostApplication: (userId, propertyId) => Model.findOneAndUpdate(
    { _id: userId, "hostApplication.status": "submitting" },
    { $set: { "hostApplication.status": "pending", "hostApplication.property": propertyId, "hostApplication.submittedAt": new Date(), "hostApplication.reviewedAt": null, "hostApplication.rejectionReason": null } },
    { new: true, runValidators: true },
  ),
  resetHostApplicationSubmission: (userId, status = "not_started") => Model.updateOne(
    { _id: userId, "hostApplication.status": "submitting" },
    { $set: { "hostApplication.status": status } },
  ),
  reviewHostApplication: (userId, status, reason, adminId) => Model.findOneAndUpdate(
    { _id: userId, "hostApplication.status": "pending" },
    { $set: { "hostApplication.status": status, "hostApplication.rejectionReason": status === "rejected" ? reason : null, "hostApplication.reviewedAt": new Date() }, $push: { "hostApplication.reviewHistory": { status, reason: status === "rejected" ? reason : null, reviewedBy: adminId, reviewedAt: new Date() } }, ...(status === "approved" ? { $addToSet: { roles: { $each: ["user", "host"] } } } : {}) },
    { new: true, runValidators: true },
  ),
  listHostApplications: ({ skip = 0, limit = 20 } = {}) => Model.find({ "hostApplication.status": { $in: ["pending", "approved", "rejected"] } })
    .sort({ "hostApplication.submittedAt": -1 })
    .skip(skip)
    .limit(limit)
    .select("userName email profile roles hostApplication createdAt")
    .populate({ path: "hostApplication.property", select: "title status city country thumbnail images pricing rejectionReason" })
    .lean(),
  countHostApplications: () => Model.countDocuments({ "hostApplication.status": { $in: ["pending", "approved", "rejected"] } }),
  findAdminUsers: ({ filter, skip, limit }) => Model.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).select("userName email phone role roles active profile hostApplication createdAt emailVerified").populate({ path: "hostApplication.property", select: "title status" }).lean(),
  countAdminUsers: (filter) => Model.countDocuments(filter),
  findAdminUserById: (id) => Model.findById(id).select("userName email phone role roles active profile hostApplication createdAt updatedAt emailVerified").lean(),
  updateAdminUser: (id, updates) => Model.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).select("userName email phone role roles active profile hostApplication createdAt emailVerified").lean(),
};
