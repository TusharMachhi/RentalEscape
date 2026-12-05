import assert from "node:assert/strict";
import test, { afterEach, beforeEach } from "node:test";
import { favoriteRepo } from "../repositories/favorite.repo.js";
import { propertyRepo } from "../repositories/property.repo.js";
import { favoriteService } from "../services/favorite.service.js";
import { reviewRepo } from "../repositories/review.repo.js";

const originalFavoriteRepo = { ...favoriteRepo };
const originalPropertyFindOne = propertyRepo.findOne;
const originalGetRatingSummaries = reviewRepo.getRatingSummaries;
const userId = "507f1f77bcf86cd799439012";
const propertyId = "507f1f77bcf86cd799439011";

beforeEach(() => {
  propertyRepo.findOne = () => ({
    select() {
      return this;
    },
    lean: async () => ({ _id: propertyId }),
  });
  favoriteRepo.add = async () => ({ upsertedCount: 1 });
  favoriteRepo.remove = async () => ({ deletedCount: 1 });
  favoriteRepo.ids = async () => [propertyId];
  favoriteRepo.list = async (_id, { skip, limit }) => ({
    items: [{ _id: propertyId }],
    total: 25,
    skip,
    limit,
  });
  reviewRepo.getRatingSummaries = async (properties) => new Map(properties.map(({ _id }) => [_id, { average: 4.5, count: 2 }]));
});

afterEach(() => {
  Object.assign(favoriteRepo, originalFavoriteRepo);
  propertyRepo.findOne = originalPropertyFindOne;
  reviewRepo.getRatingSummaries = originalGetRatingSummaries;
});

test("adding requires an approved property and uses the authenticated user id", async () => {
  let saved;
  favoriteRepo.add = async (savedUserId, savedPropertyId) => {
    saved = { userId: savedUserId, propertyId: savedPropertyId };
  };
  const result = await favoriteService.add(userId, propertyId);
  assert.deepEqual(saved, { userId, propertyId });
  assert.deepEqual(result, { propertyId, isFavorite: true });
});

test("adding a missing or ineligible property is rejected", async () => {
  propertyRepo.findOne = () => ({
    select() {
      return this;
    },
    lean: async () => null,
  });
  await assert.rejects(favoriteService.add(userId, propertyId), {
    statusCode: 404,
  });
});

test("favorite lists are paginated and scoped to the authenticated user", async () => {
  let args;
  favoriteRepo.list = async (...values) => {
    args = values;
    return { items: [{ _id: propertyId }], total: 25 };
  };
  const result = await favoriteService.list(userId, { page: 2, limit: 12 });
  assert.deepEqual(args, [userId, { skip: 12, limit: 12 }]);
  assert.equal(result.pagination.total, 25);
  assert.equal(result.pagination.totalPages, 3);
  assert.equal(result.pagination.hasNextPage, true);
  assert.deepEqual(result.items[0].rating, { average: 4.5, count: 2 });
});
