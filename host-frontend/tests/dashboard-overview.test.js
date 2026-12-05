import test from "node:test";
import assert from "node:assert/strict";
import { groupRevenueTrend } from "../utils/format.js";

test("overview paid chart keeps currencies separate and sorts aggregated dates", () => {
  const result = groupRevenueTrend([
    { period: "2026-12-02T00:00:00.000Z", currency: "INR", grossPaidBookingValue: 500 },
    { period: "2026-12-01T00:00:00.000Z", currency: "INR", grossPaidBookingValue: 250 },
    { period: "2026-12-02T00:00:00.000Z", currency: "USD", grossPaidBookingValue: 10 },
  ]);
  assert.deepEqual(result.currencies.sort(), ["INR", "USD"]);
  assert.deepEqual(result.points, [
    { period: "2026-12-01T00:00:00.000Z", INR: 250 },
    { period: "2026-12-02T00:00:00.000Z", INR: 500, USD: 10 },
  ]);
});

test("overview chart accepts an empty selected period", () => {
  assert.deepEqual(groupRevenueTrend([]), { currencies: [], points: [] });
});
