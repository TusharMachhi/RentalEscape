import { baseRepo } from "./base.repo.js";
import PropertyModel from "../models/property.model.js";

export const propertyRepo = {
  ...baseRepo(PropertyModel),

  countDocuments: (filter = {}) => {
    return PropertyModel.countDocuments(filter);
  },
  getRandomProperty: async () => {
    const [property] = await PropertyModel.aggregate([
      {
        $sample: { size: 1 },
      },
    ]);

    return property ?? null;
  },
};
