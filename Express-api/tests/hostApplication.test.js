import test from "node:test";
import assert from "node:assert/strict";
import User from "../models/user.model.js";
import { propertyRepo } from "../repositories/property.repo.js";
import { userRepo } from "../repositories/user.repo.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";
import { isSupportedImageSignature } from "../utils/middleware/multer.js";
import {
  createPropertySchema,
  hostApplicationsSchema,
} from "../utils/validations/schemas/property/propertySchema.js";

const validPropertyBody = {
  category: "64c13ab08edf48a008793cac",
  title: "A quiet lakeside cabin",
  description: "A comfortable cabin with a lake view and a full kitchen.",
  roomType: "entire_place",
  address: "10 Lake Road",
  city: "Nashik",
  state: "Maharashtra",
  country: "India",
  postalCode: "422001",
  location: { type: "Point", coordinates: [73.79, 19.99] },
  guests: { maxGuests: 4, bedrooms: 2, beds: 2, bathrooms: 1, allowsPets: false },
  amenities: ["Kitchen", "Wi-Fi"],
  pricing: { pricePerNight: 3500, cleaningFee: 250, currency: "INR" },
  bookingRules: { instantBooking: false, minimumNights: 1, maximumNights: 30 },
  houseRules: ["No smoking"],
  checkIn: "15:00",
  checkOut: "11:00",
  cancellationPolicy: "moderate",
};

test("legacy scalar roles are represented as permissions without changing the primary role", async () => {
  const guest = new User({ userName: "Guest", email: "guest@example.test", password: "password", role: "user" });
  await guest.validate();
  assert.deepEqual(guest.roles, ["user"]);
  assert.equal(guest.role, "user");

  const admin = new User({ userName: "Admin", email: "admin@example.test", password: "password", role: "admin", roles: ["user"] });
  await admin.validate();
  assert.ok(admin.roles.includes("admin"));
  assert.equal(admin.role, "admin");
});

test("authorization accepts any granted permission and rejects an unapproved guest", async () => {
  let nextCalled = false;
  await roleAuth("host")({ user: { roles: ["user", "host"] } }, {}, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  await assert.rejects(roleAuth("host")({ user: { roles: ["user"] } }, {}, () => {}), /not allow to access/);
});

test("host application validation requires the full property payload and rejects client-supplied ownership", () => {
  const valid = createPropertySchema.safeParse({ body: validPropertyBody, params: {}, query: {} });
  assert.equal(valid.success, true);
  assert.equal(createPropertySchema.safeParse({ body: { ...validPropertyBody, host: "64c13ab08edf48a008793cac" }, params: {}, query: {} }).success, false);
  assert.equal(createPropertySchema.safeParse({ body: { ...validPropertyBody, location: { type: "Point", coordinates: [181, 0] } }, params: {}, query: {} }).success, false);
});

test("admin host application listing validates and defaults pagination", () => {
  const result = hostApplicationsSchema.safeParse({ body: {}, params: {}, query: {} });
  assert.equal(result.success, true);
  assert.deepEqual(result.data.query, { page: 1, limit: 20 });
  assert.equal(hostApplicationsSchema.safeParse({ body: {}, params: {}, query: { limit: "101" } }).success, false);
});

test("uploaded image content signatures must match the declared type", () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(isSupportedImageSignature("image/png", png), true);
  assert.equal(isSupportedImageSignature("image/jpeg", png), false);
});

test("application claims and reviews use conditional updates to prevent duplicate submissions and reviews", () => {
  const userId = "64c13ab08edf48a008793cac";
  const claim = userRepo.claimHostApplication(userId);
  assert.equal(claim.getFilter()._id, userId);
  assert.equal(claim.getFilter().$and[0].$or[0]["hostApplication.status"].$in.includes("rejected"), true);
  assert.equal(claim.getFilter().role.$ne, "host");

  const review = userRepo.reviewHostApplication(userId, "approved", "", "64c13ab08edf48a008793cad");
  assert.equal(review.getFilter()["hostApplication.status"], "pending");
  assert.deepEqual(review.getUpdate().$addToSet.roles.$each, ["user", "host"]);

  const moderation = propertyRepo.moderatePending("64c13ab08edf48a008793cae", { status: "approved" });
  assert.deepEqual(moderation.getFilter().status.$in, ["draft", "pending"]);
});
