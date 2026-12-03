import { z } from "zod";
export const updatePasswordSchema = z.object({
  body: z.object({ currentPassword: z.string().min(8).max(72), newPassword: z.string().min(8).max(72) }).strict().refine((body) => body.currentPassword !== body.newPassword, { message: "New password must differ from current password", path: ["newPassword"] }),
  params: z.object({}), query: z.object({}),
});
