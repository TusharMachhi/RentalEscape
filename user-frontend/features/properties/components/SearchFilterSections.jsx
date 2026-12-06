"use client";

import { useState } from "react";
import {
  Bath,
  BedDouble,
  Check,
  ChevronDown,
  CircleDollarSign,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Users,
  WashingMachine,
  Wifi,
  Snowflake,
  Waves,
  CarFront,
  Refrigerator,
  Tv,
  Coffee,
  Trees,
  Dumbbell,
  Utensils,
} from "lucide-react";
import { SUPPORTED_CURRENCIES } from "@/features/properties/utils/currencyConfig.mjs";

const amenities = [
  ["Air conditioning", Snowflake],
  ["Wi-Fi", Wifi],
  ["Washing machine", WashingMachine],
  ["Free parking", CarFront],
  ["Swimming pool", Waves],
  ["Refrigerator", Refrigerator],
  ["Television", Tv],
  ["Coffee maker", Coffee],
  ["Garden", Trees],
  ["Gym", Dumbbell],
  ["Microwave", Utensils],
];

export default function SearchFilterSections({
  draft,
  set,
  priceError,
  onClearPrice,
}) {
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const selectedAmenities = draft.amenities
    ? draft.amenities.split(",")
    : [];
  const visibleAmenities = showAllAmenities ? amenities : amenities.slice(0, 6);
  const toggleAmenity = (amenity) =>
    set(
      "amenities",
      selectedAmenities.includes(amenity)
        ? selectedAmenities.filter((item) => item !== amenity).join(",")
        : [...selectedAmenities, amenity].join(","),
    );

  return (
    <>
      <FilterSection icon={CircleDollarSign} title="Nightly price">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#77717a]">
            Set a range in the property&apos;s currency.
          </p>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#67616a]">
            Currency
            <span className="relative">
              <select
                value={draft.currency}
                onChange={(event) => set("currency", event.target.value)}
                aria-label="Price filter currency"
                className="h-9 appearance-none rounded-lg border border-[#e9e4e8] bg-white py-1 pl-3 pr-8 text-sm text-[#26232a] outline-none transition focus:border-[#DA1249] focus:ring-2 focus:ring-[#DA1249]/15"
              >
                {SUPPORTED_CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>{currency}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2.5 text-[#77717a]" size={14} aria-hidden="true" />
            </span>
          </label>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <PriceInput
            label="Minimum price"
            currency={draft.currency}
            value={draft.minPrice}
            onChange={(value) => set("minPrice", value)}
          />
          <PriceInput
            label="Maximum price"
            currency={draft.currency}
            value={draft.maxPrice}
            onChange={(value) => set("maxPrice", value)}
          />
        </div>
        {priceError && <p role="alert" className="mt-2 text-sm text-[#b5103f]">{priceError}</p>}
        {(draft.minPrice !== "" || draft.maxPrice !== "") && (
          <button
            type="button"
            onClick={onClearPrice}
            className="mt-3 inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-[#8c123a] underline decoration-[#e7b2c1] underline-offset-4 hover:text-[#DA1249]"
          >
            <RotateCcw size={14} aria-hidden="true" /> Reset price
          </button>
        )}
      </FilterSection>

      <FilterSection icon={Users} title="Guests and rooms">
        <div className="divide-y divide-[#f0ecf0] rounded-2xl border border-[#eee9ed] px-4">
          {[
            ["Guests", "minGuests", 1, 50, Users],
            ["Bedrooms", "minBedrooms", 0, 50, BedDouble],
            ["Beds", "minBeds", 1, 100, BedDouble],
            ["Bathrooms", "minBathrooms", 1, 50, Bath],
          ].map(([label, key, minimum, maximum, Icon]) => (
            <Counter
              key={key}
              label={label}
              Icon={Icon}
              value={draft[key]}
              minimum={minimum}
              maximum={maximum}
              onChange={(value) => set(key, value)}
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection icon={Star} title="Guest rating">
        <label className="grid gap-2 text-sm font-medium text-[#514b55]">
          Minimum guest rating
          <select
            value={draft.minRating || ""}
            onChange={(event) => set("minRating", event.target.value)}
            className="h-12 rounded-xl border border-[#e9e4e8] bg-white px-3 text-sm outline-none transition focus:border-[#DA1249] focus:ring-2 focus:ring-[#DA1249]/15"
          >
            <option value="">Any rating</option>
            <option value="3">3.0 and above</option>
            <option value="4">4.0 and above</option>
            <option value="4.5">4.5 and above</option>
            <option value="4.8">4.8 and above</option>
          </select>
        </label>
      </FilterSection>

      <FilterSection icon={Sparkles} title="Amenities">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {visibleAmenities.map(([name, Icon]) => {
            const selected = selectedAmenities.includes(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleAmenity(name)}
                className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition ${
                  selected
                    ? "border-[#DA1249] bg-[#fff5f7] text-[#a30d39]"
                    : "border-[#e9e4e8] text-[#514b55] hover:border-[#c8bec6]"
                }`}
              >
                {selected ? <Check size={16} aria-hidden="true" /> : <Icon size={16} aria-hidden="true" />}
                <span className="line-clamp-1">{name}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setShowAllAmenities((value) => !value)}
          className="mt-3 text-sm font-semibold text-[#8c123a] underline decoration-[#e7b2c1] underline-offset-4"
        >
          {showAllAmenities ? "Show fewer amenities" : "Show all amenities"}
        </button>
      </FilterSection>
    </>
  );
}

function FilterSection({ icon: Icon, title, children }) {
  return (
    <section className="border-b border-[#eee9ed] py-5 last:border-0 sm:py-6">
      <h3 className="mb-4 flex items-center gap-2.5 text-base font-semibold text-[#2d2930]">
        <span className="grid size-8 place-items-center rounded-lg bg-[#fff2f5] text-[#c31648]">
          <Icon size={17} aria-hidden="true" />
        </span>
        {title}
      </h3>
      {children}
    </section>
  );
}

function PriceInput({ label, currency, value, onChange }) {
  return (
    <label className="grid gap-1.5 text-xs font-semibold text-[#625c65]">
      {label}
      <span className="flex h-12 items-center rounded-xl border border-[#e9e4e8] bg-white transition focus-within:border-[#DA1249] focus-within:ring-2 focus-within:ring-[#DA1249]/15">
        <span className="border-r border-[#eee9ed] px-3 text-xs font-bold text-[#8c123a]">
          {currency}
        </span>
        <input
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="No limit"
          aria-label={label}
          className="h-full min-w-0 flex-1 rounded-r-xl bg-transparent px-3 text-sm font-medium text-[#26232a] outline-none placeholder:font-normal placeholder:text-[#aaa3ac]"
        />
      </span>
    </label>
  );
}

function Counter({ label, Icon, value, minimum, maximum, onChange }) {
  const current = value === "" || value === undefined ? null : Number(value);
  const decrement = () =>
    onChange(current === null || current <= minimum ? "" : String(current - 1));
  const increment = () =>
    onChange(
      String(Math.min(maximum, current === null ? Math.max(1, minimum) : current + 1)),
    );

  return (
    <div className="flex min-h-[68px] items-center justify-between gap-3 py-2">
      <span className="flex items-center gap-3 text-sm font-medium text-[#39343c]">
        <Icon size={17} className="text-[#8a818b]" aria-hidden="true" />
        {label}
      </span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={current === null || current <= minimum}
          onClick={decrement}
          className="grid size-9 place-items-center rounded-full border border-[#e5dfe4] text-[#514b55] transition hover:border-[#DA1249] hover:text-[#DA1249] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Minus size={15} aria-hidden="true" />
        </button>
        <span className="w-7 text-center text-sm font-semibold tabular-nums text-[#302b33]">
          {current ?? "—"}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={current !== null && current >= maximum}
          onClick={increment}
          className="grid size-9 place-items-center rounded-full border border-[#e5dfe4] text-[#514b55] transition hover:border-[#DA1249] hover:text-[#DA1249] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Plus size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
