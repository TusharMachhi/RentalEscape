import { z } from "zod";
export const adminActivitySchema = z.object({ body: z.object({}).optional(), params: z.object({}), query: z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20) }).strict() });

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((v) => { const d = new Date(`${v}T00:00:00.000Z`); return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v; }, "Use a valid YYYY-MM-DD date");
const common = { from: date.optional(), to: date.optional() };
const querySchema = (extra = {}) => z.object({ ...common, ...extra }).strict().refine(v => !(v.from && v.to) || v.from <= v.to, { message: "from must be before or equal to to", path: ["from"] });
const envelope = (query) => z.object({ body: z.object({}).optional(), params: z.object({}), query });

export const dashboardRangeSchema = envelope(querySchema({ groupBy: z.enum(["day", "week", "month"]).optional() }));
export const dashboardRevenueSchema = envelope(querySchema({ groupBy: z.enum(["day", "week", "month"]).default("day") }));
export const dashboardBookingsSchema = envelope(querySchema({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20) }));
export const dashboardListSchema = envelope(querySchema({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20) }));
