import { z } from "zod";

const email = z.string().trim().toLowerCase().email();
const password = z.string().min(8, "Password must contain at least 8 characters").max(72, "Password cannot exceed 72 characters");

export const forgotPasswordSchema = z.object({ body: z.object({ email }).strict(), params: z.object({}), query: z.object({}) });
export const resetPasswordSchema = z.object({
  body: z.object({ email, token: z.string().min(32).max(200), newPassword: password }).strict(),
  params: z.object({}), query: z.object({}),
});
export const changePasswordSchema = z.object({
  body: z.object({ currentPassword: password, newPassword: password }).strict().refine((body) => body.currentPassword !== body.newPassword, { message: "New password must differ from current password", path: ["newPassword"] }),
  params: z.object({}), query: z.object({}),
});
