import { logger } from "../config/logger.js";
import { categoryRepo } from "../repositories/categoryRepo.js";

import { ApiError } from "../utils/ErorrClassAPi.js";
import { deleteFromCloudinary, uploadToCloudinary } from "../utils/middleware/cloudinary.js";

export const categoryService = {
  createCategory: async (data, file) => {
    if (!file) throw new ApiError(400, "A category image is required");
    const existingCategory = await categoryRepo.findCategory(data.name);

    if (existingCategory) {
      throw new ApiError(409, "category already existing");
    }

    const { public_id, secure_url } = await uploadToCloudinary({
      localPath: file,
      folder: `EscapeRental/category/${data.name}/images`,
      resourceType: "image",
    });

    const catData = {
      image: { publicId: public_id, secureUrl: secure_url },
      name: data.name,
      description: data.description,
    };

    try {
      return await categoryRepo.create(catData);
    } catch (error) {
      await deleteFromCloudinary(public_id).catch(() => {});
      if (error.code === 11000) throw new ApiError(409, "A category with this name or slug already exists");
      throw error;
    }
  },

  getCategory: async (id) => {
    if (!id) {
      throw new ApiError(404, "category id not found");
    }

    return await categoryRepo.findById(id);
  },
  getAllCategories: async () => {
    return await categoryRepo.find({ isActive: true });
  },
  getAllAdminCategories: async () => categoryRepo.findAllAdmin(),

  updateCategory: async ({ id, path, data }) => {
    logger.info("Updating category", {
      id,
      hasImage: Boolean(path),
      data,
    });
    if (!id) {
      throw new ApiError(404, "category id not found");
    }

    const catData = Object.fromEntries(Object.entries({ name: data.name, description: data.description }).filter(([, value]) => value !== undefined));

    const current = await categoryRepo.findById(id);
    if (!current) throw new ApiError(404, "category not found");
    let uploaded;
    if (path) {
      const result = await uploadToCloudinary({ localPath: path, folder: "EscapeRental/category/images", resourceType: "image" });
      uploaded = result;
      catData.image = { publicId: result.public_id, secureUrl: result.secure_url };
    }
    let category;
    try {
      category = await categoryRepo.updateCategory(id, catData);
    } catch (error) {
      if (uploaded?.public_id) await deleteFromCloudinary(uploaded.public_id).catch(() => {});
      if (error.code === 11000) throw new ApiError(409, "A category with this name or slug already exists");
      throw error;
    }
    if (!category) {
      if (uploaded?.public_id) await deleteFromCloudinary(uploaded.public_id).catch(() => {});
      throw new ApiError(404, "category not found");
    }
    if (uploaded?.public_id && current.image?.publicId) await deleteFromCloudinary(current.image.publicId).catch(() => {});
    return category;
  },

  deleteCategory: async (id) => {
    if (!id) {
      throw new ApiError(404, "category id not found");
    }

    const references = await categoryRepo.countProperties(id);
    if (references > 0) throw new ApiError(409, "This category is assigned to existing properties and cannot be deleted");
    const category = await categoryRepo.deleteCategory(id);
    if (!category) {
      throw new ApiError(404, "category not found");
    }
    return category;
  },
};
