import mongoose from "mongoose";

const adminActivitySchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    action: { type: String, required: true, maxlength: 120 },
    resource: { type: String, required: true, maxlength: 60 },
    resourceId: { type: String, default: null, maxlength: 80 },
    method: { type: String, required: true, maxlength: 10 },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { versionKey: false },
);

adminActivitySchema.index({ createdAt: -1, _id: -1 });
export default mongoose.model("AdminActivity", adminActivitySchema);
