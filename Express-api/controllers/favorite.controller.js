import { ResponseApi } from "../utils/ResponseApi.js";
import { favoriteService } from "../services/favorite.service.js";

export const addFavorite = async (req, res) => {
  const result = await favoriteService.add(req.user.userId, req.validated.params.propertyId);
  res.status(200).json(new ResponseApi(200, "property added to favorites", result));
};

export const removeFavorite = async (req, res) => {
  const result = await favoriteService.remove(req.user.userId, req.validated.params.propertyId);
  res.status(200).json(new ResponseApi(200, "property removed from favorites", result));
};

export const getFavoriteIds = async (req, res) => {
  const result = await favoriteService.ids(req.user.userId);
  res.status(200).json(new ResponseApi(200, "favorite ids fetched", result));
};

export const getFavorites = async (req, res) => {
  const result = await favoriteService.list(req.user.userId, req.validated.query);
  res.status(200).json(new ResponseApi(200, "favorites fetched", result));
};
