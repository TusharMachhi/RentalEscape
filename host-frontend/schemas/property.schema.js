import { z } from "zod";

const nonEmptyList = (value) =>
  String(value || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

export const propertyPayloadSchema = z
  .object({
    category: z.string().regex(/^[\da-f]{24}$/i, "Choose a property category"),
    title: z.string().trim().min(5).max(150),
    description: z.string().trim().min(20).max(5000),
    roomType: z.enum(["entire_place", "private_room", "shared_room"]),
    address: z.string().trim().min(5).max(300),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    country: z.string().trim().min(2).max(100),
    postalCode: z.string().trim().min(3).max(20),
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
    maxGuests: z.coerce.number().int().min(1),
    bedrooms: z.coerce.number().int().min(0),
    beds: z.coerce.number().int().min(1),
    bathrooms: z.coerce.number().min(1),
    allowsPets: z.boolean(),
    amenitiesText: z.string().optional(),
    pricePerNight: z.coerce.number().min(0),
    cleaningFee: z.coerce.number().min(0),
    currency: z
      .string()
      .trim()
      .length(3)
      .transform((value) => value.toUpperCase()),
    minimumNights: z.coerce.number().int().min(1),
    maximumNights: z.coerce.number().int().min(1),
    instantBooking: z.boolean(),
    checkIn: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
    checkOut: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
    cancellationPolicy: z.enum(["flexible", "moderate", "strict"]),
    houseRulesText: z.string().optional(),
  })
  .refine((data) => data.maximumNights >= data.minimumNights, {
    path: ["maximumNights"],
    message: "Maximum nights must be greater than or equal to minimum nights.",
  });

export function normalizePropertyPayload(values) {
  const parsed = propertyPayloadSchema.parse(values);
  return {
    category: parsed.category,
    title: parsed.title,
    description: parsed.description,
    roomType: parsed.roomType,
    address: parsed.address,
    city: parsed.city,
    state: parsed.state,
    country: parsed.country,
    postalCode: parsed.postalCode,
    location: {
      type: "Point",
      coordinates: [parsed.longitude, parsed.latitude],
    },
    guests: {
      maxGuests: parsed.maxGuests,
      bedrooms: parsed.bedrooms,
      beds: parsed.beds,
      bathrooms: parsed.bathrooms,
      allowsPets: parsed.allowsPets,
    },
    amenities: nonEmptyList(parsed.amenitiesText),
    pricing: {
      pricePerNight: parsed.pricePerNight,
      cleaningFee: parsed.cleaningFee,
      currency: parsed.currency,
    },
    bookingRules: {
      instantBooking: parsed.instantBooking,
      minimumNights: parsed.minimumNights,
      maximumNights: parsed.maximumNights,
    },
    houseRules: nonEmptyList(parsed.houseRulesText),
    checkIn: parsed.checkIn,
    checkOut: parsed.checkOut,
    cancellationPolicy: parsed.cancellationPolicy,
  };
}

export const propertyStepSchemas = [
  z.object({
    title: z.string().trim().min(5, "Enter at least 5 characters."),
    description: z.string().trim().min(20, "Enter at least 20 characters."),
  }),
  z.object({
    category: z.string().regex(/^[\da-f]{24}$/i, "Choose a category."),
    roomType: z.enum(["entire_place", "private_room", "shared_room"]),
  }),
  z.object({
    address: z.string().trim().min(5),
    city: z.string().trim().min(2),
    state: z.string().trim().min(2),
    country: z.string().trim().min(2),
    postalCode: z.string().trim().min(3),
  }),
  z.object({
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
  }),
  z.object({ maxGuests: z.coerce.number().int().min(1) }),
  z.object({
    bedrooms: z.coerce.number().int().min(0),
    beds: z.coerce.number().int().min(1),
    bathrooms: z.coerce.number().min(1),
  }),
  z.object({ amenitiesText: z.string().optional() }),
  z.object({
    pricePerNight: z.coerce.number().min(0),
    cleaningFee: z.coerce.number().min(0),
    currency: z.string().length(3),
  }),
  z
    .object({
      minimumNights: z.coerce.number().int().min(1),
      maximumNights: z.coerce.number().int().min(1),
      instantBooking: z.boolean(),
      checkIn: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
      checkOut: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
      cancellationPolicy: z.enum(["flexible", "moderate", "strict"]),
    })
    .refine((data) => data.maximumNights >= data.minimumNights, {
      path: ["maximumNights"],
      message:
        "Maximum nights must be greater than or equal to minimum nights.",
    }),
  z.object({
    thumbnail: z.custom(
      (file) =>
        typeof File !== "undefined" && file instanceof File && file.size > 0,
      "Choose a thumbnail image.",
    ),
  }),
  z.object({ houseRulesText: z.string().optional() }),
];
