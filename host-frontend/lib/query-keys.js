export const queryKeys = {
  me: ["auth", "me"],
  dashboard: { overview: (range = {}) => ["host-dashboard", "overview", range], revenue: (range = {}, groupBy = "day") => ["host-dashboard", "revenue", range, groupBy], bookings: (params = {}) => ["host-dashboard", "bookings", params], properties: ["host-dashboard", "property-performance"] },
  properties: { all: ["host-properties"], list: (params = {}) => ["host-properties", params], categories: ["property-categories"] },
  bookings: { all: ["host-bookings"], list: (params = {}) => ["host-bookings", params], detail: (id) => ["host-bookings", "detail", id] },
  reviews: { all: ["host-reviews"], list: (params = {}) => ["host-reviews", params] },
};
