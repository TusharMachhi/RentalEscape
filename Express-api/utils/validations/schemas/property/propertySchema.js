import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "invalid object id");

const coordinatesSchema = z
  .array(z.number())
  .length(2, "coordinates must contain longitude and latitude")
  .refine(
    ([longitude, latitude]) =>
      longitude >= -180 &&
      longitude <= 180 &&
      latitude >= -90 &&
      latitude <= 90,
    {
      message: "invalid longitude or latitude",
    },
  );

const locationSchema = z
  .object({
    type: z.literal("Point"),
    coordinates: coordinatesSchema,
  })
  .strict();

const guestsSchema = z
  .object({
    maxGuests: z
      .number()
      .int("maxGuests must be an integer")
      .min(1, "maxGuests must be at least 1"),

    bedrooms: z
      .number()
      .int("bedrooms must be an integer")
      .min(0, "bedrooms cannot be negative"),

    beds: z
      .number()
      .int("beds must be an integer")
      .min(1, "beds must be at least 1"),

    bathrooms: z.number().min(1, "bathrooms must be at least 1"),

    allowsPets: z.boolean().default(false),
  })
  .strict();

const pricingSchema = z
  .object({
    pricePerNight: z.number().min(0, "price per night cannot be negative"),

    cleaningFee: z
      .number()
      .min(0, "cleaning fee cannot be negative")
      .default(0),

    currency: z
      .string()
      .trim()
      .length(3, "currency must be a 3-letter code")
      .toUpperCase()
      .default("INR"),
  })
  .strict();

const bookingRulesSchema = z
  .object({
    instantBooking: z.boolean().default(false),

    minimumNights: z
      .number()
      .int("minimumNights must be an integer")
      .min(1, "minimumNights must be at least 1")
      .default(1),

    maximumNights: z
      .number()
      .int("maximumNights must be an integer")
      .min(1, "maximumNights must be at least 1")
      .default(30),
  })
  .strict()
  .refine((data) => data.maximumNights >= data.minimumNights, {
    message: "maximumNights must be greater than or equal to minimumNights",
    path: ["maximumNights"],
  });

const basePropertyFields = {
  category: objectIdSchema,

  title: z
    .string()
    .trim()
    .min(5, "title must be at least 5 characters")
    .max(150, "title must not exceed 150 characters"),

  description: z
    .string()
    .trim()
    .min(20, "description must be at least 20 characters")
    .max(5000, "description must not exceed 5000 characters"),

  address: z
    .string()
    .trim()
    .min(5, "address must be at least 5 characters")
    .max(300, "address must not exceed 300 characters"),

  city: z
    .string()
    .trim()
    .min(2, "city is required")
    .max(100, "city must not exceed 100 characters"),

  state: z
    .string()
    .trim()
    .min(2, "state is required")
    .max(100, "state must not exceed 100 characters"),

  country: z
    .string()
    .trim()
    .min(2, "country is required")
    .max(100, "country must not exceed 100 characters")
    .default("India"),

  postalCode: z
    .string()
    .trim()
    .min(3, "postal code is required")
    .max(20, "postal code is too long"),

  location: locationSchema,

  guests: guestsSchema,

  amenities: z
    .array(z.string().trim().min(1, "amenity cannot be empty"))
    .max(50, "maximum 50 amenities allowed")
    .default([]),

  pricing: pricingSchema,

  bookingRules: bookingRulesSchema,

  houseRules: z
    .array(z.string().trim().min(1, "house rule cannot be empty"))
    .max(50, "maximum 50 house rules allowed")
    .default([]),

  checkIn: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "checkIn must use HH:mm format")
    .default("14:00"),

  checkOut: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "checkOut must use HH:mm format")
    .default("11:00"),

  cancellationPolicy: z
    .enum(["flexible", "moderate", "strict"])
    .default("moderate"),
};

const createPropertySchema = z.object({
  body: z.object(basePropertyFields).strict(),

  params: z.object({}),

  query: z.object({}),
});

const updatePropertySchema = z.object({
  body: z
    .object({
      ...basePropertyFields,
      removeImages: z.array(z.string().trim().min(1)).max(10).optional(),
      replaceImageIds: z.array(z.string().trim().min(1)).max(10).optional(),
    })
    .partial()
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
      message: "at least one field is required",
    }),

  params: z.object({
    id: objectIdSchema,
  }),

  query: z.object({}),
});

const hostPropertyListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(["draft", "pending", "approved", "rejected", "suspended", "inactive"]).optional(),
    search: z.string().trim().max(100).optional(),
    sort: z.enum(["newest", "oldest", "title", "price-low", "price-high"]).default("newest"),
  }),
});

const hostApplicationsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20) }),
});

const hostPropertyIdSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

