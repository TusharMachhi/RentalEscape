import test from "node:test";
import assert from "node:assert/strict";
import { buildUnavailableDates } from "../services/bookingAvailability.js";
import { propertyAvailabilitySchema } from "../utils/validations/schemas/property/propertySchema.js";
import { getStayNights } from "../services/booking.service.js";
import { createBookingSchema } from "../utils/validations/schemas/booking/bookingSchema.js";
import { isBookingReviewable } from "../services/review.service.js";
import { verifyHmac } from "../services/payment.service.js";
import { createPaymentOrderSchema } from "../utils/validations/schemas/payment/paymentSchema.js";
import { createHmac } from "node:crypto";

const date = (value) => new Date(`${value}T00:00:00.000Z`);

test("unavailable nights include check-in and exclude checkout", () => {
  const unavailableDates = buildUnavailableDates(
    [{ checkIn: date("2026-12-03"), checkOut: date("2026-12-06") }],
    "2026-12-01",
    "2026-12-10",
  );

  assert.deepEqual(unavailableDates, [
    "2026-12-03",
    "2026-12-04",
    "2026-12-05",
  ]);
  assert.equal(unavailableDates.includes("2026-12-06"), false);
});

test("availability date expansion clips bookings to requested range", () => {
  const unavailableDates = buildUnavailableDates(
    [{ checkIn: date("2026-11-30"), checkOut: date("2026-12-03") }],
    "2026-12-01",
    "2026-12-10",
  );

  assert.deepEqual(unavailableDates, ["2026-12-01", "2026-12-02"]);
});

test("availability request validates date order and calendar dates", () => {
  const base = { params: { id: "6abe6912a35b6c346efc0f2d" } };

  assert.equal(
    propertyAvailabilitySchema.safeParse({
      ...base,
      query: { from: "2026-12-01", to: "2026-12-10" },
    }).success,
    true,
  );
  assert.equal(
    propertyAvailabilitySchema.safeParse({
      ...base,
      query: { from: "2026-02-30", to: "2026-03-10" },
    }).success,
    false,
  );
  assert.equal(
    propertyAvailabilitySchema.safeParse({
      ...base,
      query: { from: "2026-12-10", to: "2026-12-01" },
    }).success,
    false,
  );
});

test("booking dates use checkout-exclusive stay night counting", () => {
  assert.equal(getStayNights("2026-12-01", "2026-12-03"), 2);
  assert.equal(getStayNights("2026-12-01", "2026-12-02"), 1);
  assert.equal(getStayNights("2026-12-03", "2026-12-03"), 0);
});

test("booking request accepts date-only data and defaults guest counts", () => {
  const result = createBookingSchema.safeParse({
    body: {
      propertyId: "6abe6912a35b6c346efc0f2d",
      checkIn: "2026-12-01",
      checkOut: "2026-12-03",
      guests: { adults: 2 },
    },
    params: {},
    query: {},
  });

  assert.equal(result.success, true);
  assert.deepEqual(result.data.body.guests, {
    adults: 2,
    children: 0,
    infants: 0,
    pets: 0,
  });
});

test("only the guest of a completed, ended booking can review it", () => {
  const booking = {
    guest: { toString: () => "guest-1" },
    status: "completed",
    checkOut: new Date("2026-12-01T00:00:00.000Z"),
  };
  const now = new Date("2026-12-02T00:00:00.000Z");

  assert.equal(isBookingReviewable(booking, "guest-1", now), true);
  assert.equal(isBookingReviewable(booking, "guest-2", now), false);
  assert.equal(isBookingReviewable({ ...booking, status: "confirmed" }, "guest-1", now), false);
  assert.equal(
    isBookingReviewable(
      { ...booking, checkOut: new Date("2026-12-03T00:00:00.000Z") },
      "guest-1",
      now,
    ),
    false,
  );
});

test("payment request accepts only a booking id", () => {
  assert.equal(
    createPaymentOrderSchema.safeParse({
      body: { bookingId: "6abe6912a35b6c346efc0f2d" },
      params: {},
      query: {},
    }).success,
    true,
  );
  assert.equal(
    createPaymentOrderSchema.safeParse({
      body: { bookingId: "not-an-id", amount: 1 },
      params: {},
      query: {},
    }).success,
    false,
  );
});

test("payment HMAC verification rejects altered signatures", () => {
  const signature = createHmac("sha256", "secret")
    .update("order-1|payment-1")
    .digest("hex");

  assert.equal(verifyHmac("order-1|payment-1", signature, "secret"), true);
  assert.equal(verifyHmac("order-1|payment-2", signature, "secret"), false);
  assert.equal(verifyHmac("order-1|payment-1", "invalid", "secret"), false);
});
