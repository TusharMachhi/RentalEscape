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
  assert.equal(filters.roomType, undefined);
  assert.equal(filters.amenities, "Pool,Wi-Fi");
  assert.equal(filters.page, 2);
  assert.equal(filters.limit, 20);
});

test("serializes defaults away and retains search filters while paging", () => {
  assert.equal(
    filtersToQuery({ q: "Nashik", sort: "recommended", page: 1, limit: 20 }),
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

test("normalizes date filters and clears all supported browse filters", () => {
  const filters = normalizeSearchParams("checkIn=2026-12-20&checkOut=2026-12-24&category=villa");
  assert.equal(filters.checkIn, "2026-12-20");
  assert.equal(filters.checkOut, "2026-12-24");
  assert.equal(
    updateSearchQuery("q=Villa&checkIn=2026-12-20&checkOut=2026-12-24&page=3", { checkIn: "", checkOut: "" }),
    "q=Villa",
  );
});

test("keeps existing booking flags and range filters in normalized state", () => {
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

test("uses supported price currency and the twenty-property page size", () => {
  const filters = normalizeSearchParams("minPrice=2000&maxPrice=8000&currency=usd");
  assert.equal(filters.currency, "USD");
  assert.equal(filters.limit, 20);
  assert.equal(
    normalizeSearchParams("minPrice=2000&currency=CAD").currency,
    "INR",
  );
});
