import test from "node:test";
import assert from "node:assert/strict";
import { publicPropertySearchSchema } from "../utils/validations/schemas/property/propertySchema.js";
import { buildAmenityPatterns } from "../utils/amenitySearch.js";

test("public search accepts supported filters and applies safe pagination defaults", () => {
  const parsed = publicPropertySearchSchema.parse({ params: {}, query: { q: "villa", minPrice: "1000", minGuests: "2", maxGuests: "6", amenities: "Wi-Fi,Pool" } });
  assert.equal(parsed.query.page, 1);
  assert.equal(parsed.query.limit, 20);
  assert.equal(parsed.query.sort, "recommended");
  assert.equal(parsed.query.minPrice, 1000);
  assert.equal(parsed.query.minGuests, 2);
  const priceRange = publicPropertySearchSchema.parse({ params: {}, query: { minPrice: "2000", maxPrice: "8000", currency: "INR" } });
  assert.equal(priceRange.query.currency, "INR");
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
  assert.equal(publicPropertySearchSchema.safeParse({ params: {}, query: { limit: "21" } }).success, false);
  assert.equal(publicPropertySearchSchema.safeParse({ params: {}, query: { currency: "not-valid" } }).success, false);
  assert.equal(publicPropertySearchSchema.safeParse({ params: {}, query: { checkIn: "2026-12-20" } }).success, false);
  assert.equal(publicPropertySearchSchema.safeParse({ params: {}, query: { checkIn: "2026-12-20", checkOut: "2026-12-19" } }).success, false);
  assert.equal(publicPropertySearchSchema.safeParse({ params: {}, query: { checkIn: "2026-02-30", checkOut: "2026-03-02" } }).success, false);
});

test("amenity search matches case and legacy spelling variants", () => {
  const [wifi, kitchen, pool, parking] = buildAmenityPatterns("Wi-Fi,Kitchen,Swimming pool,Free parking");
  assert.equal(wifi.test("wifi") && wifi.test("WiFi") && wifi.test("Wi-Fi"), true);
  assert.equal(kitchen.test("kitchen"), true);
  assert.equal(pool.test("private_pool") && pool.test("Swimming pool"), true);
  assert.equal(parking.test("Parking") && parking.test("free_parking"), true);
});
