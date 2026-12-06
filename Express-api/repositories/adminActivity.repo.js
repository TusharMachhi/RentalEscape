import { baseRepo } from "./base.repo.js";
import AdminActivityModel from "../models/adminActivity.model.js";

export const adminActivityRepo = {
  ...baseRepo(AdminActivityModel),

  list: async (filter = {}) => {
    const query = AdminActivityModel.find(filter);
    const total = await AdminActivityModel.countDocuments(filter);

    return { query, total };
  },
};
