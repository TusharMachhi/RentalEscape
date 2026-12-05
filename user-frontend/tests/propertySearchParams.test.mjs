import test from "node:test";
import assert from "node:assert/strict";
import {
  filtersToQuery,
  normalizeSearchParams,
  updateSearchQuery,
} from "../features/search/utils/propertySearchParams.mjs";

test("normalizes query text, numbers, and unique sorted amenities", () => {
  const filters = normalizeSearchParams(
    "q=Modern%20%20villa&minGuests=2&roomType=private_room&amenities=Pool%2CWi-Fi%2CPool&page=2",
  );
  assert.equal(filters.q, "Modern villa");
  assert.equal(filters.minGuests, 2);
  assert.equal(filters.roomType, "private_room");
  assert.equal(filters.amenities, "Pool,Wi-Fi");
  assert.equal(filters.page, 2);
});

test("serializes defaults away and retains search filters while paging", () => {
  assert.equal(
    filtersToQuery({ q: "Nashik", sort: "recommended", page: 1, limit: 24 }),
    "q=Nashik",
  );
  assert.equal(
    updateSearchQuery("q=Villa&minGuests=2&page=3", { page: 2 }),
    "q=Villa&minGuests=2&page=2",
  );
  assert.equal(
    updateSearchQuery("q=Villa&minGuests=2&page=3", { maxPrice: 5000 }),
    "q=Villa&minGuests=2&maxPrice=5000",
  );
});

test("keeps quick filters and range filters in normalized search state", () => {
  const filters = normalizeSearchParams(
    "minPrice=500&maxPrice=2500&minGuests=2&maxGuests=6&allowsPets=true&instantBooking=true",
  );
  assert.equal(filters.minPrice, 500);
  assert.equal(filters.maxPrice, 2500);
  assert.equal(filters.minGuests, 2);
  assert.equal(filters.maxGuests, 6);
  assert.equal(filters.allowsPets, "true");
  assert.equal(filters.instantBooking, "true");
});
