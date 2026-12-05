import { favoriteRepo } from "../repositories/favorite.repo.js";
import { propertyRepo } from "../repositories/property.repo.js";
import { ApiError } from "../utils/ErorrClassAPi.js";
import { reviewRepo } from "../repositories/review.repo.js";

const paginationFor = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

export const favoriteService = {
  add: async (userId, propertyId) => {
    const property = await propertyRepo
      .findOne({
        _id: propertyId,
        status: "approved",
      })
      .select("_id")
      .lean();
    if (!property)
      throw new ApiError(404, "Property is not available to favorite");
    try {
      await favoriteRepo.add(userId, propertyId);
    } catch (error) {
      // A concurrent request can race the unique compound index's upsert.
      if (error.code !== 11000) throw error;
    }
    return { propertyId, isFavorite: true };
  },
  remove: async (userId, propertyId) => {
    await favoriteRepo.remove(userId, propertyId);
    return { propertyId, isFavorite: false };
  },
  ids: async (userId) => ({ ids: await favoriteRepo.ids(userId) }),
  list: async (userId, { page, limit }) => {
    const { items, total } = await favoriteRepo.list(userId, {
      skip: (page - 1) * limit,
      limit,
    });
    const ratings = await reviewRepo.getRatingSummaries(items);
    const ratedItems = items.map((property) => ({
      ...property,
      rating: ratings.get(property._id.toString()) || { average: 0, count: 0 },
    }));
    return { items: ratedItems, pagination: paginationFor(page, limit, total) };
  },
};
