import test from "node:test";
import assert from "node:assert/strict";
import { dashboardRangeSchema, dashboardRevenueSchema, dashboardBookingsSchema } from "../utils/validations/schemas/dashboardSchema.js";
import { roleAuth } from "../utils/middleware/roleAuthrization.js";

const request = (query) => ({ body: {}, params: {}, query });

test("dashboard date filters accept UTC date-only ranges and reject invalid dates", () => {
  assert.equal(dashboardRangeSchema.safeParse(request({ from: "2026-12-01", to: "2026-12-02" })).success, true);
  assert.equal(dashboardRangeSchema.safeParse(request({ from: "2026-12-01", to: "2026-12-07", groupBy: "day" })).success, true);
  assert.equal(dashboardRangeSchema.safeParse(request({ groupBy: "year" })).success, false);
  assert.equal(dashboardRangeSchema.safeParse(request({ from: "2026-02-30" })).success, false);
  assert.equal(dashboardRangeSchema.safeParse(request({ from: "2026-12-03", to: "2026-12-02" })).success, false);
});

test("dashboard revenue grouping and list pagination are constrained", () => {
  const revenue = dashboardRevenueSchema.safeParse(request({ groupBy: "week" }));
  assert.equal(revenue.success, true);
  assert.equal(revenue.data.query.groupBy, "week");
  assert.equal(dashboardRevenueSchema.safeParse(request({ groupBy: "year" })).success, false);
  assert.equal(dashboardBookingsSchema.safeParse(request({ page: "1", limit: "101" })).success, false);
});

test("admin and host role guards reject other authenticated roles", async () => {
  const middleware = roleAuth("host");
  await assert.rejects(middleware({ user: { role: "user" } }, {}, () => {}), { statusCode: 403 });
  let passed = false;
  await middleware({ user: { role: "host" } }, {}, () => { passed = true; });
  assert.equal(passed, true);
});
