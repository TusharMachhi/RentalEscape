import { z } from "zod";

const objectId = z.string().regex(/^[\da-f]{24}$/i, "Invalid property id");

export const favoritePropertySchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ propertyId: objectId }),
  query: z.object({}),
});

export const favoriteListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }).strict(),
});

export const favoriteIdsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({}),
});
