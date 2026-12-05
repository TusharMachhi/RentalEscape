import { baseRepo } from "./base.repo.js";
import CategoryModel from "../models/category.model.js";

export const categoryRepo = {
  ...baseRepo(CategoryModel),

  findCategory: (name) => CategoryModel.findOne({ name }),

  deleteCategory: (id) =>
    CategoryModel.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { returnDocument: "after" },
    ),

  findBySlug: (slug) => CategoryModel.findOne({ slug }),
  findAllAdmin: () => CategoryModel.find().sort({ createdAt: 1, _id: 1 }).lean(),
  countProperties: async (id) => {
    const Property = (await import("../models/property.model.js")).default;
    return Property.countDocuments({ category: id });
  },
  updateCategory: async (id, data) => {
    const category = await CategoryModel.findById(id);
    if (!category) return null;
    Object.assign(category, data);
    return category.save();
  },
};
