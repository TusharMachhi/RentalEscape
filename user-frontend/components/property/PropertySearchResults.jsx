"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Heart, List, Map as MapIcon, Star, SlidersHorizontal, X, Minus, Plus, PawPrint, Utensils, Zap, Wifi, Snowflake, Waves, CarFront, WashingMachine, CookingPot, Refrigerator, Tv, Coffee, Trees, Dumbbell, Sparkles } from "lucide-react";
import { normalizeSearchParams, updateSearchQuery } from "@/lib/propertySearchParams.mjs";
import { usePropertySearch } from "@/hooks/usePropertySearch";
import PropertySearchMap from "@/components/property/PropertySearchMap";
import { getPropertyCategories } from "@/services/category.service";

const priceLabel = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const amenities = [
  ["Air conditioning", "Air conditioning", Snowflake], ["Wi-Fi", "Wi-Fi", Wifi], ["Washing machine", "Washing machine", WashingMachine],
  ["Free parking", "Free parking", CarFront], ["Swimming pool", "Pool", Waves], ["Kitchen", "Kitchen", CookingPot],
  ["Refrigerator", "Refrigerator", Refrigerator], ["Television", "TV", Tv], ["Coffee maker", "Coffee maker", Coffee], ["Garden", "Garden", Trees], ["Gym", "Gym", Dumbbell], ["Microwave", "Microwave", Utensils],
];

