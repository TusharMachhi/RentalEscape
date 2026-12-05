const numberKeys = [
  "minPrice",
  "maxPrice",
  "minGuests",
  "maxGuests",
  "minBedrooms",
  "maxBedrooms",
  "minBeds",
  "maxBeds",
  "minBathrooms",
  "maxBathrooms",
  "minRating",
  "maxRating",
  "page",
];

export function normalizeSearchParams(searchParams) {
  const params =
    searchParams instanceof URLSearchParams
      ? searchParams
      : new URLSearchParams(searchParams);
  const filters = {};
  const q = params.get("q")?.trim().replace(/\s+/g, " ");
  if (q) filters.q = q;
  for (const key of [
    "category",
    "roomType",
    "sort",
    "bbox",
    "allowsPets",
    "instantBooking",
  ]) {
    const value = params.get(key)?.trim();
    if (value) filters[key] = value;
  }
  for (const key of numberKeys) {
    const value = params.get(key);
    if (value !== null && value !== "" && Number.isFinite(Number(value)))
      filters[key] = Number(value);
  }
  const amenities = [
    ...new Set(
      (params.get("amenities") || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ].sort();
  if (amenities.length) filters.amenities = amenities.join(",");
  filters.sort ||= "recommended";
  filters.page ||= 1;
  filters.limit = 24;
  return filters;
}

export function filtersToQuery(filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (
      value !== undefined &&
      value !== null &&
      value !== "" &&
      !(key === "sort" && value === "recommended") &&
      !(key === "page" && value === 1) &&
      key !== "limit"
    )
      params.set(key, String(value));
  }
  return params.toString();
}

export function updateSearchQuery(current, changes) {
  const params = new URLSearchParams(current);
  Object.entries(changes).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "")
      params.delete(key);
    else params.set(key, String(value));
  });
  if (Object.hasOwn(changes, "q")) params.delete("bbox");
  if (Object.keys(changes).some((key) => key !== "page")) params.delete("page");
  return params.toString();
}