const hostSubmitReviewSchema = z.object({
  body: z.object({}).strict(),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

const hostListingStatusSchema = z.object({
  body: z.object({ status: z.enum(["approved", "inactive"]) }).strict(),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "date must use YYYY-MM-DD format")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "date must be a real calendar date");

const availabilityUpdateSchema = z.object({
  body: z.object({
    blockDates: z.array(dateOnlySchema).max(100).default([]),
    unblockDates: z.array(dateOnlySchema).max(100).default([]),
    reason: z.string().trim().max(200).optional(),
  }).strict().refine((body) => body.blockDates.length || body.unblockDates.length, {
    message: "Choose dates to block or unblock",
  }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

const propertyAvailabilitySchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: objectIdSchema }),
  query: z
    .object({
      from: dateOnlySchema,
      to: dateOnlySchema,
    })
    .refine(({ from, to }) => from < to, {
      message: "to must be after from",
      path: ["to"],
    }),
});

const propertyListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

const adminPropertyListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(["draft", "pending", "approved", "rejected", "unapproved", "inactive", "suspended"]).optional(),
    search: z.string().trim().max(100).optional(),
    category: z.string().regex(/^[\da-f]{24}$/i).optional(),
    host: z.string().regex(/^[\da-f]{24}$/i).optional(),
  }),
});

const propertyModerationSchema = z.object({
  body: z
    .object({
      status: z.enum(["approved", "rejected"]),
      rejectionReason: z.string().trim().max(500).optional(),
    })
    .strict()
    .refine(
      ({ status, rejectionReason }) =>
        status !== "rejected" || Boolean(rejectionReason?.length),
      { message: "A rejection reason is required", path: ["rejectionReason"] },
    ),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

const adminListingStatusSchema = z.object({
  body: z.object({ status: z.enum(["approved", "inactive"]) }).strict(),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

const publicPropertySearchSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({
    q: z.string().trim().max(120).optional(),
    category: z.string().trim().max(80).optional(),
    checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => Number.isFinite(new Date(`${value}T00:00:00.000Z`).getTime()) && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value, "Use a valid YYYY-MM-DD date").optional(),
    checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => Number.isFinite(new Date(`${value}T00:00:00.000Z`).getTime()) && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value, "Use a valid YYYY-MM-DD date").optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    currency: z.string().regex(/^[A-Z]{3}$/).optional(),
    minGuests: z.coerce.number().int().min(1).max(50).optional(),
    maxGuests: z.coerce.number().int().min(1).max(50).optional(),
    minBedrooms: z.coerce.number().int().min(0).max(50).optional(),
    maxBedrooms: z.coerce.number().int().min(0).max(50).optional(),
    minBeds: z.coerce.number().int().min(1).max(100).optional(),
    maxBeds: z.coerce.number().int().min(1).max(100).optional(),
    minBathrooms: z.coerce.number().min(1).max(50).optional(),
    maxBathrooms: z.coerce.number().min(1).max(50).optional(),
    minRating: z.coerce.number().min(0).max(5).optional(),
    maxRating: z.coerce.number().min(0).max(5).optional(),
    allowsPets: z.enum(["true", "false"]).optional(),
    instantBooking: z.enum(["true", "false"]).optional(),
    amenities: z.string().trim().max(500).optional(),
    bbox: z.string().regex(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?,-?\d+(\.\d+)?,-?\d+(\.\d+)?$/).refine((value) => {
      const [west, south, east, north] = value.split(",").map(Number);
      return west >= -180 && east <= 180 && south >= -90 && north <= 90 && west < east && south < north;
    }, "bbox must contain valid west,south,east,north coordinates").optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(20).default(20),
    sort: z.enum(["recommended", "newest", "price-low", "price-high", "rating"]).default("recommended"),
    populate: z.string().optional(),
  }).refine((query) => [["minPrice", "maxPrice"], ["minGuests", "maxGuests"], ["minBedrooms", "maxBedrooms"], ["minBeds", "maxBeds"], ["minBathrooms", "maxBathrooms"], ["minRating", "maxRating"]].every(([min, max]) => query[min] === undefined || query[max] === undefined || query[min] <= query[max]), { message: "Minimum values cannot exceed maximum values", path: ["minPrice"] }).refine((query) => Boolean(query.checkIn) === Boolean(query.checkOut), { message: "Both check-in and check-out dates are required", path: ["checkIn"] }).refine((query) => !query.checkIn || query.checkOut > query.checkIn, { message: "Check-out must be after check-in", path: ["checkOut"] }),
});

export {
  createPropertySchema,
  updatePropertySchema,
  propertyAvailabilitySchema,
  hostPropertyListSchema,
  hostApplicationsSchema,
  hostPropertyIdSchema,
  hostSubmitReviewSchema,
  hostListingStatusSchema,
  availabilityUpdateSchema,
  propertyListSchema,
  adminPropertyListSchema,
  propertyModerationSchema,
  adminListingStatusSchema,
  publicPropertySearchSchema,
};
