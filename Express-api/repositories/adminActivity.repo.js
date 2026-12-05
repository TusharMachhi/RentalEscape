import AdminActivity from "../models/adminActivity.model.js";

export const adminActivityRepo = {
  create: (data) => AdminActivity.create(data),

  list: async ({ page, limit }) => {
    const [items, total] = await Promise.all([
      AdminActivity.find()
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("admin", "userName email")
        .lean(),
      AdminActivity.countDocuments(),
    ]);
    return { items, total };
  },
};
