import assert from "node:assert/strict";
import test from "node:test";
import { revenueSummary } from "../services/dashboard.service.js";

test("revenue summaries preserve currency for both Mongo group key shapes", () => {
  assert.deepEqual(
    revenueSummary([
      { _id: "INR", amount: 87_000 },
      { _id: { currency: "INR" }, amount: 1_000 },
    ]),
    { INR: 88_000 },
  );
});
