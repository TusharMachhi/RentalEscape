"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import FavoriteButton from "@/features/favorites/components/FavoriteButton.jsx";
import PropertyRating from "@/features/properties/components/PropertyRating.jsx";
import { useFavoriteList } from "@/features/favorites/hooks/useFavorites.js";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser.js";

const PAGE_SIZE = 12;
const subscribeHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="animate-pulse">
          <div className="aspect-square rounded-2xl bg-gray-100" />
          <div className="mt-3 h-4 w-3/4 rounded bg-gray-100" />
          <div className="mt-2 h-4 w-1/2 rounded bg-gray-100" />
        </div>
      ))}
    </div>
  );
}

function LoadingState() {
  return (
    <section className="mx-auto max-w-screen-xl px-4 py-10 md:px-8" aria-busy="true" aria-label="Loading favorites">
      <div className="mb-7 h-8 w-48 animate-pulse rounded bg-gray-100" />
      <LoadingGrid />
    </section>
  );
}

function formatPrice(property) {
  const amount = Number(property.pricing?.pricePerNight);
  if (!Number.isFinite(amount)) return "Price unavailable";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: property.pricing?.currency || "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${property.pricing?.currency || "INR"} ${amount.toLocaleString("en-IN")}`;
  }
}

function FavoriteCard({ property }) {
  const location = [property.city, property.state, property.country]
    .filter(Boolean)
    .join(", ");
  return (
    <article className="group relative min-w-0">
      <Link href={`/property/${property._id}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100">
          {property.thumbnail?.secureUrl ? (
            <Image
              src={property.thumbnail.secureUrl}
              alt={property.title}
              fill
              sizes="(max-width: 639px) 92vw, (max-width: 1023px) 45vw, 23vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="grid h-full place-items-center text-sm text-gray-500">
              Photo unavailable
            </span>
          )}
        </div>
        <div className="mt-3 flex items-start justify-between gap-3 pr-1">
          <div className="min-w-0">
            <h2 className="line-clamp-1 text-sm font-semibold text-[#222222]">
              {property.title || "Property"}
            </h2>
            {location && (
              <p className="mt-1 flex items-center gap-1 text-xs text-gray-600">
                <MapPin size={13} aria-hidden="true" />
                <span className="line-clamp-1">{location}</span>
              </p>
            )}
          </div>
          <PropertyRating rating={property.rating} className="text-xs text-[#222222]" />
        </div>
        <p className="mt-2 text-sm text-[#222222]">
          <strong>{formatPrice(property)}</strong> <span className="text-gray-600">per night</span>
        </p>
        <span className="sr-only">View property details</span>
      </Link>
      <FavoriteButton
        propertyId={property._id}
        className="absolute right-3 top-3"
      />
    </article>
  );
}

export default function FavoritesPage() {
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    getHydratedSnapshot,
    getServerHydrationSnapshot,
  );
  const userQuery = useCurrentUser();
  const userId = userQuery.data?._id;
  const [page, setPage] = useState(1);
  const requestedPageQuery = useFavoriteList(page, PAGE_SIZE);
  const lastPage = Math.max(1, requestedPageQuery.data?.pagination?.totalPages || page);
  const resolvedPage = Math.min(page, lastPage);
  const favoritesQuery = useFavoriteList(resolvedPage, PAGE_SIZE);
  const favorites = favoritesQuery.data;

  // Keep the server markup and the browser's first render identical. The auth
  // query can resolve between SSR and hydration, which otherwise swaps the
  // loading shell for the favorites page before React attaches event handlers.
  if (!hydrated || userQuery.isPending) return <LoadingState />;

  if (userQuery.isError && userQuery.error?.response?.status !== 401) {
    return (
      <section className="mx-auto flex min-h-[45vh] max-w-lg flex-col items-center justify-center px-5 py-12 text-center" role="alert">
        <h1 className="text-xl font-semibold">Favorites are unavailable</h1>
        <p className="mt-2 text-sm text-gray-600">We couldn’t check your account. Please try again.</p>
        <button type="button" onClick={() => userQuery.refetch()} className="mt-5 rounded-lg border px-5 py-3 text-sm font-semibold hover:bg-gray-50">Try again</button>
      </section>
    );
  }

  if (userQuery.isError || !userId) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center px-5 py-12 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-rose-50 text-[#DA1249]"><Heart size={24} /></span>
        <h1 className="mt-5 text-2xl font-semibold">Your favorites live here</h1>
        <p className="mt-2 text-sm text-gray-600">Sign in to save places and find them again later.</p>
        <Link href={`/login?next=${encodeURIComponent("/favorites")}`} className="mt-5 rounded-lg bg-[#222222] px-5 py-3 text-sm font-semibold text-white hover:bg-black">Sign in</Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-screen-xl px-4 pb-12 pt-8 md:px-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DA1249]">Your collection</p>
          <h1 className="mt-1 text-2xl font-semibold text-[#222222] md:text-3xl">Favorites</h1>
          <p className="mt-1 text-sm text-gray-600">Places you’ve saved for later.</p>
        </div>
        {favorites?.pagination?.total > 0 && <p className="text-sm text-gray-600">{favorites.pagination.total} saved {favorites.pagination.total === 1 ? "place" : "places"}</p>}
      </div>

      {favoritesQuery.isPending ? <LoadingGrid /> : favoritesQuery.isError ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          <p>We couldn’t load your favorites. Please try again.</p>
          <button type="button" onClick={() => favoritesQuery.refetch()} className="mt-3 rounded-lg border border-red-300 px-4 py-2 font-semibold hover:bg-red-100">Try again</button>
        </div>
      ) : favorites?.items?.length ? (
        <>
          <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {favorites.items.map((property) => <FavoriteCard key={property._id} property={property} />)}
          </div>
          {favorites.pagination?.totalPages > 1 && (
            <nav aria-label="Favorites pages" className="mt-9 flex items-center justify-center gap-4">
              <button type="button" disabled={!favorites.pagination.hasPrevPage} onClick={() => { setPage(Math.max(1, resolvedPage - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
              <span className="text-sm text-gray-600">Page {favorites.pagination.page} of {favorites.pagination.totalPages}</span>
              <button type="button" disabled={!favorites.pagination.hasNextPage} onClick={() => { setPage(resolvedPage + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40">Next</button>
            </nav>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-gray-200 px-5 py-16 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-gray-100 text-gray-600"><Heart size={24} /></span>
          <h2 className="mt-5 text-lg font-semibold">No favorites yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-600">Tap the heart on a place you love and it’ll be saved here.</p>
          <Link href="/search" className="mt-5 inline-flex rounded-lg bg-[#222222] px-5 py-3 text-sm font-semibold text-white hover:bg-black">Explore properties</Link>
        </div>
      )}
    </section>
  );
}
