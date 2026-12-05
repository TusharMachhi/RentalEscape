"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  List,
  Map as MapIcon,
  SlidersHorizontal,
} from "lucide-react";
import {
  normalizeSearchParams,
  updateSearchQuery,
} from "@/features/search/utils/propertySearchParams.mjs";
import { usePropertySearch } from "@/features/properties/hooks/usePropertySearch";
import PropertySearchMap from "@/features/properties/components/PropertySearchMap";
import { usePropertyCategories } from "@/features/categories/hooks/usePropertyCategories";
import SearchFilters from "@/features/properties/components/SearchFilters";
import SearchPropertyCard from "@/features/properties/components/SearchPropertyCard";

export default function PropertySearchResults() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const paramsString = params.toString();
  const filters = useMemo(
    () => normalizeSearchParams(paramsString),
    [paramsString],
  );
  const { data, isLoading, isFetching, error } = usePropertySearch(filters);
  const properties = data?.properties || [];
  const pagination = data?.pagination;
  const { data: categories = [] } = usePropertyCategories();
  const [mode, setMode] = useState("list");
  const [activeId, setActiveId] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const cards = useRef(new Map());
  const boundsTimer = useRef(null);
  useEffect(
    () => () => {
      clearTimeout(boundsTimer.current);
    },
    [],
  );
  const update = (changes) => {
    const current =
      typeof window === "undefined" ? paramsString : window.location.search;
    const next = updateSearchQuery(current, changes);
    router.replace(`${pathname}${next ? `?${next}` : ""}`, { scroll: false });
  };
  const activeFilterCount = [
    filters.category,
    filters.roomType,
    filters.minPrice,
    filters.maxPrice,
    filters.minGuests,
    filters.minBedrooms,
    filters.minBeds,
    filters.minBathrooms,
    filters.minRating,
    filters.amenities,
    filters.allowsPets === "true" ? "pets" : null,
    filters.instantBooking === "true" ? "instant" : null,
  ].filter(Boolean).length;
  const handleBounds = (value) => {
    clearTimeout(boundsTimer.current);
    boundsTimer.current = setTimeout(() => {
      const [west, south, east, north] = value.split(",").map(Number);
      if (
        [west, south, east, north].every(Number.isFinite) &&
        east - west < 360 &&
        north - south < 170
      )
        update({ bbox: value });
    }, 550);
  };

  useEffect(() => {
    if (activeId)
      cards.current
        .get(activeId)
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [activeId]);

  return (
    <section className="mx-auto max-w-[1600px] px-4 pb-10 pt-4 md:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">
            {filters.q
              ? `Properties matching “${filters.q}”`
              : "Browse properties"}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {pagination?.total?.toLocaleString("en-IN") ??
              (isLoading ? "Searching…" : "0")}{" "}
            properties
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="hidden items-center gap-2 text-sm sm:flex">
            Sort by
            <select
              value={filters.sort}
              onChange={(event) => update({ sort: event.target.value })}
              className="rounded-lg border bg-white px-3 py-2"
              aria-label="Sort properties"
            >
              <option value="recommended">Recommended</option>
              <option value="newest">Newest</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => setMode(mode === "list" ? "map" : "list")}
            className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold lg:hidden"
          >
            {mode === "list" ? (
              <>
                Map
                <MapIcon size={16} />
              </>
            ) : (
              <>
                List
                <List size={16} />
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:border-black"
        >
          <SlidersHorizontal size={16} />
          Filters
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-black px-1.5 text-xs text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
        {filters.allowsPets === "true" && (
          <span className="rounded-full border px-3 py-2 text-xs">
            Pets allowed
          </span>
        )}
        {filters.instantBooking === "true" && (
          <span className="rounded-full border px-3 py-2 text-xs">
            Instant Book
          </span>
        )}
        {filters.category && (
          <span className="rounded-full border px-3 py-2 text-xs">
            {categories.find((item) => item.slug === filters.category)?.name ||
              filters.category}
          </span>
        )}
      </div>
      {filtersOpen && (
        <SearchFilters
          filters={filters}
          categories={categories}
          onClose={() => setFiltersOpen(false)}
          onApply={(draft) => {
            update(draft);
            setFiltersOpen(false);
          }}
          onClear={() =>
            update({
              category: "",
              roomType: "",
              minPrice: "",
              maxPrice: "",
              minGuests: "",
              minBedrooms: "",
              minBeds: "",
              minBathrooms: "",
              minRating: "",
              maxRating: "",
              amenities: "",
              allowsPets: "",
              instantBooking: "",
            })
          }
        />
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(380px,0.9fr)]">
        <div className={`${mode === "map" ? "hidden" : ""} min-w-0 lg:block`}>
          {isFetching && !isLoading && (
            <p className="mb-2 text-xs text-gray-500" role="status">
              Updating results…
            </p>
          )}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="h-72 animate-pulse rounded-2xl bg-gray-100"
                />
              ))}
            </div>
          ) : error ? (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800"
            >
              Could not load properties. Please try again.
            </p>
          ) : properties.length === 0 ? (
            <div className="rounded-2xl border p-10 text-center">
              <h2 className="text-lg font-semibold">No properties found</h2>
              <p className="mt-1 text-sm text-gray-600">
                Try a different name or widen your filters.
              </p>
              <button
                className="mt-4 rounded-lg border px-4 py-2"
                onClick={() => router.replace("/search")}
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
              {properties.map((property) => (
                <SearchPropertyCard
                  key={property._id}
                  property={property}
                  active={activeId === String(property._id)}
                  onMouseEnter={() => setActiveId(String(property._id))}
                  onMouseLeave={() => setActiveId(null)}
                  cardRef={(node) => {
                    if (node) cards.current.set(String(property._id), node);
                    else cards.current.delete(String(property._id));
                  }}
                />
              ))}
            </div>
          )}
          {pagination?.totalPages > 1 && (
            <nav
              className="mt-8 flex items-center justify-center gap-4"
              aria-label="Search result pages"
            >
              <button
                disabled={!pagination.hasPrevPage}
                onClick={() => update({ page: filters.page - 1 })}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                disabled={!pagination.hasNextPage}
                onClick={() => update({ page: filters.page + 1 })}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          )}
        </div>
        <aside
          className={`${mode === "list" ? "hidden" : ""} relative h-[calc(100vh-160px)] min-h-[420px] lg:sticky lg:top-24 lg:block`}
          aria-label="Property results map"
        >
          <PropertySearchMap
            properties={properties}
            isFetching={isFetching}
            activeId={activeId}
            fitKey={filters.q || ""}
            onSelect={setActiveId}
            onActive={(id) => setActiveId(id)}
            onBoundsChange={handleBounds}
          />
        </aside>
      </div>
    </section>
  );
}
