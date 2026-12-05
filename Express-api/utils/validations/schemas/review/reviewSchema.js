import { z } from "zod";

const objectId = z.string().regex(/^[\da-f]{24}$/i, "Invalid id");
const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};

export const createReviewSchema = z.object({
  body: z
    .object({
      bookingId: objectId,
      rating: z.number().int().min(1).max(5),
      title: z.string().trim().max(120).optional().default(""),
      comment: z.string().trim().min(5).max(2000),
    })
    .strict(),
  params: z.object({}),
  query: z.object({}),
});

export const updateReviewSchema = z.object({
  body: z.object({
    rating: z.number().int().min(1).max(5),
    title: z.string().trim().max(120).optional().default(""),
    comment: z.string().trim().min(5).max(2000),
  }).strict(),
  params: z.object({ id: objectId }),
  query: z.object({}),
});

export const eligibleReviewsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ propertyId: objectId }),
  query: z.object({}),
});

export const bookingReviewSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ bookingId: objectId }),
  query: z.object({}),
});

export const reviewIdSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: objectId }),
  query: z.object({}),
});

export const propertyReviewsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ propertyId: objectId }),
  query: z.object(pagination),
});

export const reviewListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object(pagination),
});
export const hostReviewListSchema = z.object({ body: z.object({}).optional(), params: z.object({}), query: z.object({ ...pagination, propertyId: objectId.optional() }).strict() });

export const adminReviewListSchema = z.object({
  body: z.object({}).optional(), params: z.object({}),
  query: z.object({ ...pagination, search: z.string().trim().max(100).optional(), visibility: z.enum(["visible", "hidden"]).optional(), rating: z.coerce.number().int().min(1).max(5).optional() }).strict(),
});

export const hostResponseSchema = z.object({
  body: z
    .object({ message: z.string().trim().min(2).max(1000) })
    .strict(),
  params: z.object({ id: objectId }),
  query: z.object({}),
});

export const reviewModerationSchema = z.object({
  body: z.object({ visibility: z.enum(["visible", "hidden"]) }).strict(),
  params: z.object({ id: objectId }),
  query: z.object({}),
});
