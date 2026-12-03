import { z } from "zod";
const addressSchema = z.object({
  addressLine1: z.string().trim().max(150).optional(),
  addressLine2: z.string().trim().max(150).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().max(20).optional(),
  location: z.object({ type: z.literal("Point"), coordinates: z.array(z.number()).length(2) }).strict().optional(),
}).strict();
export const updateProfileSchema = z.object({
  body: z.object({
    userName: z.string().trim().min(2).max(50).optional(),
    firstName: z.string().trim().max(60).optional(),
    lastName: z.string().trim().max(60).optional(),
    phone: z.string().trim().max(30).refine((value) => !value || /^[+0-9().\-\s]{7,30}$/.test(value), "Enter a valid phone number").optional(),
    address: z.array(addressSchema).max(5).optional(),
  }).strict().refine((body) => Object.keys(body).length > 0, { message: "Provide at least one profile field" }),
  params: z.object({}), query: z.object({}),
});

export const changeEmailSchema = z.object({
  body: z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(8).max(72) }).strict(),
  params: z.object({}), query: z.object({}),
});

export const verifyEmailSchema = z.object({
  body: z.object({ email: z.string().trim().toLowerCase().email(), token: z.string().min(32).max(200) }).strict(),
  params: z.object({}), query: z.object({}),
});
