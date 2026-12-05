import express from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { auth } from "../utils/middleware/auth.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";
import { validateZod } from "../utils/validations/zodValidation.js";
import {
  favoriteIdsSchema,
  favoriteListSchema,
  favoritePropertySchema,
} from "../utils/validations/schemas/favoriteSchema.js";
import {
  addFavorite,
  getFavoriteIds,
  getFavorites,
  removeFavorite,
} from "../controllers/favorite.controller.js";

const router = express.Router();
router.use(auth, roleAuth("user", "host"));
router.get("/ids", validateZod(favoriteIdsSchema), asyncHandler(getFavoriteIds));
router.get("/", validateZod(favoriteListSchema), asyncHandler(getFavorites));
router.post("/:propertyId", validateZod(favoritePropertySchema), asyncHandler(addFavorite));
router.delete("/:propertyId", validateZod(favoritePropertySchema), asyncHandler(removeFavorite));

export default router;
