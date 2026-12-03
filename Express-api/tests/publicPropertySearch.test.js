import test from "node:test";
import assert from "node:assert/strict";
import { publicPropertySearchSchema } from "../utils/validations/schemas/property/propertySchema.js";

test("public search accepts supported filters and applies safe pagination defaults", () => {
  const parsed = publicPropertySearchSchema.parse({ params: {}, query: { q: "villa", minPrice: "1000", minGuests: "2", maxGuests: "6", roomType: "private_room", amenities: "Wi-Fi,Pool" } });
  assert.equal(parsed.query.page, 1);
  assert.equal(parsed.query.limit, 24);
  assert.equal(parsed.query.sort, "recommended");
  assert.equal(parsed.query.minPrice, 1000);
  assert.equal(parsed.query.minGuests, 2);
  assert.equal(parsed.query.roomType, "private_room");
  const ranged = publicPropertySearchSchema.parse({ params: {}, query: { minGuests: "2", maxGuests: "6", minRating: "3", maxRating: "5" } });
  assert.equal(ranged.query.minGuests, 2);
  assert.equal(ranged.query.maxRating, 5);
});

test("public search rejects invalid ranges, bbox and oversized pages", () => {
  assert.equal(publicPropertySearchSchema.safeParse({ params: {}, query: { minPrice: "3000", maxPrice: "1000" } }).success, false);
  assert.equal(publicPropertySearchSchema.safeParse({ params: {}, query: { bbox: "bad" } }).success, false);
  assert.equal(publicPropertySearchSchema.safeParse({ params: {}, query: { bbox: "5,100,6,101" } }).success, false);
  assert.equal(publicPropertySearchSchema.safeParse({ params: {}, query: { limit: "500" } }).success, false);
  assert.equal(publicPropertySearchSchema.safeParse({ params: {}, query: { minGuests: "6", maxGuests: "2" } }).success, false);
});
