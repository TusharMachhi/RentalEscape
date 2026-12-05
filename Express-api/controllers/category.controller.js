import { categoryService } from "../services/category.service.js";

import { ResponseApi } from "../utils/ResponseApi.js";
import { ApiError } from "../utils/ErorrClassAPi.js";

export const createCategory = async (req, res) => {
  const data = req?.validated?.body;
  if (!req.file) throw new ApiError(400, "A category image is required");
  const catImage = req.file.path;

  const category = await categoryService.createCategory(data, catImage);

  res.status(201).json(new ResponseApi(201, "category created successfully", category));
};

export const getCategory = async (req, res) => {
  const { id } = req.params;
  const category = await categoryService.getCategory(id);
  res
    .status(200)
    .json(new ResponseApi(200, "fetch category successfully", category));
};

export const getAllCategories = async (req, res) => {
  const categories = await categoryService.getAllCategories();
  res
    .status(200)
    .json(new ResponseApi(200, "fetch all category successfully", categories));
};

export const getAllAdminCategories = async (_req, res) => {
  const categories = await categoryService.getAllAdminCategories();
  res.status(200).json(new ResponseApi(200, "admin categories fetched", categories));
};

export const deleteCategory = async (req, res) => {
  const { id } = req.params;
  await categoryService.deleteCategory(id);

  res.status(200).json(new ResponseApi(200, "category deleted successfully"));
};

export const updateCategory = async (req, res) => {
  const { body, params } = req.validated;
  const path = req.file?.path;

  const category = await categoryService.updateCategory({ id: params.id, path, data: body });
  res.status(200).json(new ResponseApi(200, "category updated successfully", category));
};
