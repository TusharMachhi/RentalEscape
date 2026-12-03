import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const addressSchema = new mongoose.Schema(
  {
    addressLine1: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    addressLine2: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    city: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    state: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    country: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "India",
    },

    postalCode: {
      type: String,
      trim: true,
      maxlength: 20,
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },

      coordinates: {
        type: [Number],
        default: undefined,
      },
    },
  },
  {
    _id: false,
  },
);

const userSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    firstName: { type: String, trim: true, maxlength: 60, default: "" },
    lastName: { type: String, trim: true, maxlength: 60, default: "" },
    phone: { type: String, trim: true, maxlength: 30, default: "" },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    profile: {
      publicId: {
        type: String,
        default: null,
      },

      assetId: {
        type: String,
        default: null,
      },

      secureUrl: {
        type: String,
        default: null,
      },
    },

    address: {
      type: [addressSchema],
      default: [],
    },
    active: {
      type: Boolean,
      default: true,
    },

    role: {
      type: String,
      enum: ["user", "host", "admin"],
      default: "user",
    },
    roles: {
      type: [{ type: String, enum: ["user", "host", "admin"] }],
      default: undefined,
    },
    hostApplication: {
      status: { type: String, enum: ["not_started", "submitting", "pending", "approved", "rejected"], default: "not_started" },
      property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", default: null },
      rejectionReason: { type: String, trim: true, maxlength: 500, default: null },
      submittedAt: { type: Date, default: null },
      reviewedAt: { type: Date, default: null },
      reviewHistory: [{ status: { type: String, enum: ["approved", "rejected"] }, reason: { type: String, maxlength: 500 }, reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, reviewedAt: { type: Date, default: Date.now } }],
    },

    refreshToken: {
      type: String,
      default: null,
      select: false,
    },
    refreshTokenHash: { type: String, default: null, select: false },
    sessionVersion: { type: Number, default: 0 },
    passwordResetTokenHash: { type: String, default: null, select: false },
    passwordResetExpiresAt: { type: Date, default: null, select: false },
    pendingEmail: { type: String, trim: true, lowercase: true, default: null },
    emailChangeFrom: { type: String, trim: true, lowercase: true, default: null, select: false },
    emailVerificationTokenHash: { type: String, default: null, select: false },
    emailVerificationExpiresAt: { type: Date, default: null, select: false },
    emailVerified: { type: Boolean, default: true },
    passwordChangedAt: Date,
  },
  {
    timestamps: true,
  },
);

userSchema.pre("validate", function () {
  if (!this.roles?.length) this.roles = [this.role || "user"];
  if (this.role === "admin" && !this.roles.includes("admin")) this.roles.push("admin");
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordChanged = function (jwtTime) {
  if (!this.passwordChangedAt) {
    return false;
  }
  const passwordChangeAt = parseInt(
    this.passwordChangedAt.getTime() / 1000,
    10,
  );
  return passwordChangeAt > jwtTime;
};

userSchema.methods.isCorrectPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function (payload) {
  return jwt.sign(payload, process.env.ACCESSTOKEN_SECRET, {
    expiresIn: process.env.ACCESSTOKENT_EXPIRES,
  });
};

userSchema.methods.generateRefreshToken = function (payload) {
  return jwt.sign(payload, process.env.REFRESHTOKEN_SECRET, {
    expiresIn: process.env.REFRESHTOKEN_EXPIRES,
  });
};

userSchema.set("toJSON", {
  transform: (doc, ret) => {
    for (const key of [
      "password",
      "refreshToken",
      "refreshTokenHash",
      "passwordResetTokenHash",
      "passwordResetExpiresAt",
      "emailVerificationTokenHash",
      "emailVerificationExpiresAt",
      "emailChangeFrom",
    ]) delete ret[key];

    return ret;
  },
});

const User = mongoose.model("User", userSchema);

export default User;