export default function PropertySearchResults() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const paramsString = params.toString();
  const filters = useMemo(() => normalizeSearchParams(paramsString), [paramsString]);
  const { data, isLoading, isFetching, error } = usePropertySearch(filters);
  const properties = data?.properties || [];
  const pagination = data?.pagination;
  const { data: categories = [] } = useQuery({ queryKey: ["property-categories"], queryFn: ({ signal }) => getPropertyCategories(signal), staleTime: 300_000 });
  const [mode, setMode] = useState("list");
  const [activeId, setActiveId] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const cards = useRef(new Map());
  const boundsTimer = useRef(null);
  useEffect(() => () => { clearTimeout(boundsTimer.current); }, []);
  const update = (changes) => {
    const current = typeof window === "undefined" ? paramsString : window.location.search;
    const next = updateSearchQuery(current, changes);
    router.replace(`${pathname}${next ? `?${next}` : ""}`, { scroll: false });
  };
  const activeFilterCount = [filters.category, filters.roomType, filters.minPrice, filters.maxPrice, filters.minGuests, filters.minBedrooms, filters.minBeds, filters.minBathrooms, filters.minRating, filters.amenities, filters.allowsPets === "true" ? "pets" : null, filters.instantBooking === "true" ? "instant" : null].filter(Boolean).length;
  const handleBounds = (value) => {
    clearTimeout(boundsTimer.current);
    boundsTimer.current = setTimeout(() => {
      const [west, south, east, north] = value.split(",").map(Number);
      if ([west, south, east, north].every(Number.isFinite) && east - west < 360 && north - south < 170) update({ bbox: value });
    }, 550);
  };

  useEffect(() => {
    if (activeId) cards.current.get(activeId)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [activeId]);

  return <section className="mx-auto max-w-[1600px] px-4 pb-10 pt-4 md:px-6">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-xl font-semibold">{filters.q ? `Properties matching “${filters.q}”` : "Browse properties"}</h1><p className="mt-1 text-sm text-gray-600">{pagination?.total?.toLocaleString("en-IN") ?? (isLoading ? "Searching…" : "0")} properties</p></div>
      <div className="flex items-center gap-3">
        <label className="hidden items-center gap-2 text-sm sm:flex">Sort by<select value={filters.sort} onChange={(event) => update({ sort: event.target.value })} className="rounded-lg border bg-white px-3 py-2" aria-label="Sort properties"><option value="recommended">Recommended</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label>
        <button type="button" onClick={() => setMode(mode === "list" ? "map" : "list")} className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold lg:hidden">{mode === "list" ? <>Map<MapIcon size={16} /></> : <>List<List size={16} /></>}</button>
      </div>
    </div>

    <div className="mb-5 flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => setFiltersOpen(true)} className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:border-black"><SlidersHorizontal size={16} />Filters{activeFilterCount > 0 && <span className="rounded-full bg-black px-1.5 text-xs text-white">{activeFilterCount}</span>}</button>
      {filters.allowsPets === "true" && <span className="rounded-full border px-3 py-2 text-xs">Pets allowed</span>}
      {filters.instantBooking === "true" && <span className="rounded-full border px-3 py-2 text-xs">Instant Book</span>}
      {filters.category && <span className="rounded-full border px-3 py-2 text-xs">{categories.find((item) => item.slug === filters.category)?.name || filters.category}</span>}
    </div>
    {filtersOpen && <SearchFilters filters={filters} categories={categories} onClose={() => setFiltersOpen(false)} onApply={(draft) => { update(draft); setFiltersOpen(false); }} onClear={() => update({ category: "", roomType: "", minPrice: "", maxPrice: "", minGuests: "", minBedrooms: "", minBeds: "", minBathrooms: "", minRating: "", maxRating: "", amenities: "", allowsPets: "", instantBooking: "" })} />}

    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(380px,0.9fr)]">
      <div className={`${mode === "map" ? "hidden" : ""} min-w-0 lg:block`}>
        {isFetching && !isLoading && <p className="mb-2 text-xs text-gray-500" role="status">Updating results…</p>}
        {isLoading ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-72 animate-pulse rounded-2xl bg-gray-100" />)}</div>
          : error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">Could not load properties. Please try again.</p>
            : properties.length === 0 ? <div className="rounded-2xl border p-10 text-center"><h2 className="text-lg font-semibold">No properties found</h2><p className="mt-1 text-sm text-gray-600">Try a different name or widen your filters.</p><button className="mt-4 rounded-lg border px-4 py-2" onClick={() => router.replace("/search")}>Clear search</button></div>
              : <div className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">{properties.map((property) => <SearchPropertyCard key={property._id} property={property} active={activeId === String(property._id)} onMouseEnter={() => setActiveId(String(property._id))} onMouseLeave={() => setActiveId(null)} cardRef={(node) => { if (node) cards.current.set(String(property._id), node); else cards.current.delete(String(property._id)); }} />)}</div>}
        {pagination?.totalPages > 1 && <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Search result pages"><button disabled={!pagination.hasPrevPage} onClick={() => update({ page: filters.page - 1 })} className="rounded-lg border px-4 py-2 disabled:opacity-40">Previous</button><span className="text-sm">Page {pagination.page} of {pagination.totalPages}</span><button disabled={!pagination.hasNextPage} onClick={() => update({ page: filters.page + 1 })} className="rounded-lg border px-4 py-2 disabled:opacity-40">Next</button></nav>}
      </div>
      <aside className={`${mode === "list" ? "hidden" : ""} relative h-[calc(100vh-160px)] min-h-[420px] lg:sticky lg:top-24 lg:block`} aria-label="Property results map">
        <PropertySearchMap properties={properties} isFetching={isFetching} activeId={activeId} fitKey={filters.q || ""} onSelect={setActiveId} onActive={(id) => setActiveId(id)} onBoundsChange={handleBounds} />
      </aside>
    </div>
  </section>;
}

function blankFilters() {
  return { category: "", roomType: "", minPrice: "", maxPrice: "", minGuests: "", minBedrooms: "", minBeds: "", minBathrooms: "", minRating: "", maxRating: "", amenities: "", allowsPets: "", instantBooking: "" };
}

function SearchFilters({ filters, categories, onClose, onApply, onClear }) {
  const [draft, setDraft] = useState(() => ({ ...blankFilters(), ...filters }));
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const selectedAmenities = draft.amenities ? draft.amenities.split(",") : [];
  const set = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const toggleAmenity = (key) => set("amenities", selectedAmenities.includes(key) ? selectedAmenities.filter((item) => item !== key).join(",") : [...selectedAmenities, key].join(","));
  const toggleQuick = (key, value) => setDraft((current) => ({ ...current, [key]: current[key] === value ? "" : value }));
  const clear = () => { setDraft(blankFilters()); onClear(); };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", handleKey); };
  }, [onClose]);

  const quick = [
    ["allowsPets", "true", "Allows pets", PawPrint],
    ["minRating", "4.8", "Guest favourite", Sparkles],
    ["amenity", "Kitchen", "Kitchen", Utensils],
    ["instantBooking", "true", "Instant Book", Zap],
  ];
  const visibleAmenities = showAllAmenities ? amenities : amenities.slice(0, 6);
  const apply = () => {
    const next = { ...draft };
    const minPrice = next.minPrice === "" ? undefined : Math.max(0, Math.min(100000, Number(next.minPrice)));
    const maxPrice = next.maxPrice === "" ? undefined : Math.max(0, Math.min(100000, Number(next.maxPrice)));
    next.minPrice = minPrice === undefined ? "" : String(minPrice);
    next.maxPrice = maxPrice === undefined ? "" : String(maxPrice);
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) next.maxPrice = String(minPrice);
    for (const [minKey, maxKey] of [["minGuests", "maxGuests"], ["minBedrooms", "maxBedrooms"], ["minBeds", "maxBeds"], ["minBathrooms", "maxBathrooms"], ["minRating", "maxRating"]]) {
      if (next[minKey] !== "" && next[maxKey] !== "" && Number(next[minKey]) > Number(next[maxKey])) next[maxKey] = String(next[minKey]);
    }
    for (const key of ["category", "roomType", "minPrice", "maxPrice", "minGuests", "minBedrooms", "minBeds", "minBathrooms", "minRating", "maxRating", "amenities", "allowsPets", "instantBooking"]) {
      if (next[key] === undefined) next[key] = "";
    }
    onApply(next);
  };

  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 p-0 sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="filter-title" className="flex h-full max-h-full w-full max-w-[560px] flex-col overflow-hidden rounded-none bg-white shadow-2xl sm:h-auto sm:max-h-[min(82vh,760px)] sm:rounded-[30px]">
      <header className="relative flex h-16 shrink-0 items-center justify-center border-b px-5"><h2 id="filter-title" className="font-semibold">Filters</h2><button type="button" onClick={onClose} aria-label="Close filters" className="absolute right-4 grid size-9 place-items-center rounded-full hover:bg-gray-100"><X size={20} /></button></header>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
        <section className="border-b pb-6"><h3 className="mb-4 text-lg font-semibold">Recommended for you</h3><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{quick.map(([key, value, label, Icon]) => { const selected = key === "amenity" ? selectedAmenities.includes(value) : String(draft[key] || "") === value; return <button key={label} type="button" aria-pressed={selected} onClick={() => key === "amenity" ? toggleAmenity(value) : toggleQuick(key, value)} className={`flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border p-3 text-sm ${selected ? "border-black bg-gray-50 ring-1 ring-black" : "hover:border-gray-500"}`}><Icon size={30} strokeWidth={1.7} /><span>{label}</span></button>; })}</div></section>

        <section className="border-b py-6"><h3 className="mb-4 text-lg font-semibold">Type of place</h3><div className="grid grid-cols-3 rounded-2xl border p-1">{[["", "Any type"], ["private_room", "Room"], ["entire_place", "Entire home"]].map(([value, label]) => <button key={label} type="button" aria-pressed={(draft.roomType || "") === value} onClick={() => set("roomType", value)} className={`rounded-xl px-2 py-3 text-sm ${((draft.roomType || "") === value) ? "border border-black bg-gray-50 font-medium" : ""}`}>{label}</button>)}</div></section>

        <section className="border-b py-6"><div className="flex items-start justify-between"><div><h3 className="text-lg font-semibold">Price per night</h3><p className="mt-1 text-sm text-gray-500">Prices are in Indian rupees</p></div><span className="text-xs text-gray-500">INR</span></div>
          <div className="mt-5 flex h-24 items-end gap-1" aria-hidden="true">{[12, 18, 24, 34, 48, 62, 80, 94, 100, 92, 84, 74, 65, 57, 49, 42, 36, 30, 25, 21, 17, 14, 11, 8, 6, 4, 3, 2].map((height, index) => <span key={index} className={`flex-1 rounded-t-sm ${index > 6 && index < 23 ? "bg-[#DA1249]" : "bg-gray-200"}`} style={{ height: `${height}%` }} />)}</div>
          <div className="space-y-2"><label className="block text-xs text-gray-500">Minimum: {priceLabel(draft.minPrice ?? 0)}<input type="range" min="0" max="100000" step="500" value={draft.minPrice || 0} aria-label="Minimum nightly price" onChange={(event) => setDraft((current) => { const value = Number(event.target.value); const max = Number(current.maxPrice || 100000); return { ...current, minPrice: value >= max ? String(Math.max(0, max - 500)) : (value === 0 ? "" : String(value)) }; })} className="mt-1 w-full accent-[#DA1249]" /></label><label className="block text-xs text-gray-500">Maximum: {draft.maxPrice ? priceLabel(draft.maxPrice) : "Any"}<input type="range" min="0" max="100000" step="500" value={draft.maxPrice || 100000} aria-label="Maximum nightly price" onChange={(event) => setDraft((current) => { const value = Number(event.target.value); const min = Number(current.minPrice || 0); return { ...current, maxPrice: value <= min ? String(Math.min(100000, min + 500)) : (value === 100000 ? "" : String(value)) }; })} className="mt-1 w-full accent-[#DA1249]" /></label></div>
          <div className="mt-3 grid grid-cols-2 gap-3"><label className="text-xs text-gray-500">Minimum<input type="number" min="0" max="100000" step="500" value={draft.minPrice ?? ""} onChange={(event) => set("minPrice", event.target.value)} placeholder="Any" className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm text-black" /></label><label className="text-xs text-gray-500">Maximum<input type="number" min="0" max="100000" step="500" value={draft.maxPrice ?? ""} onChange={(event) => set("maxPrice", event.target.value)} placeholder="Any" className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm text-black" /></label></div>
        </section>

        <section className="border-b py-6"><h3 className="mb-4 text-lg font-semibold">Rooms and beds</h3><div className="space-y-4">{[["Guests", "minGuests", 1, 50], ["Bedrooms", "minBedrooms", 0, 20], ["Beds", "minBeds", 1, 100], ["Bathrooms", "minBathrooms", 1, 50]].map(([label, key, minimum, maximum]) => <Counter key={key} label={label} value={draft[key]} minimum={minimum} maximum={maximum} onChange={(value) => set(key, value)} />)}</div></section>

        <section className="border-b py-6"><h3 className="mb-4 text-lg font-semibold">Amenities</h3><div className="flex flex-wrap gap-2">{visibleAmenities.map(([key, label, Icon]) => <button key={key} type="button" aria-pressed={selectedAmenities.includes(key)} onClick={() => toggleAmenity(key)} className={`flex items-center gap-2 rounded-full border px-3 py-2.5 text-sm ${selectedAmenities.includes(key) ? "border-black bg-gray-50 ring-1 ring-black" : "hover:border-gray-500"}`}><Icon size={17} />{label}</button>)}</div><button type="button" onClick={() => setShowAllAmenities((value) => !value)} className="mt-4 text-sm font-semibold underline">{showAllAmenities ? "Show fewer" : "Show more"}</button></section>

        <section className="border-b py-6"><h3 className="mb-4 text-lg font-semibold">Booking options</h3><div className="flex flex-wrap gap-2">{[["instantBooking", "true", "Instant Book", Zap], ["allowsPets", "true", "Allows pets", PawPrint]].map(([key, value, label, Icon]) => <button key={key} type="button" aria-pressed={draft[key] === value} onClick={() => toggleQuick(key, value)} className={`flex items-center gap-2 rounded-full border px-4 py-3 text-sm ${draft[key] === value ? "border-black ring-1 ring-black" : "hover:border-gray-500"}`}><Icon size={18} />{label}</button>)}</div></section>

        <section className="py-6"><button type="button" aria-expanded={showAllCategories} onClick={() => setShowAllCategories((value) => !value)} className="flex w-full items-center justify-between text-left text-lg font-semibold">Property category<span>{showAllCategories ? "−" : "+"}</span></button>{showAllCategories && <div className="mt-4 flex flex-wrap gap-2">{categories.map((category) => <button key={category._id} type="button" aria-pressed={draft.category === category.slug} onClick={() => set("category", draft.category === category.slug ? "" : category.slug)} className={`rounded-full border px-4 py-2 text-sm ${draft.category === category.slug ? "border-black ring-1 ring-black" : ""}`}>{category.name}</button>)}</div>}</section>
      </div>
      <footer className="flex shrink-0 items-center justify-between border-t bg-white px-6 py-4"><button type="button" onClick={clear} className="text-sm font-semibold underline">Clear all</button><button type="button" onClick={apply} className="rounded-xl bg-[#222] px-5 py-3 text-sm font-semibold text-white hover:bg-black">Show results</button></footer>
    </section>
  </div>;
}

