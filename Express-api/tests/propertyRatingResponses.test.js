import test from "node:test";
import assert from "node:assert/strict";
import { propertyRepo } from "../repositories/property.repo.js";
import { reviewRepo } from "../repositories/review.repo.js";
import { propertyService } from "../services/property.service.js";

test("public property listings return rating aggregates from reviews", async () => {
  const originals = {
    count: propertyRepo.countDocuments,
    search: propertyRepo.searchPublic,
    ratings: reviewRepo.getRatingSummaries,
  };
  const property = { _id: "507f1f77bcf86cd799439011", title: "Rated stay", rating: { average: 0, count: 0 } };
  try {
    propertyRepo.countDocuments = async () => 1;
    propertyRepo.searchPublic = async () => [property];
    reviewRepo.getRatingSummaries = async (items) => {
      assert.deepEqual(items, [property]);
      return new Map([[property._id, { average: 4.85, count: 120 }]]);
    };
    const result = await propertyService.getAllProperties({ page: 1, limit: 24 });
    assert.deepEqual(result.properties[0].rating, { average: 4.85, count: 120 });
    assert.deepEqual(property.rating, { average: 0, count: 0 });
  } finally {
    propertyRepo.countDocuments = originals.count;
    propertyRepo.searchPublic = originals.search;
    reviewRepo.getRatingSummaries = originals.ratings;
  }
});

test("properties without visible reviews return a zero rating summary", async () => {
  const originals = {
    count: propertyRepo.countDocuments,
    search: propertyRepo.searchPublic,
    ratings: reviewRepo.getRatingSummaries,
  };
  const property = { _id: "507f1f77bcf86cd799439012", title: "New stay" };
  try {
    propertyRepo.countDocuments = async () => 1;
    propertyRepo.searchPublic = async () => [property];
    reviewRepo.getRatingSummaries = async () => new Map([[property._id, { average: 0, count: 0 }]]);
    const result = await propertyService.getAllProperties({ page: 1, limit: 24 });
    assert.deepEqual(result.properties[0].rating, { average: 0, count: 0 });
  } finally {
    propertyRepo.countDocuments = originals.count;
    propertyRepo.searchPublic = originals.search;
    reviewRepo.getRatingSummaries = originals.ratings;
  }
});
