import { z } from "zod";

const objectId = z.string().regex(/^[\da-f]{24}$/i, "Invalid id");

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Date must be a valid calendar date");

const guests = z
  .object({
    adults: z.number().int().min(1).max(20),
    children: z.number().int().min(0).max(20).default(0),
    infants: z.number().int().min(0).max(20).default(0),
    pets: z.number().int().min(0).max(10).default(0),
  })
  .strict();

export const createBookingSchema = z.object({
  body: z
    .object({
      propertyId: objectId,
      checkIn: dateOnly,
      checkOut: dateOnly,
      guests,
    })
    .strict(),
  params: z.object({}),
  query: z.object({}),
});

export const bookingIdSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: objectId }),
  query: z.object({}),
});

export const updateBookingStatusSchema = z.object({
  body: z
    .object({ status: z.enum(["rejected", "completed"]) })
    .strict(),
  params: z.object({ id: objectId }),
  query: z.object({}),
});

export const bookingListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(["pending", "confirmed", "cancelled", "completed", "rejected", "expired"]).optional(),
    period: z.enum(["upcoming", "past"]).optional(),
    statusGroup: z.enum(["cancelled"]).optional(),
  }),
});

export const hostBookingListSchema = z.object({
  body: z.object({}).optional(), params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(["pending", "confirmed", "cancelled", "completed", "rejected", "expired"]).optional(),
    period: z.enum(["upcoming", "current", "past"]).optional(),
    search: z.string().trim().max(100).optional(),
    from: dateOnly.optional(), to: dateOnly.optional(),
  }).strict().refine((query) => !query.from || !query.to || query.from <= query.to, { message: "Start date must be before end date", path: ["from"] }),
});

export const adminBookingListSchema = z.object({
  body: z.object({}).optional(), params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(["pending", "confirmed", "cancelled", "completed", "rejected", "expired"]).optional(),
    search: z.string().trim().max(100).optional(),
    from: dateOnly.optional(), to: dateOnly.optional(),
  }).strict().refine((query) => !query.from || !query.to || query.from <= query.to, { message: "Start date must be before end date", path: ["from"] }),
});
