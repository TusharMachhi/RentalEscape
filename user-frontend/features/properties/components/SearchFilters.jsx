"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { DEFAULT_CURRENCY } from "@/features/properties/utils/currencyConfig.mjs";
import SearchFilterSections from "@/features/properties/components/SearchFilterSections";

const rangeKeys = [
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
];

function createDraft(filters = {}) {
  return {
    minPrice: filters.minPrice ?? "",
    maxPrice: filters.maxPrice ?? "",
    currency: filters.currency || DEFAULT_CURRENCY,
    amenities: filters.amenities || "",
    ...Object.fromEntries(rangeKeys.map((key) => [key, filters[key] ?? ""])),
  };
}

export default function SearchFilters({
  filters,
  resultCount,
  onClose,
  onApply,
  onClear,
}) {
  const [draft, setDraft] = useState(() => createDraft(filters));
  const [priceError, setPriceError] = useState("");
  const set = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  const clearPrice = () => {
    setDraft((current) => ({
      ...current,
      minPrice: "",
      maxPrice: "",
      currency: DEFAULT_CURRENCY,
    }));
    setPriceError("");
  };

  const clear = () => {
    setDraft(createDraft());
    setPriceError("");
    onClear();
  };

  const apply = () => {
    const minPrice = draft.minPrice === "" ? undefined : Number(draft.minPrice);
    const maxPrice = draft.maxPrice === "" ? undefined : Number(draft.maxPrice);
    if (
      (minPrice !== undefined && (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0))
    ) {
      setPriceError("Enter a valid non-negative price.");
      return;
    }
    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      setPriceError("Minimum price must be less than or equal to maximum price.");
      return;
    }

    setPriceError("");
    const next = {
      amenities: draft.amenities,
      currency:
        minPrice !== undefined || maxPrice !== undefined
          ? draft.currency
          : "",
      minPrice: minPrice === undefined ? "" : String(minPrice),
      maxPrice: maxPrice === undefined ? "" : String(maxPrice),
    };
    for (const key of rangeKeys) next[key] = draft[key] ?? "";
    onApply(next);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#1b1720]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-title"
        className="flex h-[94dvh] max-h-full w-full max-w-[620px] flex-col overflow-hidden rounded-t-[28px] border border-white/70 bg-white shadow-[0_28px_90px_-24px_rgba(25,16,32,0.42)] sm:h-auto sm:max-h-[min(86vh,820px)] sm:rounded-[28px]"
      >
        <header className="flex shrink-0 items-center justify-between border-b border-[#eee9ed] px-5 py-4 sm:px-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#DA1249]">
              EscapeRental
            </p>
            <h2 id="filter-title" className="mt-1 text-xl font-semibold text-[#26232a]">
              Filters
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="grid size-10 place-items-center rounded-full border border-[#eee9ed] text-[#514b55] transition hover:bg-[#faf7f9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#DA1249]"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-2 sm:px-7">
          <SearchFilterSections
            draft={draft}
            set={set}
            priceError={priceError}
            onClearPrice={clearPrice}
          />
        </div>

        <footer className="shrink-0 border-t border-[#eee9ed] bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-5">
          {Number.isFinite(resultCount) && (
            <p className="mb-3 text-center text-xs text-[#77717a]">
              Current results: {resultCount.toLocaleString("en-IN")} properties
            </p>
          )}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={clear}
              className="rounded-xl px-4 py-3 text-sm font-semibold text-[#514b55] underline decoration-[#bdb4bd] underline-offset-4 transition hover:text-[#DA1249]"
            >
              Clear All
            </button>
            <button
              type="button"
              onClick={apply}
              className="min-w-40 rounded-xl bg-[#DA1249] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_18px_-10px_#9d123b] transition hover:-translate-y-0.5 hover:bg-[#bd103f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DA1249]"
            >
              Show Results
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
