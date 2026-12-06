import {
  DEFAULT_CURRENCY,
  SUPPORTED_CURRENCIES,
} from "../../properties/utils/currencyConfig.mjs";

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

export const PROPERTY_PAGE_SIZE = 20;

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
    "sort",
    "checkIn",
    "checkOut",
    "allowsPets",
    "instantBooking",
  ]) {
    const value = params.get(key)?.trim();
    if (value) filters[key] = value;
  }
  const currency = params.get("currency")?.toUpperCase();
  if (currency && SUPPORTED_CURRENCIES.includes(currency))
    filters.currency = currency;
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
  if (
    (filters.minPrice !== undefined || filters.maxPrice !== undefined) &&
    !filters.currency
  ) {
    filters.currency = DEFAULT_CURRENCY;
  }
  filters.sort ||= "recommended";
  filters.page ||= 1;
  filters.limit = PROPERTY_PAGE_SIZE;
  return filters;
}

export function clearSearchFilters(current) {
  const params = new URLSearchParams(current);
  for (const key of [
    "q",
    "category",
    "checkIn",
    "checkOut",
    "minPrice",
    "maxPrice",
    "currency",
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
    "amenities",
    "allowsPets",
    "instantBooking",
    "bbox",
    "page",
    "sort",
  ])
    params.delete(key);
  return params.toString();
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
  // Drop the removed legacy room-type filter from old saved URLs.
  params.delete("roomType");
  Object.entries(changes).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "")
      params.delete(key);
    else params.set(key, String(value));
  });
  if (Object.hasOwn(changes, "q")) params.delete("bbox");
  if (Object.keys(changes).some((key) => key !== "page")) params.delete("page");
  return params.toString();
}
