import { z } from "zod";

const objectId = z.string().regex(/^[\da-f]{24}$/i, "Invalid id");
const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};

export const createPaymentOrderSchema = z.object({
  body: z.object({ bookingId: objectId }).strict(),
  params: z.object({}),
  query: z.object({}),
});

export const verifyPaymentSchema = z.object({
  body: z
    .object({
      providerOrderId: z.string().trim().min(1).max(128),
      providerPaymentId: z.string().trim().min(1).max(128),
      providerSignature: z.string().trim().min(1).max(256),
    })
    .strict(),
  params: z.object({}),
  query: z.object({}),
});

export const paymentListSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object(pagination),
});
