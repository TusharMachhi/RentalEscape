import mongoose from "mongoose";
import Favorite from "../models/favorite.model.js";
import Property from "../models/property.model.js";

const asObjectId = (value) =>
  value instanceof mongoose.Types.ObjectId
    ? value
    : new mongoose.Types.ObjectId(value);

export const favoriteRepo = {
  add: (userId, propertyId) =>
    Favorite.updateOne(
      { user: userId, property: propertyId },
      { $setOnInsert: { user: userId, property: propertyId } },
      { upsert: true },
    ),
  remove: (userId, propertyId) => Favorite.deleteOne({ user: userId, property: propertyId }),
  ids: async (userId) => {
    const rows = await Favorite.find({ user: userId }).select("property").lean();
    return rows.map(({ property }) => String(property));
  },
  list: async (userId, { skip, limit }) => {
    const user = asObjectId(userId);
    const [result] = await Favorite.aggregate([
      { $match: { user } },
      {
        $lookup: {
          from: Property.collection.name,
          localField: "property",
          foreignField: "_id",
          as: "property",
        },
      },
      { $unwind: "$property" },
      { $match: { "property.status": "approved" } },
      { $sort: { createdAt: -1, _id: -1 } },
      {
        $facet: {
          items: [
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                _id: "$property._id",
                favoriteId: "$_id",
                title: "$property.title",
                city: "$property.city",
                state: "$property.state",
                country: "$property.country",
                thumbnail: "$property.thumbnail",
                pricing: "$property.pricing",
                rating: "$property.rating",
                category: "$property.category",
              },
            },
          ],
          total: [{ $count: "count" }],
        },
      },
    ]);
    return { items: result?.items || [], total: result?.total?.[0]?.count || 0 };
  },
};
