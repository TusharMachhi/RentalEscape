import assert from "node:assert/strict";
import test from "node:test";
import Favorite from "../models/favorite.model.js";
import {
  favoriteIdsSchema,
  favoriteListSchema,
  favoritePropertySchema,
} from "../utils/validations/schemas/favoriteSchema.js";

const propertyId = "507f1f77bcf86cd799439011";

test("favorite mutations validate ObjectId route params", () => {
  assert.equal(
    favoritePropertySchema.safeParse({
      body: {},
      params: { propertyId },
      query: {},
    }).success,
    true,
  );
  assert.equal(
    favoritePropertySchema.safeParse({
      body: {},
      params: { propertyId: "not-an-id" },
      query: {},
    }).success,
    false,
  );
});

test("favorite list pagination has safe defaults and a bounded page size", () => {
  const parsed = favoriteListSchema.parse({ params: {}, query: {} });
  assert.equal(parsed.query.page, 1);
  assert.equal(parsed.query.limit, 12);
  assert.equal(
    favoriteListSchema.safeParse({
      params: {},
      query: { limit: "51" },
    }).success,
    false,
  );
  assert.equal(favoriteIdsSchema.safeParse({ params: {}, query: {} }).success, true);
});

test("favorite records have a unique user-property compound index", () => {
  const hasUniqueFavoriteIndex = Favorite.schema.indexes().some(([keys, options]) =>
    keys.user === 1 && keys.property === 1 && options.unique === true,
  );
  assert.equal(hasUniqueFavoriteIndex, true);
});
