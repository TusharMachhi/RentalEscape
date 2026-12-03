import test from "node:test";
import assert from "node:assert/strict";
import { availabilityUpdateSchema, hostPropertyListSchema, hostListingStatusSchema, updatePropertySchema } from "../utils/validations/schemas/property/propertySchema.js";

const propertyId = "64c13ab08edf48a008793cac";

test("host property list validates pagination, status, search, and sort", () => {
  const result = hostPropertyListSchema.safeParse({ body: {}, params: {}, query: { page: "2", limit: "12", status: "draft", search: "lake", sort: "price-low" } });
  assert.equal(result.success, true);
  assert.equal(result.data.query.page, 2);
  assert.equal(hostPropertyListSchema.safeParse({ body: {}, params: {}, query: { status: "unknown" } }).success, false);
});

test("availability updates accept real date-only values and reject invalid dates", () => {
  assert.equal(availabilityUpdateSchema.safeParse({ body: { blockDates: ["2027-03-01"], unblockDates: [] }, params: { id: propertyId }, query: {} }).success, true);
  assert.equal(availabilityUpdateSchema.safeParse({ body: { blockDates: ["2027-02-30"], unblockDates: [] }, params: { id: propertyId }, query: {} }).success, false);
});

test("host listing status accepts only supported publish and pause states", () => {
  assert.equal(hostListingStatusSchema.safeParse({ body: { status: "inactive" }, params: { id: propertyId }, query: {} }).success, true);
  assert.equal(hostListingStatusSchema.safeParse({ body: { status: "pending" }, params: { id: propertyId }, query: {} }).success, false);
});

test("property image replacement ids are validated and limited to ten", () => {
  const ids = Array.from({ length: 10 }, (_, index) => `cloudinary-image-${index}`);
  assert.equal(updatePropertySchema.safeParse({ body: { replaceImageIds: ids }, params: { id: propertyId }, query: {} }).success, true);
  assert.equal(updatePropertySchema.safeParse({ body: { replaceImageIds: [...ids, "extra"] }, params: { id: propertyId }, query: {} }).success, false);
  assert.equal(updatePropertySchema.safeParse({ body: { replaceImageIds: [""] }, params: { id: propertyId }, query: {} }).success, false);
});