function Counter({ label, value, minimum, maximum, onChange }) {
  const current = value === "" || value === undefined ? null : Number(value);
  const decrement = () => onChange(current === null || current <= minimum ? "" : String(current - 1));
  const increment = () => onChange(String(Math.min(maximum, current === null ? Math.max(1, minimum) : current + 1)));
  return <div className="flex items-center justify-between"><span className="text-sm">{label}</span><div className="flex items-center gap-4"><button type="button" aria-label={`Decrease ${label}`} disabled={current === null || current <= minimum} onClick={decrement} className="grid size-9 place-items-center rounded-full border disabled:cursor-not-allowed disabled:opacity-30"><Minus size={16} /></button><span className="w-8 text-center text-sm">{current === null ? "Any" : current}</span><button type="button" aria-label={`Increase ${label}`} disabled={current !== null && current >= maximum} onClick={increment} className="grid size-9 place-items-center rounded-full border disabled:cursor-not-allowed disabled:opacity-30"><Plus size={16} /></button></div></div>;
}

function SearchPropertyCard({ property, active, onMouseEnter, onMouseLeave, cardRef }) {
  const [favorite, setFavorite] = useState(false);
  const title = property.title || "Property";
  const subtitle = [property.category?.name, property.city].filter(Boolean).join(" in ");
  const facts = [property.guests?.bedrooms !== undefined ? `${property.guests.bedrooms} bedrooms` : null, property.guests?.beds ? `${property.guests.beds} beds` : null, property.guests?.bathrooms ? `${property.guests.bathrooms} baths` : null].filter(Boolean).join(" · ");
  return <article ref={cardRef} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} className={`relative min-w-0 rounded-xl ${active ? "ring-2 ring-[#DA1249] ring-offset-2" : ""}`}>
    <Link href={`/property/${property._id}`} className="group block"><div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100">{property.thumbnail?.secureUrl ? <Image src={property.thumbnail.secureUrl} alt={title} fill unoptimized sizes="(max-width: 640px) 90vw, (max-width: 1280px) 45vw, 30vw" className="object-cover transition-transform duration-300 group-hover:scale-105" /> : <span className="grid h-full place-items-center text-sm text-gray-500">Photo unavailable</span>}</div>
      <div className="mt-2 flex items-start justify-between gap-2"><div className="min-w-0"><p className="line-clamp-1 text-sm font-semibold">{subtitle || title}</p><h2 className="line-clamp-1 text-sm text-gray-600">{title}</h2></div>{property.rating?.count > 0 && <span className="flex shrink-0 items-center gap-1 text-sm"><Star size={13} className="fill-current" />{Number(property.rating.average).toFixed(1)}</span>}</div>
      {facts && <p className="mt-0.5 line-clamp-1 text-sm text-gray-600">{facts}</p>}<p className="mt-1 text-sm"><strong>{priceLabel(property.pricing?.pricePerNight)}</strong> per night</p>
    </Link>
    <button type="button" onClick={() => setFavorite(!favorite)} aria-label={favorite ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={favorite} className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/20 text-white"><Heart size={21} className={favorite ? "fill-[#DA1249] text-[#DA1249]" : "fill-black/30 text-white"} /></button>
  </article>;
}
