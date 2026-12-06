"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import CategoryNavigation from "@/features/categories/components/CategoryNavigation";
import { usePropertyCategories } from "@/features/categories/hooks/usePropertyCategories";
import { usePropertySearch } from "@/features/properties/hooks/usePropertySearch";
import SearchFilters from "@/features/properties/components/SearchFilters";
import SearchPropertyCard from "@/features/properties/components/SearchPropertyCard";
import { formatCurrency } from "@/features/properties/utils/currencyConfig.mjs";
import {
  clearSearchFilters,
  normalizeSearchParams,
  updateSearchQuery,
} from "@/features/search/utils/propertySearchParams.mjs";

export default function PropertyBrowser() {
  const params = useSearchParams();
  const router = useRouter();
  const paramsString = params.toString();
  const filters = useMemo(
    () => normalizeSearchParams(paramsString),
    [paramsString],
  );
  const search = usePropertySearch(filters);
  const fetchNextPage = search.fetchNextPage;
  const hasNextPage = search.hasNextPage;
  const isFetchingNextPage = search.isFetchingNextPage;
  const categoriesQuery = usePropertyCategories();
  const categories = Array.isArray(categoriesQuery.data)
    ? categoriesQuery.data
    : [];
  const loadMoreRef = useRef(null);
  const properties = useMemo(() => {
    const seen = new Set();
    return (search.data?.pages || [])
      .flatMap((page) => page.properties || [])
      .filter((property) => {
        if (!property?._id || seen.has(property._id)) return false;
        seen.add(property._id);
        return true;
      });
  }, [search.data]);
  const total = search.data?.pages?.[0]?.pagination?.total;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const update = (changes) => {
    const current =
      typeof window === "undefined" ? paramsString : window.location.search;
    const next = updateSearchQuery(current, changes);
    router.replace(`/${next ? `?${next}` : ""}`, { scroll: false });
  };
  const clearAll = () => {
    const next = clearSearchFilters(paramsString);
    router.replace(`/${next ? `?${next}` : ""}`, { scroll: false });
  };
  const clearModalFilters = () =>
    update({
      category: "",
      minPrice: "",
      maxPrice: "",
      currency: "",
      minGuests: "",
      maxGuests: "",
      minBedrooms: "",
      maxBedrooms: "",
      minBeds: "",
      maxBeds: "",
      minBathrooms: "",
      maxBathrooms: "",
      minRating: "",
      maxRating: "",
      amenities: "",
      allowsPets: "",
      instantBooking: "",
    });
  const activeCount = [
    filters.q,
    filters.checkIn,
    filters.category,
    (filters.minPrice !== undefined || filters.maxPrice !== undefined) &&
      "price",
    filters.minGuests,
    filters.maxGuests,
    filters.minBedrooms,
    filters.maxBedrooms,
    filters.minBeds,
    filters.maxBeds,
    filters.minBathrooms,
    filters.maxBathrooms,
    filters.minRating,
    filters.maxRating,
    filters.amenities,
  ].filter(Boolean).length;

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasNextPage || isFetchingNextPage) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      },
      { rootMargin: "500px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return (
    <section
      id="properties"
      className="w-full scroll-mt-20 space-y-5 px-6 pb-12 pt-5 md:px-16"
    >
      <CategoryNavigation
        categories={categories}
        selectedCategory={filters.category || ""}
        onSelect={(category) =>
          update(category ? { category, q: "" } : { category })
        }
        isLoading={categoriesQuery.isPending}
        isError={categoriesQuery.isError}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <h2 className="text-xl font-semibold">
            {filters.q
              ? `Stays matching “${filters.q}”`
              : "Find your next stay"}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {total === undefined
              ? search.isPending
                ? "Finding stays…"
                : `${properties.length} properties`
              : `${total.toLocaleString("en-IN")} properties`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:border-black"
          >
            <SlidersHorizontal size={16} /> Filters
            {activeCount > 0 && (
              <span className="rounded-full bg-black px-1.5 text-xs text-white">
                {activeCount}
              </span>
            )}
          </button>
          <label className="flex items-center gap-2 text-sm">
            Sort
            <select
              aria-label="Sort properties"
              value={filters.sort}
              onChange={(event) => update({ sort: event.target.value })}
              className="rounded-full border bg-white px-3 py-2"
            >
              <option value="recommended">Recommended</option>
              <option value="newest">Newest</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>
      </div>
      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.q && (
            <Chip
              label={`Search: ${filters.q}`}
              onRemove={() => update({ q: "" })}
            />
          )}
          {filters.checkIn && (
            <Chip
              label={`${filters.checkIn} – ${filters.checkOut}`}
              onRemove={() => update({ checkIn: "", checkOut: "" })}
            />
          )}
          {filters.category && (
            <Chip
              label={
                categories.find((item) => item.slug === filters.category)
                  ?.name || filters.category
              }
              onRemove={() => update({ category: "" })}
            />
          )}
          {(filters.minPrice !== undefined ||
            filters.maxPrice !== undefined) && (
            <Chip
              label={`${filters.minPrice !== undefined ? `From ${formatCurrency(filters.minPrice, filters.currency)}` : "Any"} · ${filters.maxPrice !== undefined ? `up to ${formatCurrency(filters.maxPrice, filters.currency)}` : "no maximum"}`}
              onRemove={() =>
                update({ minPrice: "", maxPrice: "", currency: "" })
              }
            />
          )}
          {filters.amenities?.split(",").map((amenity) => (
            <Chip
              key={amenity}
              label={amenity}
              onRemove={() =>
                update({
                  amenities: filters.amenities
                    .split(",")
                    .filter((item) => item !== amenity)
                    .join(","),
                })
              }
            />
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="px-2 py-1 text-xs font-semibold underline"
          >
            Clear all
          </button>
        </div>
      )}
      {filtersOpen && (
        <SearchFilters
          filters={filters}
          resultCount={total}
          onClose={() => setFiltersOpen(false)}
          onApply={(draft) => {
            update(draft);
            setFiltersOpen(false);
          }}
          onClear={() => {
            clearModalFilters();
            setFiltersOpen(false);
          }}
        />
      )}
      {search.isPending ? (
        <CardGridSkeleton />
      ) : search.isError ? (
        <div
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800"
          role="alert"
        >
          <p>Could not load properties. Please try again.</p>
          <button
            type="button"
            className="mt-2 underline"
            onClick={() => search.refetch()}
          >
            Try again
          </button>
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border p-10 text-center">
          <h3 className="text-lg font-semibold">No properties found</h3>
          <p className="mt-1 text-sm text-gray-600">
            Try a different destination or widen your filters.
          </p>
          <button
            type="button"
            className="mt-4 rounded-lg border px-4 py-2"
            onClick={clearAll}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {properties.map((property) => (
              <SearchPropertyCard key={property._id} property={property} />
            ))}
            {isFetchingNextPage &&
              Array.from({ length: 6 }, (_, index) => (
                <div
                  key={`next-skeleton-${index}`}
                  className="aspect-[4/3] animate-pulse rounded-2xl bg-gray-100"
                />
              ))}
          </div>
          {hasNextPage && (
            <div ref={loadMoreRef} className="flex justify-center py-4">
              <button
                type="button"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
                className="rounded-xl border px-6 py-3 text-sm font-semibold disabled:opacity-50"
              >
                {isFetchingNextPage ? "Loading more…" : "Show more stays"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Chip({ label, onRemove }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="rounded-full border px-3 py-1.5 text-xs capitalize hover:border-black"
      aria-label={`Remove ${label} filter`}
    >
      {label} ×
    </button>
  );
}

function CardGridSkeleton({ count = 12 }) {
  return (
    <div
      className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
      aria-label="Loading properties"
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="aspect-[4/3] animate-pulse rounded-2xl bg-gray-100"
        />
      ))}
    </div>
  );
}
