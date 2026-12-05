import jwt from "jsonwebtoken";
import { userRepo } from "../repositories/user.repo.js";
import { ApiError } from "../utils/ErorrClassAPi.js";
import { genAccessAndRefreshToken } from "../utils/genRefAndAcessToken.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/middleware/cloudinary.js";
import { hashAuthToken, safeTokenHashEqual } from "../utils/authTokens.js";
import { authService } from "./auth.service.js";
import Booking from "../models/booking.model.js";
import Property from "../models/property.model.js";

export const userServices = {
  register: async (data) => {
    const existingUser = await userRepo.findByEmail(data.email);

    if (existingUser) {
      throw new ApiError(409, "user already exist");
    }

    const user = await userRepo.create(data);

    return user;
  },

  loginUser: async (data) => {
    const user = await userRepo.findByEmail(data.email, "+password");

    if (!user || !user.active || !(await user.isCorrectPassword(data.password)))
      throw new ApiError(401, "Invalid email or password");
    const { accessToken, refreshToken } = await genAccessAndRefreshToken(
      user._id,
      user.role,
    );

    return { accessToken, refreshToken, user };
  },

  logoutUser: async (data) => {
    const user = await userRepo.findById(data);
    if (!user) {
      throw new ApiError(404, "user not found");
    }
    const refreshTokenResponse = await userRepo.invalidateRefreshToken(data);

    return refreshTokenResponse;
  },

  renewedAccessToken: async (refreshToken) => {
    if (!refreshToken) {
      throw new ApiError(401, "refresh token expired");
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.REFRESHTOKEN_SECRET);
    } catch {
      throw new ApiError(401, "Invalid or expired refresh token");
    }

    const user = await userRepo.findById(
      decoded?.userId,
      "+refreshToken +refreshTokenHash",
    );

    if (
      !user ||
      !user.active ||
      decoded.role !== user.role ||
      (decoded.sessionVersion || 0) !== (user.sessionVersion || 0)
    )
      throw new ApiError(401, "Invalid or expired refresh token");
    const legacyMatches =
      user.refreshToken && user.refreshToken === refreshToken;
    const hashMatches = safeTokenHashEqual(refreshToken, user.refreshTokenHash);
    if (!legacyMatches && !hashMatches)
      throw new ApiError(401, "Invalid or expired refresh token");
    const sessionVersion = (user.sessionVersion || 0) + 1;
    const claims = {
      userId: user._id.toString(),
      role: user.role,
      roles: user.roles?.length ? user.roles : [user.role || "user"],
      sessionVersion,
    };
    const accessToken = user.generateAccessToken(claims);
    const nextRefreshToken = user.generateRefreshToken(claims);
    const rotated = await userRepo.rotateRefreshToken(
      user._id,
      hashMatches ? hashAuthToken(refreshToken) : null,
      legacyMatches ? refreshToken : null,
      hashAuthToken(nextRefreshToken),
      sessionVersion,
    );
    if (!rotated)
      throw new ApiError(401, "Refresh token has already been used");
    return { accessToken, refreshToken: nextRefreshToken };
  },
  getAllUser: async (data) => {
    const filter = {};
    if (data.role === "host" || data.role === "admin")
      filter.$or = [{ role: data.role }, { roles: data.role }];
    else if (data.role) filter.role = data.role;
    if (data.active !== undefined) filter.active = data.active === "true";
    if (data.search) {
      const escaped = data.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const matches = {
        $or: ["userName", "email", "phone"].map((field) => ({
          [field]: { $regex: escaped, $options: "i" },
        })),
      };
      filter.$and = [...(filter.$and || []), matches];
    }
    const skip = (data.page - 1) * data.limit;
    const [users, total] = await Promise.all([
      userRepo.findAdminUsers({ filter, skip, limit: data.limit }),
      userRepo.countAdminUsers(filter),
    ]);
    return {
      users,
      pagination: {
        page: data.page,
        limit: data.limit,
        total,
        totalPages: Math.ceil(total / data.limit),
      },
    };
    //   let queryObj = { ...data };
    //   console.log(queryObj);

    //   const excludedFields = ["page", "fields", "limit", "sort"];
    //   excludedFields.forEach((fields) => delete queryObj[fields]);

    //   let queryStr = JSON.stringify(queryObj);

    //   queryStr = queryStr.replace(
    //     /\b(gt|gte|ne|neq|lt|lte|regex|eq)\b/g,
    //     (match) => `$${match}`,
    //   );

    //   let query = userRepo.find(JSON.parse(queryStr));
    //   if (data.sort) {
    //     const sortBy = data.sort.split(",").join(" ");
    //     query = query.sort(sortBy);
    //   } else {
    //     query = query.sort("-createdAt");
    //   }

    //   if (data.fields) {
    //     const fields = data.fields.split(",").join(" ");

    //     query = query.select(fields);
    //   }

    //   const page = parseInt(data.page, 10) || 1;
    //   const limit = parseInt(data.limit, 10) || 10;
    //   const startIndex = (page - 1) * limit;
    //   const endIndex = page * limit;
    //   const total = await userRepo.totalDocuments();

    //   const pagination = {};
    //   if (startIndex > 0) {
    //     pagination.prev = {
    //       page: page - 1,
    //       limit,
    //     };
    //   }
    //   if (endIndex < total) {
    //     pagination.next = {
    //       page: page + 1,
    //       limit,
    //     };
    //   }
    //   const hasNextPage = endIndex < total;
    //   const hasPrevPage = startIndex > 0;
    //   ((pagination.hasNextPage = hasNextPage),
    //     (pagination.hasPrevPage = hasPrevPage));
    //   query = query.skip(startIndex).limit(limit);

    //   const result = await query;

    //   return { pagination, result };
  },

  getUser: async (data) => {
    const user = await userRepo.findById(data);
    if (!user) {
      throw new ApiError(404, "user not found");
    }
    return user;
  },
  getAdminUser: async (id) => {
    const user = await userRepo.findAdminUserById(id);
    if (!user) throw new ApiError(404, "user not found");
    const [properties, bookings] = await Promise.all([
      Property.find({ host: id })
        .sort({ createdAt: -1 })
        .limit(20)
        .select("title status city country thumbnail createdAt")
        .lean(),
      Booking.find({ $or: [{ guest: id }, { host: id }] })
        .sort({ createdAt: -1 })
        .limit(20)
        .select(
          "property guest host status checkIn checkOut pricing.totalAmount pricing.currency createdAt",
        )
        .populate("property", "title city country")
        .lean(),
    ]);
    return { ...user, properties, bookings };
  },
  updateAdminUser: async (id, active, currentAdminId) => {
    const user = await userRepo.findById(id);
    if (!user) throw new ApiError(404, "user not found");
    if (user.role === "admin" || user.roles?.includes("admin"))
      throw new ApiError(
        409,
        "Admin accounts cannot be changed through user management",
      );
    if (!active && id === currentAdminId)
      throw new ApiError(409, "You cannot deactivate your own account");
    const updates = active
      ? { $set: { active: true } }
      : {
          $set: { active: false },
          $unset: { refreshToken: 1, refreshTokenHash: 1 },
          $inc: { sessionVersion: 1 },
        };
    return userRepo.updateAdminUser(id, updates);
  },
  updateProfile: async (userId, data) => {
    const user = await userRepo.updateById(userId, data);
    if (!user) throw new ApiError(404, "user not found");
    return user;
  },
  updatePassword: async (userId, { currentPassword, newPassword }) => {
    return authService.changePassword(userId, { currentPassword, newPassword });
  },
  uploadUserProfile: async (file, userId) => {
    if (!file) {
      throw new ApiError(404, "image file path not found");
    }
    const current = await userRepo.findById(userId);
    if (!current) throw new ApiError(404, "user not found");
    const { public_id, secure_url, asset_id } = await uploadToCloudinary(file);

    const data = {
      profile: {
        publicId: public_id,
        secureUrl: secure_url,
        assetId: asset_id,
      },
    };

    try {
      await userRepo.updateById(userId, data);
      if (current.profile?.publicId)
        await deleteFromCloudinary(current.profile.publicId).catch(() => {});
    } catch (error) {
      await deleteFromCloudinary(public_id).catch(() => {});
      throw error;
    }
  },

  removeProfileAvatar: async (userId) => {
    const current = await userRepo.findById(userId);
    if (!current) throw new ApiError(404, "user not found");
    const updated = await userRepo.clearProfileAvatar(userId);
    if (current.profile?.publicId)
      await deleteFromCloudinary(current.profile.publicId).catch(() => {});
    return updated;
  },

  deletUser: async (userId) => {
    if (!userId) {
      throw new ApiError(404, "user id is missing");
    }
    return await userRepo.updateById(userId, { active: false });
  },
};
