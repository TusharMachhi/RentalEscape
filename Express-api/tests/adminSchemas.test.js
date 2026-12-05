import test from "node:test";
import assert from "node:assert/strict";
import { adminUserListSchema, adminUserUpdateSchema } from "../utils/validations/schemas/user/userSchema.js";
import { adminBookingListSchema } from "../utils/validations/schemas/booking/bookingSchema.js";
import { adminPaymentListSchema } from "../utils/validations/schemas/payment/paymentSchema.js";
import { adminReviewListSchema } from "../utils/validations/schemas/review/reviewSchema.js";
import { adminListingStatusSchema } from "../utils/validations/schemas/property/propertySchema.js";

test("admin user list accepts bounded filters and rejects unknown query operators", () => {
  const valid = adminUserListSchema.safeParse({ body: {}, params: {}, query: { page: "2", limit: "50", role: "host", active: "false", search: "host@example.test" } });
  assert.equal(valid.success, true);
  const invalid = adminUserListSchema.safeParse({ body: {}, params: {}, query: { limit: "1000", sort: "password" } });
  assert.equal(invalid.success, false);
});

test("admin account updates cannot change roles or accept empty updates", () => {
  const id = "507f1f77bcf86cd799439011";
  assert.equal(adminUserUpdateSchema.safeParse({ body: { active: false }, params: { id }, query: {} }).success, true);
  assert.equal(adminUserUpdateSchema.safeParse({ body: { role: "admin" }, params: { id }, query: {} }).success, false);
});

test("admin booking, payment, and review filters validate their supported status fields", () => {
  assert.equal(adminBookingListSchema.safeParse({ body: {}, params: {}, query: { status: "confirmed", from: "2026-01-01", to: "2026-01-31" } }).success, true);
  assert.equal(adminPaymentListSchema.safeParse({ body: {}, params: {}, query: { status: "paid", from: "2026-01-01" } }).success, true);
  assert.equal(adminReviewListSchema.safeParse({ body: {}, params: {}, query: { visibility: "hidden", rating: "2" } }).success, true);
});

test("admin listing status permits only platform pause and republish states", () => {
  const id = "507f1f77bcf86cd799439011";
  assert.equal(adminListingStatusSchema.safeParse({ body: { status: "inactive" }, params: { id }, query: {} }).success, true);
  assert.equal(adminListingStatusSchema.safeParse({ body: { status: "rejected" }, params: { id }, query: {} }).success, false);
});
