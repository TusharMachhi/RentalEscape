import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizePropertyPayload,
  propertyPayloadSchema,
} from "../schemas/property.schema.js";

const valid = {
  category: "6abe6912a35b6c346efc0f2d",
  title: "Lakeview cabin",
  description: "A comfortable cabin near the lake with private outdoor space.",
  roomType: "entire_place",
  address: "1 Lake Road",
  city: "Pune",
  state: "Maharashtra",
  country: "India",
  postalCode: "411001",
  latitude: "18.52",
  longitude: "73.85",
  maxGuests: "4",
  bedrooms: "2",
  beds: "2",
  bathrooms: "1",
  allowsPets: false,
  amenitiesText: "Wifi, Parking",
  pricePerNight: "3500",
  cleaningFee: "400",
  currency: "inr",
  minimumNights: "2",
  maximumNights: "30",
  instantBooking: false,
  checkIn: "14:00",
  checkOut: "11:00",
  cancellationPolicy: "moderate",
  houseRulesText: "No smoking",
};

test("host property form matches the backend payload and converts coordinates to longitude/latitude", () => {
  const payload = normalizePropertyPayload(valid);
  assert.deepEqual(payload.location, {
    type: "Point",
    coordinates: [73.85, 18.52],
  });
  assert.deepEqual(payload.guests, {
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 1,
    allowsPets: false,
  });
  assert.deepEqual(payload.amenities, ["Wifi", "Parking"]);
  assert.equal(payload.pricing.currency, "INR");
});

test("property form rejects invalid coordinates and an inverted stay range", () => {
  assert.equal(
    propertyPayloadSchema.safeParse({ ...valid, latitude: "100" }).success,
    false,
  );
  assert.equal(
    propertyPayloadSchema.safeParse({
      ...valid,
      minimumNights: "8",
      maximumNights: "3",
    }).success,
    false,
  );
});
