import test from "node:test";
import assert from "node:assert/strict";
import { calculateCancellationRefund } from "../utils/bookingCancellation.js";

const cancellation = (policy, daysBeforeCheckIn, amountPaid = 1000) =>
  calculateCancellationRefund(
    {
      checkIn: new Date("2026-12-20T00:00:00.000Z"),
      cancellationPolicy: policy,
      pricing: { currency: "INR" },
    },
    amountPaid,
    new Date(Date.parse("2026-12-20T00:00:00.000Z") - daysBeforeCheckIn * 86400000),
  );

test("flexible policy refunds in full at least 24 hours before check-in", () => {
  assert.equal(cancellation("flexible", 1).refundAmount, 1000);
  assert.equal(cancellation("flexible", 0.99).refundAmount, 0);
});

test("moderate policy applies full, half, and no-refund windows", () => {
  assert.equal(cancellation("moderate", 5).refundAmount, 1000);
  assert.equal(cancellation("moderate", 3).refundAmount, 500);
  assert.equal(cancellation("moderate", 0.99).refundAmount, 0);
});

test("strict policy refunds half at least seven days before check-in", () => {
  assert.equal(cancellation("strict", 7).refundAmount, 500);
  assert.equal(cancellation("strict", 6).refundAmount, 0);
});

test("refunds cannot exceed the amount already paid", () => {
  const quote = cancellation("moderate", 8, 123.45);
  assert.equal(quote.refundAmount, 123.45);
  assert.equal(quote.nonRefundableAmount, 0);
  assert.equal(quote.currency, "INR");
});
